// Touch controls: tap anywhere = forward, swipe = directional.
// Emits events on the provided EventEmitter: move-forward, move-left, move-right, move-back

const SWIPE_THRESHOLD = 30  // px to distinguish tap from swipe

export default class Controls {
  constructor(scene, emitter) {
    this.emitter = emitter
    this._startX = 0
    this._startY = 0
    this._moved = false

    scene.input.on('pointerdown', (p) => {
      this._startX = p.x
      this._startY = p.y
      this._moved = false
    })

    scene.input.on('pointerup', (p) => {
      const dx = p.x - this._startX
      const dy = p.y - this._startY
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < SWIPE_THRESHOLD) {
        emitter.emit('move-forward')
        return
      }

      if (Math.abs(dx) > Math.abs(dy)) {
        emitter.emit(dx > 0 ? 'move-right' : 'move-left')
      } else {
        emitter.emit(dy > 0 ? 'move-back' : 'move-forward')
      }
    })
  }
}
