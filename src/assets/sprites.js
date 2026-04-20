// Voxel-style sprites with top face + front face for isometric look.
// No outlines. All drawn via Phaser Graphics API.

export const TILE_W = 64   // tile width
export const TILE_H = 40   // tile height (Y-compressed for oblique perspective)
export const VOXEL_FRONT = 18  // height of front face on voxel objects

const CHICKEN_COLORS = {
  white:  { top: 0xf0f0f0, front: 0xc8c8c8, comb: 0xdd2222, beak: 0xffaa00, feet: 0xffaa00, wing: 0xd8d8d8 },
  yellow: { top: 0xffe135, front: 0xd4a800, comb: 0xdd2222, beak: 0xff8800, feet: 0xff8800, wing: 0xf0c800 },
  red:    { top: 0xe03030, front: 0xa01818, comb: 0xff9999, beak: 0xffaa00, feet: 0xffaa00, wing: 0xc02020 },
  blue:   { top: 0x4a90e2, front: 0x2a60b0, comb: 0xdd2222, beak: 0xffaa00, feet: 0xffaa00, wing: 0x3a78c8 },
  green:  { top: 0x4caf50, front: 0x2e7d32, comb: 0xdd2222, beak: 0xffaa00, feet: 0xffaa00, wing: 0x3a9040 },
}

export function generateSprites(scene) {
  generateChickens(scene)
  generateTiles(scene)
  generateObstacles(scene)
}

// ─── Chickens ────────────────────────────────────────────────────────────────

function generateChickens(scene) {
  for (const [name, c] of Object.entries(CHICKEN_COLORS)) {
    const key = `chicken_${name}`
    if (scene.textures.exists(key)) continue

    const W = 40, H = 52
    const g = scene.make.graphics({ add: false })

    // Body top face (parallelogram-ish rectangle, lighter)
    g.fillStyle(c.top, 1)
    g.fillRect(8, 16, 24, 16)

    // Body front face (darker)
    g.fillStyle(c.front, 1)
    g.fillRect(8, 30, 24, 12)

    // Wing on side
    g.fillStyle(c.wing, 1)
    g.fillRect(6, 20, 6, 18)

    // Head top
    g.fillStyle(c.top, 1)
    g.fillRect(18, 6, 16, 12)

    // Head front
    g.fillStyle(c.front, 1)
    g.fillRect(18, 16, 16, 6)

    // Comb (2 bumps on top of head)
    g.fillStyle(c.comb, 1)
    g.fillRect(20, 2, 4, 6)
    g.fillRect(26, 4, 4, 4)

    // Eye
    g.fillStyle(0x111111, 1)
    g.fillRect(30, 9, 3, 3)
    g.fillStyle(0xffffff, 1)
    g.fillRect(31, 9, 1, 1)

    // Beak
    g.fillStyle(c.beak, 1)
    g.fillRect(33, 12, 5, 3)

    // Wattle
    g.fillStyle(0xdd2222, 1)
    g.fillRect(33, 15, 3, 3)

    // Feet
    g.fillStyle(c.feet, 1)
    g.fillRect(12, 42, 4, 6)
    g.fillRect(10, 47, 6, 2)
    g.fillRect(22, 42, 4, 6)
    g.fillRect(20, 47, 6, 2)

    g.generateTexture(key, W, H)
    g.destroy()
  }
}

// ─── Tiles ───────────────────────────────────────────────────────────────────

function generateTiles(scene) {
  const W = TILE_W, H = TILE_H

  if (!scene.textures.exists('tile_grass')) {
    const g = scene.make.graphics({ add: false })
    // Top face (bright green)
    g.fillStyle(0x8dc63f, 1)
    g.fillRect(0, 0, W, H)
    // Subtle variation
    g.fillStyle(0x7ab82e, 1)
    g.fillRect(0, 0, W, 3)
    g.fillRect(0, H - 3, W, 3)
    g.generateTexture('tile_grass', W, H)
    g.destroy()
  }

  if (!scene.textures.exists('tile_road')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x555555, 1)
    g.fillRect(0, 0, W, H)
    // Lane edge lines
    g.fillStyle(0x777777, 1)
    g.fillRect(0, 0, W, 3)
    g.fillRect(0, H - 3, W, 3)
    // Dashed center line
    g.fillStyle(0xdddddd, 1)
    for (let x = 4; x < W; x += 16) g.fillRect(x, H / 2 - 1, 8, 2)
    g.generateTexture('tile_road', W, H)
    g.destroy()
  }

  if (!scene.textures.exists('tile_river')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x1565c0, 1)
    g.fillRect(0, 0, W, H)
    // Water shimmer lines
    g.fillStyle(0x1e88e5, 1)
    g.fillRect(0, 6, W, 4)
    g.fillRect(0, 18, W, 3)
    g.fillRect(0, 30, W, 4)
    g.generateTexture('tile_river', W, H)
    g.destroy()
  }

  if (!scene.textures.exists('tile_rail')) {
    const g = scene.make.graphics({ add: false })
    // Gravel base
    g.fillStyle(0x9e9e9e, 1)
    g.fillRect(0, 0, W, H)
    // Sleepers (crossties)
    g.fillStyle(0x6d4c41, 1)
    for (let x = 2; x < W; x += 14) g.fillRect(x, 0, 8, H)
    // Rails
    g.fillStyle(0xbdbdbd, 1)
    g.fillRect(0, 8, W, 4)
    g.fillRect(0, H - 12, W, 4)
    g.generateTexture('tile_rail', W, H)
    g.destroy()
  }
}

// ─── Obstacles ───────────────────────────────────────────────────────────────

function generateObstacles(scene) {
  const TW = TILE_W, TH = TILE_H
  const F = VOXEL_FRONT

  // ── Cars ──
  const carConfigs = [
    { key: 'car_red',    top: 0xe53935, front: 0xb71c1c, roof: 0xfafafa, roofFront: 0xe0e0e0 },
    { key: 'car_yellow', top: 0xf9a825, front: 0xe65100, roof: 0xfafafa, roofFront: 0xe0e0e0 },
    { key: 'car_blue',   top: 0x1e88e5, front: 0x0d47a1, roof: 0xfafafa, roofFront: 0xe0e0e0 },
  ]
  for (const c of carConfigs) {
    if (scene.textures.exists(c.key)) continue
    const CW = TW * 2, CH = TH + F
    const g = scene.make.graphics({ add: false })
    // Body top
    g.fillStyle(c.top, 1)
    g.fillRect(4, 0, CW - 8, TH - 4)
    // Body front face
    g.fillStyle(c.front, 1)
    g.fillRect(4, TH - 4, CW - 8, F)
    // Roof top (slightly recessed)
    g.fillStyle(c.roof, 1)
    g.fillRect(CW * 0.3, 4, CW * 0.4, TH * 0.45)
    // Roof front
    g.fillStyle(c.roofFront, 1)
    g.fillRect(CW * 0.3, TH * 0.45 + 4, CW * 0.4, 8)
    // Windows (dark)
    g.fillStyle(0x90caf9, 1)
    g.fillRect(CW * 0.32, 6, CW * 0.16, TH * 0.35)
    g.fillRect(CW * 0.52, 6, CW * 0.16, TH * 0.35)
    // Wheels
    g.fillStyle(0x212121, 1)
    g.fillRect(6, TH + 2, 14, F - 4)
    g.fillRect(CW - 20, TH + 2, 14, F - 4)
    // Headlight
    g.fillStyle(0xfff9c4, 1)
    g.fillRect(CW - 10, TH * 0.2, 6, 10)
    g.generateTexture(c.key, CW, CH)
    g.destroy()
  }

  // ── Log ──
  if (!scene.textures.exists('log')) {
    const LW = TW * 3, LH = TH * 0.7 + F
    const topH = Math.round(TH * 0.7)
    const g = scene.make.graphics({ add: false })
    // Log top (brown)
    g.fillStyle(0x8d6e63, 1)
    g.fillRect(0, 0, LW, topH)
    // Wood grain on top
    g.fillStyle(0x795548, 1)
    for (let x = 12; x < LW; x += 20) g.fillRect(x, 0, 3, topH)
    // Log front face
    g.fillStyle(0x6d4c41, 1)
    g.fillRect(0, topH, LW, F)
    // End caps
    g.fillStyle(0xbcaaa4, 1)
    g.fillRect(0, 0, 8, topH + F)
    g.fillRect(LW - 8, 0, 8, topH + F)
    // Ring on end cap
    g.fillStyle(0xa1887f, 1)
    g.fillRect(2, topH * 0.2, 4, topH * 0.6)
    g.generateTexture('log', LW, LH)
    g.destroy()
  }

  // ── Train ──
  if (!scene.textures.exists('train')) {
    const TRW = TW * 5, TRH = TH + F + 8
    const g = scene.make.graphics({ add: false })
    // Body top
    g.fillStyle(0x424242, 1)
    g.fillRect(0, 0, TRW, TH)
    // Red stripe on top
    g.fillStyle(0xe53935, 1)
    g.fillRect(0, 0, TRW, 8)
    // Windows
    g.fillStyle(0x90caf9, 1)
    for (let i = 0; i < 4; i++) g.fillRect(20 + i * 70, 12, 44, TH - 20)
    // Front face
    g.fillStyle(0x333333, 1)
    g.fillRect(0, TH, TRW, F + 8)
    // Wheels
    g.fillStyle(0x111111, 1)
    for (let i = 0; i < 5; i++) g.fillRect(10 + i * 60, TH + 6, 28, 16)
    // Headlight
    g.fillStyle(0xfff9c4, 1)
    g.fillRect(TRW - 16, TH * 0.3, 12, 12)
    g.generateTexture('train', TRW, TRH)
    g.destroy()
  }

  // ── Eagle ──
  if (!scene.textures.exists('eagle')) {
    const EW = TW * 2, EH = TH + 8
    const g = scene.make.graphics({ add: false })
    // Wings spread
    g.fillStyle(0x5d4037, 1)
    g.fillRect(0, EH * 0.3, EW, EH * 0.35)
    // Body
    g.fillStyle(0x4e342e, 1)
    g.fillRect(EW * 0.35, EH * 0.1, EW * 0.3, EH * 0.7)
    // White head
    g.fillStyle(0xfafafa, 1)
    g.fillRect(EW * 0.42, EH * 0.05, EW * 0.2, EH * 0.3)
    // Eye
    g.fillStyle(0xf9a825, 1)
    g.fillRect(EW * 0.57, EH * 0.12, 5, 5)
    // Beak
    g.fillStyle(0xffa000, 1)
    g.fillRect(EW * 0.62, EH * 0.18, 10, 5)
    // Talons
    g.fillStyle(0xffa000, 1)
    g.fillRect(EW * 0.4, EH * 0.8, 8, 6)
    g.fillRect(EW * 0.55, EH * 0.8, 8, 6)
    g.generateTexture('eagle', EW, EH)
    g.destroy()
  }

  // ── Tree (voxel cube) ──
  if (!scene.textures.exists('tree')) {
    const treeW = TW, treeH = TH + F + 16
    const foliageTopH = Math.round(treeH * 0.55)
    const g = scene.make.graphics({ add: false })
    // Trunk front
    g.fillStyle(0x5d4037, 1)
    g.fillRect(treeW * 0.38, foliageTopH + 6, treeW * 0.24, treeH - foliageTopH - 6)
    // Foliage top face (bright green)
    g.fillStyle(0x7cb342, 1)
    g.fillRect(6, 8, treeW - 12, foliageTopH - 8)
    // Foliage front face (dark green)
    g.fillStyle(0x558b2f, 1)
    g.fillRect(6, foliageTopH - 8, treeW - 12, 16)
    // Lighter patch on foliage top
    g.fillStyle(0x9ccc65, 1)
    g.fillRect(14, 14, treeW * 0.35, foliageTopH * 0.35)
    g.generateTexture('tree', treeW, treeH)
    g.destroy()
  }

  // ── Signal ──
  if (!scene.textures.exists('signal')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x424242, 1)
    g.fillRect(12, 8, 4, 36)
    g.fillStyle(0x212121, 1)
    g.fillRect(4, 8, 20, 24)
    g.fillStyle(0xe53935, 1)
    g.fillCircle(14, 16, 5)
    g.fillCircle(14, 28, 5)
    g.generateTexture('signal', 28, 48)
    g.destroy()
  }

  // ── Shadow ellipse ──
  if (!scene.textures.exists('shadow')) {
    const g = scene.make.graphics({ add: false })
    g.fillStyle(0x000000, 0.35)
    g.fillEllipse(40, 14, 56, 18)
    g.generateTexture('shadow', 80, 28)
    g.destroy()
  }
}
