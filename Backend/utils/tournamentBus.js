// src/utils/tournamentBus.js
let bc = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  bc = new BroadcastChannel('tournaments');
}

const STORAGE_KEY = '__tournaments_event__';

export function emitTournamentJoined(id) {
  const evt = { type: 'joined', id, ts: Date.now() };
  if (bc) bc.postMessage(evt);
  // Fallback for browsers without BroadcastChannel (and same-tab)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evt));
  // Clean up to avoid clutter — still triggers the storage event
  localStorage.removeItem(STORAGE_KEY);
}

export function listenTournamentEvents(handler) {
  const off = [];

  if (bc) {
    const onMsg = (e) => handler(e.data);
    bc.addEventListener('message', onMsg);
    off.push(() => bc.removeEventListener('message', onMsg));
  }

  const onStorage = (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    try { handler(JSON.parse(e.newValue)); } catch { /* noop */ }
  };
  window.addEventListener('storage', onStorage);
  off.push(() => window.removeEventListener('storage', onStorage));

  // return unsubscribe
  return () => off.forEach(fn => fn());
}
