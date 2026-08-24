// One-off generator for the app's placeholder sound effects.
// Produces small original, synthesized WAV files (no third-party audio) into assets/sounds/.
// Run with: node scripts/generate-sounds.js
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const blockAlign = 2; // 16-bit mono
  const byteRate = SAMPLE_RATE * blockAlign;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
  console.log('wrote', filePath, `(${(buffer.length / 1024).toFixed(1)} KB)`);
}

function seconds(n) {
  return Math.round(n * SAMPLE_RATE);
}

// --- Dice roll: a handful of short noise "clacks" with random spacing, decaying overall. ---
function generateDiceRoll() {
  const totalDuration = 0.6;
  const total = seconds(totalDuration);
  const out = new Float32Array(total);

  const clackCount = 7;
  let cursor = 0.02;
  for (let c = 0; c < clackCount; c++) {
    const clackDuration = 0.03 + Math.random() * 0.02;
    const start = seconds(cursor);
    const len = seconds(clackDuration);
    const overallEnvelope = 1 - cursor / totalDuration;
    for (let i = 0; i < len && start + i < total; i++) {
      const t = i / SAMPLE_RATE;
      const decay = Math.exp(-t * 90);
      const noise = (Math.random() * 2 - 1) * decay * overallEnvelope;
      out[start + i] += noise * 0.9;
    }
    cursor += clackDuration + 0.03 + Math.random() * 0.06;
    if (cursor > totalDuration - 0.05) break;
  }

  return out;
}

// --- Coin flip: a short metallic "ting" - two decaying sine partials. ---
function generateCoinFlip() {
  const totalDuration = 0.45;
  const total = seconds(totalDuration);
  const out = new Float32Array(total);

  const partials = [
    { freq: 1400, amp: 0.5, decay: 14 },
    { freq: 2100, amp: 0.3, decay: 18 },
    { freq: 3150, amp: 0.15, decay: 22 },
  ];

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    let sample = 0;
    for (const p of partials) {
      sample += Math.sin(2 * Math.PI * p.freq * t) * p.amp * Math.exp(-t * p.decay);
    }
    out[i] = sample;
  }

  return out;
}

const outDir = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(outDir, { recursive: true });
writeWav(path.join(outDir, 'dice-roll.wav'), generateDiceRoll());
writeWav(path.join(outDir, 'coin-flip.wav'), generateCoinFlip());
