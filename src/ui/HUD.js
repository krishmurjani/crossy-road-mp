export default class HUD {
  constructor(scene) {
    this.scene = scene
    this._score = 0
    this._opponentScore = '?'

    // Fixed to camera so it stays on screen while map scrolls
    this.scoreText = scene.add.text(scene.scale.width / 2, 24, '0', {
      fontSize: '40px', color: '#ffffff', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(50)

    this.opponentText = scene.add.text(scene.scale.width - 16, 24, 'OPP: ?', {
      fontSize: '18px', color: '#ffee58', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(50)
  }

  setScore(score) {
    this._score = score
    this.scoreText.setText(String(score))
  }

  setOpponentScore(score) {
    this._opponentScore = score === null ? '?' : String(score)
    this.opponentText.setText(`OPP: ${this._opponentScore}`)
  }

  get score() { return this._score }
}
