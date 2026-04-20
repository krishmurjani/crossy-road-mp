import { TILE_W, TILE_H } from './MapGenerator.js'

export default class Opponent {
  constructor(scene, colorKey, initials) {
    this.scene = scene

    this.sprite = scene.add.image(0, 0, `chicken_${colorKey}`)
      .setDisplaySize(48, 60)
      .setDepth(9).setAlpha(0.65)

    this.badge = scene.add.text(0, 0, initials.toUpperCase().slice(0, 3), {
      fontSize: '10px', color: '#ffee58', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#000000bb', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(10)
  }

  updateFromServer(data) {
    if (!data) return
    const x = data.x * TILE_W + TILE_W / 2
    const y = -data.y * TILE_H
    this.scene.tweens.add({
      targets: this.sprite,
      x, y,
      duration: 120,
      ease: 'Quad.easeOut'
    })
  }

  update() {
    this.badge.x = this.sprite.x
    this.badge.y = this.sprite.y - 38
  }

  destroy() {
    this.sprite.destroy()
    this.badge.destroy()
  }
}
