import * as Phaser from 'phaser'
import MapGenerator, { TILE_SIZE, MAP_COLS } from '../game/MapGenerator.js'
import { generateSprites } from '../assets/sprites.js'

const VISIBLE_LANES = 14  // lanes rendered above and below player

export default class Game extends Phaser.Scene {
  constructor() { super('Game') }

  init(data) {
    this.mapSeed = data?.seed ?? Math.floor(Math.random() * 0xFFFFFF)
    this.playerColor = data?.color ?? 'white'
    this.playerInitials = data?.initials ?? 'AAA'
  }

  create() {
    generateSprites(this)
    this.map = new MapGenerator(this.mapSeed)

    this.tileGroup = this.add.group()
    this.obstacleGroup = this.add.group()

    // Player starts on lane 0 (ground level), center column
    this.playerRow = 0
    this.playerCol = Math.floor(MAP_COLS / 2)

    this._buildVisibleLanes()

    // Simple player placeholder — full movement in Iteration 4
    this.playerSprite = this.add.image(
      this.playerCol * TILE_SIZE + TILE_SIZE / 2,
      this._rowToY(this.playerRow),
      `chicken_${this.playerColor}`
    ).setDisplaySize(TILE_SIZE * 0.85, TILE_SIZE * 0.85).setDepth(10)

    // Camera
    this.cameras.main.startFollow(this.playerSprite, true, 0.1, 0.1)
    this.cameras.main.setFollowOffset(0, this.scale.height * 0.25)

    // Tap anywhere to go to GameOver (temp — replaced in Iteration 4)
    this.input.on('pointerdown', () => {
      this.scene.start('GameOver', { score: this.playerRow })
    })

    // Debug lane log
    console.log('First 20 lanes:', this.map.lanes.slice(0, 20).map(l => l.type))
  }

  _rowToY(row) {
    // Row 0 is bottom, increasing rows go up (toward top of screen)
    return -row * TILE_SIZE
  }

  _buildVisibleLanes() {
    const startRow = Math.max(0, this.playerRow - 2)
    const endRow = this.playerRow + VISIBLE_LANES

    for (let row = startRow; row <= endRow; row++) {
      this._ensureLane(row)
    }
  }

  _laneCache = {}

  _ensureLane(row) {
    if (this._laneCache[row]) return
    this._laneCache[row] = true

    const lane = this.map.getLane(row)
    const y = this._rowToY(row)
    const tileKey = `tile_${lane.type}`

    for (let col = 0; col < MAP_COLS; col++) {
      const tile = this.add.image(
        col * TILE_SIZE + TILE_SIZE / 2, y, tileKey
      ).setDisplaySize(TILE_SIZE, TILE_SIZE).setDepth(0)
      this.tileGroup.add(tile)
    }

    // Place static obstacles (trees)
    for (const obs of lane.obstacles) {
      if (obs.kind === 'tree') {
        const tree = this.add.image(
          obs.col * TILE_SIZE + TILE_SIZE / 2, y, 'tree'
        ).setDisplaySize(TILE_SIZE, TILE_SIZE).setDepth(1)
        this.obstacleGroup.add(tree)
      }
    }
  }
}
