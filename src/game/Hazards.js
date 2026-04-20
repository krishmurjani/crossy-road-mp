import { TILE_SIZE, TILE_W, TILE_H, MAP_COLS } from './MapGenerator.js'
import { Sounds } from '../assets/sounds.js'

const ROAD_WIDTH = MAP_COLS * TILE_W
const SPAWN_BUFFER = TILE_W * 3

export default class Hazards {
  constructor(scene, map) {
    this.scene = scene
    this.map = map
    this._rowToY = (row) => -row * TILE_H

    this.cars = []    // { sprite, row, speed, direction, width }
    this.logs = []    // { sprite, row, speed, direction, width }
    this.trains = []  // { sprite, row, speed, direction, signalSprite, warned }
    this.eagle = null

    this._signalTimers = {}  // row → timer
    this._activeRows = new Set()
  }

  spawnLane(row) {
    if (this._activeRows.has(row)) return
    this._activeRows.add(row)

    const lane = this.map.getLane(row)
    const y = this._rowToY(row)

    if (lane.type === 'road') {
      this._spawnCars(lane, row, y)
    } else if (lane.type === 'river') {
      this._spawnLogs(lane, row, y)
    } else if (lane.type === 'rail') {
      this._scheduleTrains(lane, row, y)
    }
  }

  _spawnCars(lane, row, y) {
    for (const obs of lane.obstacles) {
      const shadow = this.scene.add.image(obs.startX, y + TILE_H * 0.55, 'shadow')
        .setDisplaySize(obs.width * 0.9, 20).setAlpha(0.4).setDepth(3)
      const sprite = this.scene.add.image(obs.startX, y, obs.textureKey)
        .setDisplaySize(obs.width, TILE_H * 0.8)
        .setDepth(5)
      sprite._direction = lane.direction
      sprite._row = row
      if (lane.direction < 0) { sprite.setFlipX(true); shadow.setFlipX(true) }
      this.cars.push({ sprite, shadow, row, speed: lane.speed, direction: lane.direction, width: obs.width })
    }
  }

  _spawnLogs(lane, row, y) {
    for (const obs of lane.obstacles) {
      const shadow = this.scene.add.image(obs.startX, y + TILE_H * 0.45, 'shadow')
        .setDisplaySize(obs.width * 0.85, 16).setAlpha(0.35).setDepth(3)
      const sprite = this.scene.add.image(obs.startX, y, 'log')
        .setDisplaySize(obs.width, TILE_H * 0.65)
        .setDepth(4)
      this.logs.push({ sprite, shadow, row, speed: lane.speed, direction: lane.direction, width: obs.width })
    }
  }

  _scheduleTrains(lane, row, y) {
    const fireAt = () => {
      // Show signal 3s before train
      const signalX = lane.direction > 0
        ? -TILE_W
        : MAP_COLS * TILE_W + TILE_W
      const signalSprite = this.scene.add.image(signalX, y - TILE_H * 0.5, 'signal')
        .setDisplaySize(32, 48).setDepth(8)

      // Flash the signal with ding sounds
      let dingCount = 0
      const dingInterval = this.scene.time.addEvent({
        delay: 400, repeat: 5,
        callback: () => { Sounds.signalDing(); dingCount++ }
      })
      this.scene.tweens.add({
        targets: signalSprite, alpha: 0.2,
        yoyo: true, repeat: 5, duration: 250,
        onComplete: () => {
          signalSprite.destroy()
          this._fireTrain(lane, row, y)
        }
      })

      // Re-schedule next train
      this._signalTimers[row] = this.scene.time.delayedCall(
        6000 + Math.random() * 4000, fireAt
      )
    }

    // Initial delay varies by row so trains don't all arrive at once
    const initialDelay = 3000 + (row % 5) * 1200
    this._signalTimers[row] = this.scene.time.delayedCall(initialDelay, fireAt)
  }

  _fireTrain(lane, row, y) {
    const trainW = TILE_W * 5
    const startX = lane.direction > 0
      ? -trainW - TILE_W
      : MAP_COLS * TILE_W + TILE_W
    const endX = lane.direction > 0
      ? MAP_COLS * TILE_W + trainW + TILE_W
      : -trainW - TILE_W

    const sprite = this.scene.add.image(startX, y, 'train')
      .setDisplaySize(trainW, TILE_H * 0.8)
      .setDepth(6)
    if (lane.direction < 0) sprite.setFlipX(true)

    this.scene.tweens.add({
      targets: sprite,
      x: endX,
      duration: ((Math.abs(endX - startX)) / lane.speed) * 1000,
      ease: 'Linear',
      onComplete: () => sprite.destroy()
    })

    this.trains.push({ sprite, row, active: true })
  }

  spawnEagle(playerX, playerY, onComplete) {
    if (this.eagle) return

    const startX = playerX
    const startY = playerY - this.scene.scale.height * 0.8

    this.eagle = this.scene.add.image(startX, startY, 'eagle')
      .setDisplaySize(TILE_W * 2, TILE_H)
      .setDepth(20)
      .setAlpha(0)

    this.scene.tweens.add({
      targets: this.eagle,
      y: playerY - TILE_H * 0.3,
      alpha: 1,
      duration: 600,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.scene.time.delayedCall(200, () => {
          this.scene.tweens.add({
            targets: this.eagle,
            y: startY - this.scene.scale.height,
            duration: 500,
            ease: 'Quad.easeOut',
            onComplete: () => {
              this.eagle?.destroy()
              this.eagle = null
              onComplete()
            }
          })
        })
      }
    })
  }

  update(dt) {
    const mapW = MAP_COLS * TILE_W

    // Move cars and wrap
    for (const car of this.cars) {
      car.sprite.x += car.direction * car.speed * dt
      car.shadow.x = car.sprite.x
      const halfW = car.width / 2
      if (car.direction > 0 && car.sprite.x > mapW + halfW + SPAWN_BUFFER) {
        car.sprite.x = -halfW - SPAWN_BUFFER
        car.shadow.x = car.sprite.x
      } else if (car.direction < 0 && car.sprite.x < -halfW - SPAWN_BUFFER) {
        car.sprite.x = mapW + halfW + SPAWN_BUFFER
        car.shadow.x = car.sprite.x
      }
    }

    // Move logs and wrap
    for (const log of this.logs) {
      log.sprite.x += log.direction * log.speed * dt
      log.shadow.x = log.sprite.x
      const halfW = log.width / 2
      if (log.direction > 0 && log.sprite.x > mapW + halfW + SPAWN_BUFFER) {
        log.sprite.x = -halfW - SPAWN_BUFFER
        log.shadow.x = log.sprite.x
      } else if (log.direction < 0 && log.sprite.x < -halfW - SPAWN_BUFFER) {
        log.sprite.x = mapW + halfW + SPAWN_BUFFER
        log.shadow.x = log.sprite.x
      }
    }
  }

  // Returns the log under the player, or null
  getLogAtPlayer(playerX, playerY) {
    for (const log of this.logs) {
      const ly = log.sprite.y
      if (Math.abs(ly - playerY) < TILE_H * 0.6) {
        const lx = log.sprite.x
        const hw = log.width / 2
        if (playerX >= lx - hw && playerX <= lx + hw) {
          return log.sprite
        }
      }
    }
    return null
  }

  // Returns true if player collides with a car
  checkCarCollision(playerX, playerY) {
    for (const car of this.cars) {
      if (Math.abs(car.sprite.y - playerY) > TILE_H * 0.5) continue
      const hw = car.width / 2 - 6
      const hh = TILE_H * 0.3
      if (
        Math.abs(car.sprite.x - playerX) < hw &&
        Math.abs(car.sprite.y - playerY) < hh
      ) return true
    }
    return false
  }

  // Returns true if player collides with a moving train
  checkTrainCollision(playerX, playerY) {
    const trainW = TILE_W * 5
    for (const t of this.trains) {
      if (!t.active || !t.sprite.active) continue
      if (Math.abs(t.sprite.y - playerY) > TILE_H * 0.5) continue
      const hw = trainW / 2 - 4
      if (Math.abs(t.sprite.x - playerX) < hw) return true
    }
    return false
  }

  destroyRow(row) {
    this.cars = this.cars.filter(c => {
      if (c.row === row) { c.sprite.destroy(); c.shadow?.destroy(); return false }
      return true
    })
    this.logs = this.logs.filter(l => {
      if (l.row === row) { l.sprite.destroy(); l.shadow?.destroy(); return false }
      return true
    })
    if (this._signalTimers[row]) {
      this._signalTimers[row].remove()
      delete this._signalTimers[row]
    }
    this._activeRows.delete(row)
  }
}
