import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// ── Prediction ────────────────────────────────────────────────────────────────
// Send 784 pixel values, get prediction + confidences back
export const predictDigit = (pixels) =>
  axios.post(`${BASE}/predict`, { pixels }).then(r => r.data)

// ── Admin auth — Step 1 of 2 ──────────────────────────────────────────────────
/**
 * Hash the 9-digit PIN with SHA-256 in the browser using the Web Crypto API.
 * The raw PIN is NEVER sent over the network — only its SHA-256 digest.
 */
async function hashPin(pin) {
  const data = new TextEncoder().encode(pin)
  const buf  = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Submit hashed PIN to the server → receive a one-time stream token.
 *
 * Security flow (shown in the admin modal):
 *   1. Browser computes SHA-256(PIN)         ← happens here, in-browser
 *   2. Only the hash travels over HTTPS      ← raw PIN stays on device
 *   3. Server runs hmac.compare_digest()     ← constant-time, no timing leaks
 *   4. Server issues UUID token (10 min TTL, single-use)
 */
export async function verifyAdminKey(pin) {
  const keyHash = await hashPin(pin)
  const res = await axios.post(`${BASE}/train/auth`, { key_hash: keyHash })
  return res.data  // { token, expires_in }
}

// ── Training stream — Step 2 of 2 ────────────────────────────────────────────
/**
 * Open SSE stream authenticated with the one-time token.
 * Token is passed as query param (EventSource doesn't support headers).
 */
export const startTrainingStream = (token, onProgress, onDone, onError) => {
  const es = new EventSource(`${BASE}/train/stream?token=${token}`)
  es.onmessage = (e) => {
    const data = JSON.parse(e.data)
    if (data.done) {
      onProgress(data)   // show final test-set accuracy as last chart point
      es.close()
      if (onDone) onDone()
    } else {
      onProgress(data)
    }
  }
  es.onerror = () => {
    es.close()
    if (onError) onError()
  }
  return es
}

// ── Model status ──────────────────────────────────────────────────────────────
export const checkModelStatus = () =>
  axios.get(`${BASE}/model/status`).then(r => r.data)
