import * as Phaser from 'phaser'
import MapGenerator, { TILE_SIZE, MAP_COLS } from '../game/MapGenerator.js'
import { generateSprites } from '../assets/sprites.js'
import Player from '../game/Player.js'
import Controls from '../game/Controls.js'

const VISIBLE_LANES = 16

export default class Game extends Phaser.Scene {
  constructor() { super('Game') }

  init(data) {
    this.mapSeed = data?.seed ?? Math.floor(Math.random() * 0xFFFFFF)
    this.playerColor = data?.color ?? 'white'
    this.playerInitials = data?.initials ?? 'PLY'
  }

  create() {
    generateSprites(this)

    this.map = new MapGenerator(this.mapSeed)
    this.tileGroup = this.add.group()
    this.obstacleGroup = this.add.group()
    this._laneCache = {}
    this._buildVisibleLanes(0)

    this.player = new Player(
      this,
      Math.floor(MAP_COLS / 2), 0,
      this.playerColor, this.playerInitials
    )

    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08)
    this.cameras.main.setFollowOffset(0, this.scale.height * 0.22)

    this.events = new Phaser.Events.EventEmitter()
    new Controls(this, this.events)

    this.events.on('move-forward', () => this._tryMove('forward'))
    this.events.on('move-back',    () => this._tryMove('back'))
    this.events.on('move-left',    () => this._tryMove('left'))
    this.events.on('move-right',   () => this._tryMove('right'))

    console.log('Map seed:', this.mapSeed)
    console.log('First 20 lanes:', this.map.lanes.slice(0, 20).map(l => l.type))
  }

  _rowToY(row) {
    return -row * TILE_SIZE
  }

  _tryMove(direction) {
    const moved = this.player.move(direction, (col, row) => {
      return this._isTileWalkable(col, row)
    })
    if (moved) {
      this._buildVisibleLanes(this.player.row)
      this._updateCamera()
    }
  }

  _isTileWalkable(col, row) {
    if (col < 0 || col >= MAP_COLS) return false
    const lane = this.map.getLane(row)
    // Block tree tiles
    if (lane.type === 'grass') {
      return !lane.obstacles.some(o => o.kind === 'tree' && o.col === col)
    }
    return true
  }

  _updateCamera() {
    // Prevent camera from going below row 0
    const minY = this._rowToY(0) + this.scale.height * 0.5
    this.cameras.main.setBounds(
      -Infinity, -Infinity, Infinity, minY
    )
  }

  _buildVisibleLanes(playerRow) {
    const startRow = Math.max(0, playerRow - 2)
    const endRow = playerRow + VISIBLE_LANES
    for (let row = startRow; row <= endRow; row++) {
      this._ensureLane(row)
    }
  }

  _ensureLane(row) {
    if (this._laneCache[row]) return
    this._laneCache[row] = true

    const lane = this.map.getLane(row)
    const y = this._rowToY(row)

    for (let col = 0; col < MAP_COLS; col++) {
      this.add.image(
        col * TILE_SIZE + TILE_SIZE / 2, y, `tile_${lane.type}`
      ).setDisplaySize(TILE_SIZE, TILE_SIZE).setDepth(0)
    }

    for (const obs of lane.obstacles) {
      if (obs.kind === 'tree') {
        this.add.image(
          obs.col * TILE_SIZE + TILE_SIZE / 2, y, 'tree'
        ).setDisplaySize(TILE_SIZE, TILE_SIZE).setDepth(1)
      }
    }
  }

  update() {
    this.player.update()
  }
}
