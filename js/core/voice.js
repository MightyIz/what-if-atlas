/* The What If Atlas: reading aloud.
 * TAG: CORE-VOICE
 * Uses Claude's voice where the game is opened in Claude, and the device's own voice elsewhere. */
import { forVoice } from '../data/words.js';

let claudeVoice = null, on = false;
const ready = window.claude?.use ? window.claude.use('tts').then(t => { claudeVoice = t; }).catch(() => {}) : Promise.resolve();

let changed = () => {};
export const onChange = fn => { changed = fn; };
export const setReading = v => { on = v; if (!v) hush(); changed(); };
export const isReading = () => on;

export async function speak(text) {
  hush();
  text = forVoice(text.replaceAll('*', ''));                 // stars only mark what is bold
  await Promise.race([ready, new Promise(r => setTimeout(r, 1500))]);
  if (claudeVoice) {
    try { await claudeVoice.speak(text.slice(0, 1900), { language: 'en', rate: .95 }); return true; }
    catch (e) { if (e?.code !== 'not_granted') return true; }
  }
  if (!window.speechSynthesis) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = .92;
  speechSynthesis.speak(u);
  return true;
}
export function hush() {
  try { claudeVoice?.stop(); } catch { /* nothing was playing */ }
  try { window.speechSynthesis?.cancel(); } catch { /* nothing was playing */ }
}
