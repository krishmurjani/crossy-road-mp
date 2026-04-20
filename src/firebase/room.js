import { getDb } from './client.js'
import { ref, set, get, update, onValue, off, serverTimestamp } from 'firebase/database'

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function randomSeed() {
  return Math.floor(Math.random() * 0xFFFFFF)
}

export async function createRoom(playerData) {
  const db = getDb()
  const code = randomCode()
  const seed = randomSeed()
  await set(ref(db, `rooms/${code}`), {
    seed, status: 'waiting', createdAt: serverTimestamp(),
    players: { p1: { ...playerData, ready: true, dead: false, score: 0, x: 3, y: 0 } }
  })
  return { code, seed, playerId: 'p1' }
}

export async function joinRoom(code, playerData) {
  const db = getDb()
  const roomRef = ref(db, `rooms/${code}`)
  const snap = await get(roomRef)
  if (!snap.exists()) throw new Error('Room not found')
  const room = snap.val()
  if (room.status !== 'waiting') throw new Error('Room is full or already started')
  if (room.players?.p2) throw new Error('Room is full')
  await update(roomRef, {
    status: 'ready',
    'players/p2': { ...playerData, ready: true, dead: false, score: 0, x: 3, y: 0 }
  })
  return { code, seed: room.seed, playerId: 'p2' }
}

export function subscribeToRoom(code, callback) {
  const db = getDb()
  const roomRef = ref(db, `rooms/${code}`)
  onValue(roomRef, (snap) => callback(snap.val()))
  return () => off(roomRef)
}

export async function updatePosition(code, playerId, pos) {
  const db = getDb()
  await update(ref(db, `rooms/${code}/players/${playerId}`), {
    x: pos.x, y: pos.y, score: pos.score
  })
}

export async function reportDeath(code, playerId, finalScore) {
  const db = getDb()
  await update(ref(db, `rooms/${code}/players/${playerId}`), {
    dead: true, score: finalScore
  })
}

export function subscribeToOpponent(code, opponentId, callback) {
  const db = getDb()
  const playerRef = ref(db, `rooms/${code}/players/${opponentId}`)
  onValue(playerRef, (snap) => callback(snap.val()))
  return () => off(playerRef)
}
