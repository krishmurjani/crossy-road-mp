import { TILE_SIZE, MAP_COLS } from './MapGenerator.js'

const MOVE_DURATION = 120  // ms per move tween
const IDLE_DEATH_MS = 5000

export default class Player {
  constructor(scene, col, row, colorKey, initials) {
    this.scene = scene
    this.col = col
    this.row = row
    this.colorKey = colorKey
    this.moving = false
    this.dead = false
    this.onLog = null  // reference to log the player is riding

    this.sprite = scene.add.image(
      col * TILE_SIZE + TILE_SIZE / 2,
      this._rowToY(row),
      `chicken_${colorKey}`
    ).setDisplaySize(TILE_SIZE * 0.85, TILE_SIZE * 0.85).setDepth(10)

    this.badge = scene.add.text(
      this.sprite.x, this.sprite.y - TILE_SIZE * 0.7,
      initials.toUpperCase().slice(0, 3),
      { fontSize: '14px', color: '#fff', fontFamily: 'monospace',
        backgroundColor: '#000000aa', padding: { x: 4, y: 2 } }
    ).setOrigin(0.5).setDepth(11)

    this._resetIdleTimer()
  }

  _rowToY(row) {
    return -row * TILE_SIZE
  }

  _resetIdleTimer() {
    this._idleStart = Date.now()
  }

  getIdleMs() {
    return Date.now() - this._idleStart
  }

  move(direction, canMoveTo) {
    if (this.moving || this.dead) return false

    let newCol = this.col
    let newRow = this.row

    switch (direction) {
      case 'forward': newRow += 1; break
      case 'back':    newRow = Math.max(0, newRow - 1); break
      case 'left':    newCol = Math.max(0, newCol - 1); break
      case 'right':   newCol = Math.min(MAP_COLS - 1, newCol + 1); break
    }

    if (!canMoveTo(newCol, newRow)) return false

    this.moving = true
    this.col = newCol
    this.row = newRow
    this.onLog = null
    this._resetIdleTimer()

    const targetX = newCol * TILE_SIZE + TILE_SIZE / 2
    const targetY = this._rowToY(newRow)

    this.scene.tweens.add({
      targets: this.sprite,
      x: targetX, y: targetY,
      duration: MOVE_DURATION,
      ease: 'Quad.easeOut',
      onComplete: () => { this.moving = false }
    })

    return true
  }

  update() {
    if (this.dead) return

    // Sync badge to sprite position
    this.badge.x = this.sprite.x
    this.badge.y = this.sprite.y - TILE_SIZE * 0.7

    // Ride log drift
    if (this.onLog) {
      this.sprite.x = this.onLog.x + this.onLog._playerOffsetX
      this.col = Math.round((this.sprite.x - TILE_SIZE / 2) / TILE_SIZE)
    }
  }

  setOnLog(log, offsetX) {
    this.onLog = log
    this.onLog._playerOffsetX = offsetX
    this._resetIdleTimer()
  }

  get x() { return this.sprite.x }
  get y() { return this.sprite.y }

  kill(callback) {
    if (this.dead) return
    this.dead = true

    this.scene.tweens.add({
      targets: [this.sprite, this.badge],
      alpha: 0, scaleX: 2, scaleY: 2,
      duration: 400, ease: 'Quad.easeIn',
      onComplete: callback
    })
  }

  destroy() {
    this.sprite.destroy()
    this.badge.destroy()
  }
}
