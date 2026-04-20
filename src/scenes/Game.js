import * as Phaser from 'phaser'
import MapGenerator, { TILE_SIZE, MAP_COLS } from '../game/MapGenerator.js'
import { generateSprites } from '../assets/sprites.js'
import Player from '../game/Player.js'
import Controls from '../game/Controls.js'
import Hazards from '../game/Hazards.js'
import HUD from '../ui/HUD.js'
import Opponent from '../game/Opponent.js'
import { updatePosition, reportDeath, subscribeToOpponent } from '../firebase/room.js'
import { Sounds } from '../assets/sounds.js'

const VISIBLE_AHEAD = 14
const VISIBLE_BEHIND = 3
const EAGLE_IDLE_MS = 5000
const SYNC_INTERVAL_MS = 80

export default class Game extends Phaser.Scene {
  constructor() { super('Game') }

  init(data) {
    this.mapSeed    = data?.seed ?? Math.floor(Math.random() * 0xFFFFFF)
    this.playerColor    = data?.color    ?? 'white'
    this.playerInitials = data?.initials ?? 'PLY'
    this.roomCode   = data?.roomCode  ?? null
    this.playerId   = data?.playerId  ?? null
    this.opponentColor    = data?.opponentColor    ?? 'yellow'
    this.opponentInitials = data?.opponentInitials ?? 'OPP'
    this._dead = false
    this._eagleFired = false
    this._unsubOpponent = null
    this._lastSyncTime = 0
    this._opponentFinalScore = null
  }

  create() {
    generateSprites(this)

    this.map = new MapGenerator(this.mapSeed)
    this._laneCache = {}
    this._buildVisibleLanes(0)

    this.hazards = new Hazards(this, this.map)
    this._spawnHazardLanes(0)

    this.player = new Player(
      this,
      Math.floor(MAP_COLS / 2), 0,
      this.playerColor, this.playerInitials
    )

    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08)
    this.cameras.main.setFollowOffset(0, this.scale.height * 0.22)

    this.hud = new HUD(this)
    this._maxRow = 0

    // Opponent ghost (only in multiplayer)
    if (this.roomCode) {
      this.opponent = new Opponent(this, this.opponentColor, this.opponentInitials)
      const opponentId = this.playerId === 'p1' ? 'p2' : 'p1'
      this._unsubOpponent = subscribeToOpponent(this.roomCode, opponentId, (data) => {
        if (!data) return
        this.opponent.updateFromServer(data)
        if (data.dead && data.score !== undefined) {
          this._opponentFinalScore = data.score
          this.hud.setOpponentScore(data.score)
        } else if (data.score !== undefined) {
          this.hud.setOpponentScore(data.score)
        }
      })
    }

    const emitter = new Phaser.Events.EventEmitter()
    new Controls(this, emitter)

    emitter.on('move-forward', () => { Sounds.unlock(); this._tryMove('forward') })
    emitter.on('move-back',    () => { Sounds.unlock(); this._tryMove('back') })
    emitter.on('move-left',    () => { Sounds.unlock(); this._tryMove('left') })
    emitter.on('move-right',   () => { Sounds.unlock(); this._tryMove('right') })
  }

  _rowToY(row) { return -row * TILE_SIZE }

  _tryMove(direction) {
    if (this._dead) return
    const moved = this.player.move(direction, (col, row) => {
      if (row < 0) return false
      return this._isTileWalkable(col, row)
    })
    if (moved) {
      this._buildVisibleLanes(this.player.row)
      this._spawnHazardLanes(this.player.row)
      Sounds.hop()
      if (this.player.row > this._maxRow) {
        this._maxRow = this.player.row
        this.hud.setScore(this._maxRow)
      }
    }
  }

  _isTileWalkable(col, row) {
    if (col < 0 || col >= MAP_COLS) return false
    const lane = this.map.getLane(row)
    if (lane.type === 'grass') {
      return !lane.obstacles.some(o => o.kind === 'tree' && o.col === col)
    }
    return true
  }

  _buildVisibleLanes(playerRow) {
    const start = Math.max(0, playerRow - VISIBLE_BEHIND)
    const end = playerRow + VISIBLE_AHEAD
    for (let row = start; row <= end; row++) this._ensureLane(row)
  }

  _spawnHazardLanes(playerRow) {
    const start = Math.max(0, playerRow - VISIBLE_BEHIND)
    const end = playerRow + VISIBLE_AHEAD
    for (let row = start; row <= end; row++) this.hazards.spawnLane(row)
  }

  _ensureLane(row) {
    if (this._laneCache[row]) return
    this._laneCache[row] = true
    const lane = this.map.getLane(row)
    const y = this._rowToY(row)

    for (let col = 0; col < MAP_COLS; col++) {
      this.add.image(col * TILE_SIZE + TILE_SIZE / 2, y, `tile_${lane.type}`)
        .setDisplaySize(TILE_SIZE, TILE_SIZE).setDepth(0)
    }
    for (const obs of lane.obstacles) {
      if (obs.kind === 'tree') {
        this.add.image(obs.col * TILE_SIZE + TILE_SIZE / 2, y, 'tree')
          .setDisplaySize(TILE_SIZE, TILE_SIZE).setDepth(1)
      }
    }
  }

  update(time, delta) {
    if (this._dead) return
    const dt = delta / 1000

    this.hazards.update(dt)
    this.player.update()
    this.opponent?.update()

    const px = this.player.x
    const py = this.player.y
    const lane = this.map.getLane(this.player.row)

    // River: check log riding or drown
    if (lane.type === 'river' && !this.player.moving) {
      const log = this.hazards.getLogAtPlayer(px, py)
      if (log) {
        this.player.setOnLog(log, px - log.x)
      } else {
        Sounds.splash()
        this._die('drown')
        return
      }
    } else if (lane.type !== 'river') {
      this.player.onLog = null
    }

    // Car collision
    if (lane.type === 'road' && this.hazards.checkCarCollision(px, py)) {
      Sounds.carHit()
      this._die('car')
      return
    }

    // Train collision
    if (lane.type === 'rail' && this.hazards.checkTrainCollision(px, py)) {
      Sounds.trainHorn()
      this._die('train')
      return
    }

    // Eagle idle check
    if (!this._eagleFired && this.player.getIdleMs() > EAGLE_IDLE_MS) {
      this._eagleFired = true
      Sounds.eagleScreech()
      this.hazards.spawnEagle(px, py, () => this._die('eagle'))
    }

    // Fallen off bottom of screen
    const camBottom = this.cameras.main.scrollY + this.scale.height
    if (this.player.y > camBottom + TILE_SIZE * 2) {
      this._die('offscreen')
    }

    // Sync position to Firebase throttled to SYNC_INTERVAL_MS
    if (this.roomCode && time - this._lastSyncTime > SYNC_INTERVAL_MS) {
      this._lastSyncTime = time
      updatePosition(this.roomCode, this.playerId, {
        x: this.player.col, y: this.player.row, score: this._maxRow
      }).catch(() => {})
    }
  }

  _die(cause) {
    if (this._dead) return
    this._dead = true

    if (this.roomCode) {
      reportDeath(this.roomCode, this.playerId, this._maxRow).catch(() => {})
    }

    this.player.kill(() => {
      this.time.delayedCall(600, () => {
        this._unsubOpponent?.()
        this.scene.start('GameOver', {
          score: this._maxRow,
          opponentScore: this._opponentFinalScore
        })
      })
    })
  }
}
