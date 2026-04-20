import { TILE_SIZE } from './MapGenerator.js'

export default class Opponent {
  constructor(scene, colorKey, initials) {
    this.scene = scene
    this._targetX = 0
    this._targetY = 0

    this.sprite = scene.add.image(0, 0, `chicken_${colorKey}`)
      .setDisplaySize(TILE_SIZE * 0.85, TILE_SIZE * 0.85)
      .setDepth(9).setAlpha(0.7)

    this.badge = scene.add.text(0, 0, initials.toUpperCase().slice(0, 3), {
      fontSize: '14px', color: '#ffee58', fontFamily: 'monospace',
      backgroundColor: '#000000aa', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(10)
  }

  updateFromServer(data) {
    if (!data) return
    const x = data.x * TILE_SIZE + TILE_SIZE / 2
    const y = -data.y * TILE_SIZE

    this.scene.tweens.add({
      targets: this.sprite,
      x, y,
      duration: 120,
      ease: 'Quad.easeOut'
    })
    this._targetX = x
    this._targetY = y
  }

  update() {
    this.badge.x = this.sprite.x
    this.badge.y = this.sprite.y - TILE_SIZE * 0.7
  }

  destroy() {
    this.sprite.destroy()
    this.badge.destroy()
  }
}
