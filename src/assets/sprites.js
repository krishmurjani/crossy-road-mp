// All sprites drawn via Phaser Graphics API — no external image files needed.
// Call generateSprites(scene) in Preload to register all textures.

const TILE = 64
const CHICKEN_COLORS = {
  white:  { body: 0xf5f5f5, wing: 0xdddddd, comb: 0xff3333, beak: 0xffaa00, feet: 0xffaa00 },
  yellow: { body: 0xffe135, wing: 0xf0c000, comb: 0xff3333, beak: 0xff8800, feet: 0xff8800 },
  red:    { body: 0xe03030, wing: 0xb82020, comb: 0xff8888, beak: 0xffaa00, feet: 0xffaa00 },
  blue:   { body: 0x3a7bd5, wing: 0x2660b0, comb: 0xff3333, beak: 0xffaa00, feet: 0xffaa00 },
  green:  { body: 0x3ab54a, wing: 0x2a8a38, comb: 0xff3333, beak: 0xffaa00, feet: 0xffaa00 },
}

function drawPixels(gfx, pixels, scale = 1) {
  for (const [color, rects] of Object.entries(pixels)) {
    gfx.fillStyle(parseInt(color), 1)
    for (const [x, y, w, h] of rects) {
      gfx.fillRect(x * scale, y * scale, (w || 1) * scale, (h || 1) * scale)
    }
  }
}

export function generateSprites(scene) {
  generateChickens(scene)
  generateTiles(scene)
  generateObstacles(scene)
}

function generateChickens(scene) {
  const S = 4 // pixel scale: 16x16 logical → 64x64 canvas

  for (const [name, c] of Object.entries(CHICKEN_COLORS)) {
    const key = `chicken_${name}`
    if (scene.textures.exists(key)) continue

    const gfx = scene.make.graphics({ x: 0, y: 0, add: false })

    // body (10×10 centered)
    gfx.fillStyle(c.body, 1)
    gfx.fillRect(3 * S, 4 * S, 10 * S, 9 * S)

    // wing shading
    gfx.fillStyle(c.wing, 1)
    gfx.fillRect(4 * S, 6 * S, 4 * S, 6 * S)

    // head
    gfx.fillStyle(c.body, 1)
    gfx.fillRect(5 * S, 1 * S, 7 * S, 6 * S)

    // comb (3 bumps)
    gfx.fillStyle(c.comb, 1)
    gfx.fillRect(6 * S, 0 * S, 2 * S, 2 * S)
    gfx.fillRect(9 * S, 0 * S, 2 * S, 2 * S)
    gfx.fillRect(7 * S, 1 * S, 2 * S, 1 * S)

    // eye
    gfx.fillStyle(0x000000, 1)
    gfx.fillRect(10 * S, 2 * S, 2 * S, 2 * S)
    gfx.fillStyle(0xffffff, 1)
    gfx.fillRect(11 * S, 2 * S, 1 * S, 1 * S)

    // beak
    gfx.fillStyle(c.beak, 1)
    gfx.fillRect(12 * S, 3 * S, 3 * S, 2 * S)

    // wattle
    gfx.fillStyle(0xff3333, 1)
    gfx.fillRect(12 * S, 5 * S, 2 * S, 2 * S)

    // feet
    gfx.fillStyle(c.feet, 1)
    gfx.fillRect(5 * S, 13 * S, 2 * S, 3 * S)
    gfx.fillRect(4 * S, 15 * S, 3 * S, 1 * S)
    gfx.fillRect(9 * S, 13 * S, 2 * S, 3 * S)
    gfx.fillRect(8 * S, 15 * S, 3 * S, 1 * S)

    gfx.generateTexture(key, 16 * S, 16 * S)
    gfx.destroy()
  }
}

function generateTiles(scene) {
  const T = TILE

  // Grass
  if (!scene.textures.exists('tile_grass')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x4a7c30, 1)
    g.fillRect(0, 0, T, T)
    g.fillStyle(0x3d6828, 1)
    for (let i = 0; i < 6; i++) {
      g.fillRect((i * 13) % T, (i * 17) % T, 4, 4)
    }
    g.generateTexture('tile_grass', T, T)
    g.destroy()
  }

  // Road
  if (!scene.textures.exists('tile_road')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x2c2c2c, 1)
    g.fillRect(0, 0, T, T)
    g.fillStyle(0x444444, 1)
    g.fillRect(0, 0, T, 2)
    g.fillRect(0, T - 2, T, 2)
    g.generateTexture('tile_road', T, T)
    g.destroy()
  }

  // River
  if (!scene.textures.exists('tile_river')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x1565c0, 1)
    g.fillRect(0, 0, T, T)
    g.fillStyle(0x1976d2, 1)
    for (let i = 0; i < 3; i++) {
      g.fillRect(i * 22, 10 + i * 8, 18, 4)
    }
    g.generateTexture('tile_river', T, T)
    g.destroy()
  }

  // Rail
  if (!scene.textures.exists('tile_rail')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x888888, 1)
    g.fillRect(0, 0, T, T)
    // sleepers
    g.fillStyle(0x5d4037, 1)
    for (let i = 0; i < 4; i++) {
      g.fillRect(i * 16 + 2, 0, 10, T)
    }
    // rails
    g.fillStyle(0xaaaaaa, 1)
    g.fillRect(0, 12, T, 5)
    g.fillRect(0, T - 17, T, 5)
    g.generateTexture('tile_rail', T, T)
    g.destroy()
  }
}

function generateObstacles(scene) {
  const T = TILE

  // Car (2×1 tiles wide)
  if (!scene.textures.exists('car_red')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0xd32f2f, 1)
    g.fillRect(4, 8, T * 2 - 8, T - 16)
    g.fillStyle(0x90caf9, 1)
    g.fillRect(12, 14, 40, 22)
    g.fillStyle(0x222222, 1)
    g.fillRect(4, 46, 22, 14)
    g.fillRect(T + 2, 46, 22, 14)
    g.fillStyle(0xffee58, 1)
    g.fillRect(T * 2 - 14, 20, 8, 10)
    g.generateTexture('car_red', T * 2, T)
    g.destroy()
  }

  if (!scene.textures.exists('car_yellow')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0xf9a825, 1)
    g.fillRect(4, 8, T * 2 - 8, T - 16)
    g.fillStyle(0x90caf9, 1)
    g.fillRect(12, 14, 40, 22)
    g.fillStyle(0x222222, 1)
    g.fillRect(4, 46, 22, 14)
    g.fillRect(T + 2, 46, 22, 14)
    g.fillStyle(0xffee58, 1)
    g.fillRect(T * 2 - 14, 20, 8, 10)
    g.generateTexture('car_yellow', T * 2, T)
    g.destroy()
  }

  // Log (3×1 tiles)
  if (!scene.textures.exists('log')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x795548, 1)
    g.fillRect(0, 8, T * 3, T - 16)
    g.fillStyle(0x6d4c41, 1)
    for (let i = 0; i < 4; i++) {
      g.fillRect(i * 48, 8, 4, T - 16)
    }
    g.fillStyle(0xa1887f, 1)
    g.fillRect(0, 12, T * 3, 6)
    g.fillRect(0, T - 18, T * 3, 6)
    // end caps
    g.fillStyle(0xbcaaa4, 1)
    g.fillRect(0, 8, 8, T - 16)
    g.fillRect(T * 3 - 8, 8, 8, T - 16)
    g.generateTexture('log', T * 3, T)
    g.destroy()
  }

  // Train (5×1 tiles)
  if (!scene.textures.exists('train')) {
    const W = T * 5
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x424242, 1)
    g.fillRect(0, 4, W, T - 8)
    g.fillStyle(0xef5350, 1)
    g.fillRect(4, 4, W - 8, 20)
    g.fillStyle(0x90caf9, 1)
    for (let i = 0; i < 4; i++) {
      g.fillRect(20 + i * 60, 10, 40, 12)
    }
    g.fillStyle(0x222222, 1)
    for (let i = 0; i < 6; i++) {
      g.fillRect(10 + i * 50, T - 14, 28, 12)
    }
    g.fillStyle(0xffee58, 1)
    g.fillRect(W - 14, 20, 10, 14)
    g.generateTexture('train', W, T)
    g.destroy()
  }

  // Eagle (2×1 tiles)
  if (!scene.textures.exists('eagle')) {
    const g = scene.make.graphics({ add: false })
    // body
    g.fillStyle(0x5d4037, 1)
    g.fillRect(48, 20, 32, 24)
    // wings spread
    g.fillStyle(0x4e342e, 1)
    g.fillRect(0, 16, 48, 16)
    g.fillRect(80, 16, 48, 16)
    // white head
    g.fillStyle(0xf5f5f5, 1)
    g.fillRect(56, 10, 20, 18)
    // eye
    g.fillStyle(0xffee58, 1)
    g.fillRect(68, 14, 4, 4)
    // beak
    g.fillStyle(0xffa000, 1)
    g.fillRect(76, 16, 8, 5)
    // talons
    g.fillStyle(0xffa000, 1)
    g.fillRect(52, 44, 8, 6)
    g.fillRect(68, 44, 8, 6)
    g.generateTexture('eagle', T * 2, T)
    g.destroy()
  }

  // Tree (1×1 tile)
  if (!scene.textures.exists('tree')) {
    const g = scene.make.graphics({ add: false })
    // trunk
    g.fillStyle(0x5d4037, 1)
    g.fillRect(26, 42, 12, 22)
    // foliage layers
    g.fillStyle(0x2e7d32, 1)
    g.fillRect(12, 30, 40, 20)
    g.fillStyle(0x388e3c, 1)
    g.fillRect(16, 18, 32, 18)
    g.fillStyle(0x43a047, 1)
    g.fillRect(22, 6, 20, 16)
    g.generateTexture('tree', T, T)
    g.destroy()
  }

  // Train signal (small, 0.5 tile)
  if (!scene.textures.exists('signal')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x333333, 1)
    g.fillRect(14, 4, 4, 40)
    g.fillStyle(0x333333, 1)
    g.fillRect(4, 4, 24, 28)
    g.fillStyle(0xff1744, 1)
    g.fillCircle(16, 14, 6)
    g.fillCircle(16, 28, 6)
    g.generateTexture('signal', 32, 48)
    g.destroy()
  }
}
