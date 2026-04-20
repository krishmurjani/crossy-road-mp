import * as Phaser from 'phaser'
import { generateSprites } from '../assets/sprites.js'
import ColorPicker from '../ui/ColorPicker.js'
import { createRoom, joinRoom, subscribeToRoom } from '../firebase/room.js'

export default class Lobby extends Phaser.Scene {
  constructor() { super('Lobby') }

  init(data) {
    this.mode = data?.mode ?? 'create'
    this._selectedColor = 'white'
    this._initials = 'AAA'
    this._unsubRoom = null
    this._roomCode = null
    this._playerId = null
    this._seed = null
  }

  create() {
    generateSprites(this)
    const { width, height } = this.scale

    this.add.rectangle(0, 0, width, height, 0x1a1a2e).setOrigin(0)
    this.add.rectangle(20, 20, width - 40, height - 40)
      .setStrokeStyle(2, 0x3a7bd5).setFillStyle(0x111122).setOrigin(0)

    this.add.text(width / 2, 56, this.mode === 'create' ? 'CREATE ROOM' : 'JOIN ROOM', {
      fontSize: '26px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5)

    // Color picker
    this.add.text(width / 2, 120, 'CHOOSE YOUR CHICKEN', {
      fontSize: '14px', color: '#aaa', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)
    new ColorPicker(this, width / 2, 175, (color) => { this._selectedColor = color })

    // Initials
    this.add.text(width / 2, 230, 'YOUR INITIALS (3 CHARS)', {
      fontSize: '14px', color: '#aaa', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)

    this._initialsText = this.add.text(width / 2, 268, this._initials, {
      fontSize: '28px', color: '#fff', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#333', padding: { x: 14, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    this._initialsText.on('pointerdown', () => this._openInitialsInput())

    // Divider
    this.add.rectangle(width / 2, 318, width - 80, 2, 0x333355).setOrigin(0.5)

    if (this.mode === 'create') {
      this._buildCreateUI(width, height)
    } else {
      this._buildJoinUI(width, height)
    }

    // Back button
    this.add.text(width / 2, height - 44, '[ BACK ]', {
      fontSize: '18px', color: '#888', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#222', padding: { x: 12, y: 6 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this._unsubRoom?.()
        this.scene.start('MainMenu')
      })
  }

  _buildCreateUI(width, height) {
    const btn = this.add.text(width / 2, 380, '[ CREATE ROOM ]', {
      fontSize: '22px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#333', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    btn.on('pointerdown', async () => {
      btn.setAlpha(0.5).disableInteractive()
      try {
        const result = await createRoom({
          color: this._selectedColor,
          initials: this._initials
        })
        this._roomCode = result.code
        this._playerId = result.playerId
        this._seed = result.seed
        this._showWaiting(width, height, result.code)
        this._waitForOpponent(result.code)
      } catch (e) {
        btn.setAlpha(1).setInteractive({ useHandCursor: true })
        this._showError(width, 'Failed to create room')
      }
    })
  }

  _buildJoinUI(width, height) {
    this.add.text(width / 2, 348, 'ENTER ROOM CODE', {
      fontSize: '14px', color: '#aaa', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)

    this._codeText = this.add.text(width / 2, 388, '_ _ _ _', {
      fontSize: '32px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#222', padding: { x: 14, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    this._codeText.on('pointerdown', () => this._openCodeInput(width, height))

    this._joinBtn = this.add.text(width / 2, 460, '[ JOIN ]', {
      fontSize: '22px', color: '#ffffff', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#333', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    this._joinBtn.on('pointerdown', () => this._doJoin(width, height))
    this._enteredCode = ''
  }

  _openInitialsInput() {
    const input = document.getElementById('lobby-input')
    input.value = this._initials
    input.maxLength = 3
    input.placeholder = 'AAA'
    input.style.display = 'block'
    input.style.top = '34%'
    input.focus()

    const done = () => {
      const val = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'AAA'
      this._initials = val.padEnd(3, 'A')
      this._initialsText.setText(this._initials)
      input.style.display = 'none'
      input.removeEventListener('blur', done)
      input.removeEventListener('keydown', onKey)
    }
    const onKey = (e) => { if (e.key === 'Enter') done() }
    input.addEventListener('blur', done)
    input.addEventListener('keydown', onKey)
  }

  _openCodeInput(width, height) {
    const input = document.getElementById('lobby-input')
    input.value = this._enteredCode
    input.maxLength = 4
    input.placeholder = 'CODE'
    input.style.display = 'block'
    input.style.top = '46%'
    input.focus()

    const done = () => {
      const val = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
      this._enteredCode = val
      this._codeText.setText(val.padEnd(4, '_').split('').join(' '))
      input.style.display = 'none'
      input.removeEventListener('blur', done)
      input.removeEventListener('keydown', onKey)
    }
    const onKey = (e) => { if (e.key === 'Enter') done() }
    input.addEventListener('blur', done)
    input.addEventListener('keydown', onKey)
  }

  async _doJoin(width, height) {
    if (!this._enteredCode || this._enteredCode.length < 4) {
      this._showError(width, 'Enter a 4-char code')
      return
    }
    this._joinBtn.setAlpha(0.5).disableInteractive()
    try {
      const result = await joinRoom(this._enteredCode, {
        color: this._selectedColor,
        initials: this._initials
      })
      this._roomCode = result.code
      this._playerId = result.playerId
      this._seed = result.seed
      this._startGame(result.code, result.seed, 'p1')
    } catch (e) {
      this._joinBtn.setAlpha(1).setInteractive({ useHandCursor: true })
      this._showError(width, e.message || 'Failed to join')
    }
  }

  _showWaiting(width, height, code) {
    this._statusText = this.add.text(width / 2, 470, `ROOM CODE:\n${code}`, {
      fontSize: '28px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      align: 'center', stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5)

    this._waitText = this.add.text(width / 2, 560, 'Waiting for opponent...', {
      fontSize: '16px', color: '#aaa', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)

    this.tweens.add({
      targets: this._waitText, alpha: 0.2,
      yoyo: true, repeat: -1, duration: 700
    })
  }

  _waitForOpponent(code) {
    this._unsubRoom = subscribeToRoom(code, (room) => {
      if (!room) return
      if (room.status === 'ready' && room.players?.p2) {
        this._unsubRoom?.()
        this._startGame(code, room.seed, room.players.p2)
      }
    })
  }

  _startGame(code, seed, opponentData) {
    const myData = { color: this._selectedColor, initials: this._initials }
    const oppData = typeof opponentData === 'object'
      ? opponentData
      : { color: 'yellow', initials: 'OPP' }

    this._unsubRoom?.()
    document.getElementById('lobby-input').style.display = 'none'

    this.scene.start('Game', {
      seed,
      color: myData.color,
      initials: myData.initials,
      roomCode: code,
      playerId: this._playerId,
      opponentColor: oppData.color ?? 'yellow',
      opponentInitials: oppData.initials ?? 'OPP',
    })
  }

  _showError(width, msg) {
    if (this._errText) this._errText.destroy()
    this._errText = this.add.text(width / 2, 520, msg, {
      fontSize: '16px', color: '#ff5555', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)
    this.time.delayedCall(3000, () => this._errText?.destroy())
  }
}
