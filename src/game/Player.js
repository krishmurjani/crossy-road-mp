import { TILE_SIZE, TILE_W, TILE_H, MAP_COLS } from './MapGenerator.js'

const MOVE_DURATION = 120
const IDLE_DEATH_MS = 5000
const ARC_HEIGHT = 32  // pixels — peak of hop arc

export default class Player {
  constructor(scene, col, row, colorKey, initials) {
    this.scene = scene
    this.col = col
    this.row = row
    this.colorKey = colorKey
    this.moving = false
    this.dead = false
    this.onLog = null

    // Shadow rendered below sprite
    this.shadow = scene.add.image(
      this._colToX(col), this._rowToY(row) + TILE_H * 0.6, 'shadow'
    ).setDepth(2).setAlpha(0.5)

    this.sprite = scene.add.image(
      this._colToX(col), this._rowToY(row), `chicken_${colorKey}`
    ).setDisplaySize(48, 60).setDepth(10)

    this.badge = scene.add.text(
      this.sprite.x, this.sprite.y - 38,
      initials.toUpperCase().slice(0, 3),
      { fontSize: '10px', color: '#fff', fontFamily: '"Press Start 2P", monospace',
        backgroundColor: '#000000bb', padding: { x: 4, y: 2 } }
    ).setOrigin(0.5).setDepth(11)

    this._resetIdleTimer()
  }

  _colToX(col) { return col * TILE_W + TILE_W / 2 }
  _rowToY(row) { return -row * TILE_H }

  _resetIdleTimer() { this._idleStart = Date.now() }
  getIdleMs() { return Date.now() - this._idleStart }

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

    const targetX = this._colToX(newCol)
    const targetY = this._rowToY(newRow)

    // Squash on takeoff
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: 0.75, scaleY: 0.65,
      duration: 60, ease: 'Quad.easeOut',
      yoyo: true
    })

    // Horizontal movement
    this.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      x: targetX,
      duration: MOVE_DURATION,
      ease: 'Linear'
    })

    // Parabolic arc on Y (sprite only, shadow stays flat)
    this.scene.tweens.add({
      targets: this.sprite,
      y: targetY,
      duration: MOVE_DURATION,
      ease: 'Linear',
      onUpdate: (tween) => {
        const t = tween.progress
        // Sine arc: rises then falls
        const arc = Math.sin(t * Math.PI) * ARC_HEIGHT
        this.sprite.y = Phaser.Math.Linear(this._rowToY(this.row === newRow ? this.row : this.row), targetY, t) - arc
      },
      onComplete: () => {
        this.sprite.y = targetY
        // Squash on landing
        this.scene.tweens.add({
          targets: this.sprite,
          scaleX: 1.2, scaleY: 0.75,
          duration: 60, ease: 'Quad.easeOut',
          yoyo: true,
          onComplete: () => { this.moving = false }
        })
      }
    })

    // Shadow follows X, stays at ground level
    this.scene.tweens.add({
      targets: this.shadow,
      y: targetY + TILE_H * 0.6,
      duration: MOVE_DURATION,
      ease: 'Linear'
    })

    return true
  }

  update() {
    if (this.dead) return
    this.badge.x = this.sprite.x
    this.badge.y = this.sprite.y - 38

    if (this.onLog) {
      this.sprite.x = this.onLog.x + this.onLog._playerOffsetX
      this.shadow.x = this.sprite.x
      this.col = Math.round((this.sprite.x - TILE_W / 2) / TILE_W)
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
    this.shadow.destroy()
    this.scene.tweens.add({
      targets: [this.sprite, this.badge],
      alpha: 0, scaleX: 2.5, scaleY: 2.5,
      duration: 400, ease: 'Quad.easeIn',
      onComplete: callback
    })
  }

  destroy() {
    this.sprite.destroy()
    this.badge.destroy()
    this.shadow?.destroy()
  }
}

// Expose Phaser globally for the tween onUpdate reference above
import * as Phaser from 'phaser'
