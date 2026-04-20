// Color picker rendered with Phaser Graphics — 5 swatches, tap to select.

const COLORS = [
  { key: 'white',  hex: 0xf5f5f5, label: 'W' },
  { key: 'yellow', hex: 0xffe135, label: 'Y' },
  { key: 'red',    hex: 0xe03030, label: 'R' },
  { key: 'blue',   hex: 0x3a7bd5, label: 'B' },
  { key: 'green',  hex: 0x3ab54a, label: 'G' },
]

export { COLORS }

export default class ColorPicker {
  constructor(scene, cx, cy, onChange) {
    this.scene = scene
    this.selected = 'white'
    this._swatches = []

    const SIZE = 52
    const GAP = 12
    const totalW = COLORS.length * SIZE + (COLORS.length - 1) * GAP
    let x = cx - totalW / 2 + SIZE / 2

    for (const c of COLORS) {
      const gfx = scene.add.graphics()
      const sprite = scene.add.image(x, cy, `chicken_${c.key}`)
        .setDisplaySize(SIZE, SIZE)
        .setInteractive({ useHandCursor: true })

      const bg = scene.add.graphics()

      sprite.on('pointerdown', () => {
        this.selected = c.key
        this._refresh()
        onChange(c.key)
      })

      this._swatches.push({ key: c.key, sprite, bg, x, y: cy, gfx })
      x += SIZE + GAP
    }

    this._refresh()
  }

  _refresh() {
    const SIZE = 52
    for (const s of this._swatches) {
      s.bg.clear()
      if (s.key === this.selected) {
        s.bg.lineStyle(3, 0xffe135, 1)
        s.bg.strokeRect(s.x - SIZE / 2 - 4, s.y - SIZE / 2 - 4, SIZE + 8, SIZE + 8)
      }
    }
  }
}
