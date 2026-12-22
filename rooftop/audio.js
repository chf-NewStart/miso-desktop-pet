// Pocket Punch • All voices share one context, opened by a user gesture.
let ctx, master, noise, band, timer
let muted = false, playing = false, step = 0, next = 0
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const visible = () => !document.hidden

export function unlock() {
  try {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return
      ctx = new Audio({ latencyHint: 'interactive' })
      master = ctx.createGain()
      master.gain.value = muted || !visible() ? 0 : 0.72
      master.connect(ctx.destination)
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      ctx.onstatechange = syncMusic
      document.addEventListener('visibilitychange', syncVolume)
    }
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {})
      // Older iOS versions need a source started during the gesture.
      const silent = ctx.createBufferSource()
      silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
      silent.connect(master)
      silent.start()
    }
    syncMusic()
  } catch {
    // Audio is optional when embedded in a restricted browser.
  }
}

function syncVolume() {
  if (!master) return
  master.gain.setTargetAtTime(muted || !visible() ? 0 : 0.72, ctx.currentTime, 0.006)
  syncMusic()
}

export function mute(value) {
  muted = !!value
  syncVolume()
}

export function music(value) {
  playing = !!value
  if (!playing) step = 0
  syncMusic()
}

function syncMusic() {
  if (!master) return
  if (playing && !muted && visible() && ctx.state === 'running') {
    if (band) return
    band = ctx.createGain()
    band.gain.value = 0.26
    band.connect(master)
    next = ctx.currentTime + 0.015
    schedule()
    timer = setInterval(schedule, 40)
  } else if (band) {
    clearInterval(timer)
    // Fade the previous bus independently, including any queued beats.
    const old = band
    band = null
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
    setTimeout(() => old.disconnect(), 95)
  }
}

function play(source, output, at, duration, volume, attack, bus) {
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(volume, at + attack)
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  output.connect(env)
  env.connect(bus)
  source.start(at)
  source.stop(at + duration + 0.005)
}

function tone(at, wave, from, to, duration, volume, bus = master) {
  const osc = ctx.createOscillator()
  osc.type = wave
  osc.frequency.setValueAtTime(from, at)
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + duration * 0.8)
  play(osc, osc, at, duration, volume, 0.003, bus)
}

function air(at, from, to, duration, volume, attack = 0.002, bus = master) {
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.playbackRate.value = 0.91 + Math.random() * 0.18
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(from, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + duration)
  source.connect(filter)
  play(source, filter, at, duration, volume, attack, bus)
}

function flourish(at, notes, spacing, length, level) {
  notes.forEach((note, i) => {
    const start = at + spacing * i, pitch = hz(note)
    const sustain = i === notes.length - 1 ? length * 2.3 : length
    tone(start, 'square', pitch, pitch, sustain, level)
    tone(start + 0.012, 'triangle', pitch / 2, pitch / 2, sustain, level * 1.3)
  })
}

// The glove's path stays audible on a miss, without the impact transient.
function swing(t, move) {
  switch (move) {
    case 'jab':
      air(t, 4500, 1300, 0.11, 0.32, 0.019)
      break
    case 'cross':
      air(t, 3200, 450, 0.185, 0.35, 0.035)
      air(t + 0.018, 1130, 340, 0.18, 0.25, 0.038)
      break
    case 'uppercut':
      air(t, 460, 5100, 0.22, 0.39, 0.11)
      air(t + 0.065, 1280, 6000, 0.15, 0.21, 0.066)
      break
    case 'hook':
      air(t, 860, 2050, 0.155, 0.38, 0.06)
      air(t + 0.065, 1520, 270, 0.23, 0.39, 0.05)
      break
    case 'body':
      air(t, 970, 300, 0.16, 0.48, 0.038)
      break
    case 'heavy':
      air(t, 2850, 245, 0.31, 0.45, 0.09)
      break
    default:
      air(t, 2200, 355, 0.205, 0.31, 0.052)
  }
}

function impact(t, move) {
  const shift = 0.94 + Math.random() * 0.12
  switch (move) {
    case 'jab':
      tone(t, 'triangle', 410 * shift, 115, 0.089, 0.36)
      air(t, 4900 * shift, 1580, 0.063, 0.56)
      air(t + 0.008, 1940, 560, 0.081, 0.32)
      break
    case 'cross':
      tone(t, 'triangle', 278 * shift, 61, 0.18, 0.46)
      air(t, 3350 * shift, 760, 0.108, 0.51)
      tone(t + 0.015, 'sine', 149 * shift, 50, 0.24, 0.33)
      air(t + 0.023, 1710, 365, 0.14, 0.37)
      break
    case 'uppercut':
      tone(t, 'triangle', 210 * shift, 57, 0.17, 0.46)
      air(t, 2750, 655, 0.09, 0.52)
      air(t + 0.009, 650, 5600, 0.197, 0.34, 0.084)
      tone(t + 0.022, 'triangle', 234 * shift, 1030, 0.197, 0.24)
      tone(t + 0.083, 'triangle', 496 * shift, 1190, 0.141, 0.12)
      break
    case 'hook':
      tone(t, 'triangle', 192 * shift, 58, 0.205, 0.49)
      air(t, 1770 * shift, 840, 0.115, 0.5)
      air(t + 0.008, 1670, 250, 0.265, 0.46, 0.059)
      break
    case 'body':
      tone(t, 'sine', 155 * shift, 65, 0.25, 0.5)
      tone(t + 0.007, 'triangle', 315 * shift, 98, 0.116, 0.23)
      air(t, 740, 260, 0.138, 0.55)
      break
    default: {
      const heavy = move === 'heavy'
      tone(t, 'triangle', 255 * shift, heavy ? 38 : 68, heavy ? 0.23 : 0.134, 0.46)
      air(t, 3550 * shift, 910, 0.073, 0.54)
      air(t + 0.009, 1070, 190, heavy ? 0.28 : 0.16, 0.43)
      if (heavy) {
        tone(t + 0.024, 'sine', 105, 40, 0.36, 0.36)
        air(t + 0.047, 2000, 510, 0.15, 0.24)
      }
    }
  }
}

export function sound(type, move) {
  if (!master || muted || !visible() || ctx.state === 'closed') return
  const t = ctx.currentTime
  switch (type) {
    case 'press':
      tone(t, 'square', 610, 930, 0.074, 0.105)
      break
    case 'start':
      flourish(t, [64, 67, 71, 76], 0.062, 0.15, 0.14)
      break
    case 'on':
    case 'off':
      flourish(t, type === 'on' ? [72, 79] : [76, 67], 0.065, 0.092, 0.11)
      break
    case 'bell':
      // Detuned, inharmonic partials give the strike a metallic ring.
      air(t, 4200, 1700, 0.054, 0.24)
      for (const [f, level, tail] of [[815, 0.19, 1.65], [821, 0.092, 1.36],
        [1798, 0.11, 0.94], [3027, 0.062, 0.59], [4225, 0.038, 0.32]]) {
        tone(t, 'sine', f + 11, f, tail, level)
      }
      break
    case 'hit':
    case 'heavy':
      impact(t, type === 'heavy' ? 'heavy' : move)
      break
    case 'whiff':
      swing(t, move)
      break
    case 'parry':
      air(t, 3800, 1640, 0.092, 0.31)
      tone(t, 'triangle', 1120, 1440, 0.21, 0.22)
      tone(t + 0.036, 'sine', 2180, 2240, 0.41, 0.13)
      break
    case 'block':
      tone(t, 'triangle', 166, 81, 0.105, 0.32)
      air(t, 825, 420, 0.125, 0.43)
      break
    case 'win':
      flourish(t, [64, 68, 71, 76, 71, 76, 80, 83], 0.098, 0.22, 0.14)
      tone(t + 0.686, 'triangle', hz(64), hz(64), 0.76, 0.22)
      break
    case 'lose':
      flourish(t, [67, 64, 60, 59, 52], 0.168, 0.26, 0.113)
      tone(t + 0.672, 'triangle', hz(52), hz(40), 0.73, 0.22)
      break
  }
}

// Sixteen bars at 132 BPM. The bass anticipates the backbeat, while
// the second eight bars answer the melody with higher syncopated phrases.
const tick = 60 / 132 / 4
const roots = [40, 36, 43, 38, 40, 36, 33, 35]
const bass = [0, null, 12, 0, null, null, 7, null, 0, null, 12, null, null, 7, 12, null]
const melodies = [
  [76, 71, 74, 76, 79, 76], [72, 67, 71, 72, 76, 79],
  [74, 71, 67, 71, 74, 78], [69, 74, 78, 76, 74, 69],
  [76, 79, 83, 81, 79, 76], [79, 76, 72, 71, 72, 76],
  [69, 72, 76, 79, 76, 72], [71, 75, 78, 81, 78, 75]
]
const phrases = [[0, 3, 6, 8, 11, 14], [0, 4, 6, 9, 12, 15], [2, 4, 7, 10, 12, 14]]

function beat(index, t) {
  const bar = Math.floor(index / 16), pos = index % 16, chord = bar % 8
  const fill = chord === 7 && pos >= 12
  if (pos === 0 || pos === 6 || pos === 8 || (bar % 2 && pos === 11)) {
    tone(t, 'sine', 142, 44, 0.192, 0.42, band)
  }
  if (pos === 4 || pos === 12 || (fill && (pos % 2 === 0 || bar === 15))) {
    air(t, 2400, 940, 0.148, 0.32, 0.002, band)
    tone(t, 'triangle', 245, 123, 0.107, 0.16, band)
  }
  if (pos % 2 === 0) {
    air(t, 8500, 5800, pos === 10 ? 0.12 : 0.058, pos % 4 ? 0.098 : 0.055, 0.002, band)
  }
  if (bass[pos] !== null) {
    const pitch = hz(roots[chord] + bass[pos])
    tone(t, 'triangle', pitch, pitch, tick * 2.8, 0.34, band)
    tone(t, 'square', pitch * 2, pitch * 2, tick * 1.6, 0.052, band)
  }
  const i = phrases[bar < 8 ? bar % 2 : 2].indexOf(pos)
  if (i < 0 || (bar % 4 === 3 && i === 4)) return
  const phrase = melodies[chord]
  const note = bar < 8 ? phrase[i] : phrase[[2, 4, 3, 5, 1, 0][i]]
  const pitch = hz(note)
  tone(t, 'square', pitch, pitch, tick * (i % 3 ? 1.9 : 3.5), 0.088, band)
  tone(t + tick * 1.5, 'triangle', pitch, pitch, tick * 3.6, 0.069, band)
}

function schedule() {
  const now = ctx.currentTime
  if (next < now) next = now + 0.005
  while (next < now + 0.14) {
    beat(step, next)
    step = (step + 1) % 256
    next += tick
  }
}
