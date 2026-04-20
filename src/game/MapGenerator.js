// Seeded deterministic map generator using mulberry32 PRNG.
// Same seed → identical lane sequence on both clients (multiplayer parity).

export const TILE_SIZE = 64   // kept for collision/grid logic
export const TILE_W = 64      // rendered tile width
export const TILE_H = 40      // rendered tile height (Y-compressed)
export const MAP_COLS = 7     // number of horizontal tiles

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

const LANE_WEIGHTS = [
  { type: 'grass', weight: 40 },
  { type: 'road',  weight: 25 },
  { type: 'river', weight: 20 },
  { type: 'rail',  weight: 15 },
]

function weightedPick(rng, weights) {
  const total = weights.reduce((s, w) => s + w.weight, 0)
  let r = rng() * total
  for (const w of weights) {
    r -= w.weight
    if (r <= 0) return w.type
  }
  return weights[weights.length - 1].type
}

function buildLane(type, rng) {
  const direction = rng() < 0.5 ? 1 : -1
  let speed, obstacleCount

  switch (type) {
    case 'grass':
      return { type, direction: 0, speed: 0, obstacles: buildGrassObstacles(rng) }
    case 'road':
      speed = 80 + rng() * 120
      obstacleCount = 1 + Math.floor(rng() * 3)
      return { type, direction, speed, obstacles: buildRoadObstacles(rng, obstacleCount) }
    case 'river':
      speed = 40 + rng() * 60
      return { type, direction, speed, obstacles: buildRiverObstacles(rng) }
    case 'rail':
      speed = 600
      return { type, direction, speed, obstacles: [] }
    default:
      return { type: 'grass', direction: 0, speed: 0, obstacles: [] }
  }
}

function buildGrassObstacles(rng) {
  const trees = []
  for (let col = 0; col < MAP_COLS; col++) {
    if (rng() < 0.3) {
      trees.push({ kind: 'tree', col, solid: true })
    }
  }
  return trees
}

function buildRoadObstacles(rng, count) {
  const cars = []
  // Space cars so they don't start overlapping (each car is 2 tiles wide)
  const startPositions = []
  for (let i = 0; i < count; i++) {
    // x position in world pixels, spread across an extended road width
    const x = rng() * (MAP_COLS + 4) * TILE_SIZE - 2 * TILE_SIZE
    startPositions.push(x)
  }
  startPositions.sort((a, b) => a - b)
  const carKeys = ['car_red', 'car_yellow']
  startPositions.forEach((x, i) => {
    cars.push({ kind: 'car', textureKey: carKeys[i % 2], startX: x, width: TILE_SIZE * 2 })
  })
  return cars
}

function buildRiverObstacles(rng) {
  const logs = []
  const count = 1 + Math.floor(rng() * 3)
  let x = rng() * TILE_SIZE * 2
  for (let i = 0; i < count; i++) {
    logs.push({ kind: 'log', startX: x, width: TILE_SIZE * 3 })
    x += TILE_SIZE * 3 + TILE_SIZE + rng() * TILE_SIZE * 2
  }
  return logs
}

export default class MapGenerator {
  constructor(seed) {
    this.seed = seed
    this.rng = mulberry32(seed)
    this.lanes = []
    this._generate(6) // pre-generate first safe grass lanes + buffer
  }

  _generate(count) {
    const total = this.lanes.length
    for (let i = 0; i < count; i++) {
      const idx = total + i
      // First 4 lanes always grass (safe start zone)
      if (idx < 4) {
        this.lanes.push(buildLane('grass', this.rng))
        continue
      }

      const prev = this.lanes[this.lanes.length - 1]
      const prev2 = this.lanes.length > 1 ? this.lanes[this.lanes.length - 2] : null

      // Enforce spacing rules: no river/rail after another river/rail
      // and always at least 2 grass between river and rail clusters
      let availableWeights = [...LANE_WEIGHTS]
      if (prev.type === 'river' || prev.type === 'rail') {
        availableWeights = availableWeights.filter(w => w.type !== 'river' && w.type !== 'rail')
      }
      if (prev.type === 'grass' && prev2 && (prev2.type === 'river' || prev2.type === 'rail')) {
        availableWeights = availableWeights.filter(w => w.type !== 'river' && w.type !== 'rail')
      }

      const type = weightedPick(this.rng, availableWeights)
      this.lanes.push(buildLane(type, this.rng))
    }
  }

  getLane(index) {
    // Lazily generate more lanes as player advances
    while (index >= this.lanes.length - 5) {
      this._generate(10)
    }
    return this.lanes[index]
  }

  getTotalGenerated() {
    return this.lanes.length
  }
}
