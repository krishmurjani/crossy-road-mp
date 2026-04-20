// All sounds generated via Web Audio API — no external audio files.

let _ctx = null

function ctx() {
  if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)()
  return _ctx
}

function tone(freq, type, duration, volume = 0.3, startTime = 0) {
  const ac = ctx()
  const t = ac.currentTime + startTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  osc.start(t)
  osc.stop(t + duration + 0.01)
}

function noise(duration, volume = 0.15, startTime = 0) {
  const ac = ctx()
  const t = ac.currentTime + startTime
  const bufSize = ac.sampleRate * duration
  const buf = ac.createBuffer(1, bufSize, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1
  const src = ac.createBufferSource()
  const gain = ac.createGain()
  src.buffer = buf
  src.connect(gain)
  gain.connect(ac.destination)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  src.start(t)
}

export const Sounds = {
  hop() {
    tone(520, 'square', 0.06, 0.2)
    tone(680, 'square', 0.04, 0.1, 0.04)
  },

  splash() {
    noise(0.3, 0.2)
    tone(180, 'sine', 0.3, 0.1)
  },

  carHit() {
    noise(0.15, 0.35)
    tone(80, 'sawtooth', 0.2, 0.25)
  },

  trainHorn() {
    tone(220, 'sawtooth', 0.25, 0.3)
    tone(275, 'sawtooth', 0.25, 0.2, 0.22)
  },

  eagleScreech() {
    const ac = ctx()
    const t = ac.currentTime
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(800, t)
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.5)
    gain.gain.setValueAtTime(0.3, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5)
    osc.start(t)
    osc.stop(t + 0.52)
  },

  signalDing() {
    tone(880, 'sine', 0.15, 0.2)
    tone(660, 'sine', 0.12, 0.15, 0.18)
  },

  // Unlock audio context on first user interaction (required by browsers)
  unlock() {
    try { ctx().resume() } catch (_) {}
  }
}
