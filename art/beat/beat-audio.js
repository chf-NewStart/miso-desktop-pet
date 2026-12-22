// "Meadow Hop" — an original 16-bar tune in D major. All timestamps are
// AudioContext seconds. The caller owns the clock and the transport.
function createMusic(ctx) {
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const playing = new Set();
  let stopped = false, muted = false;
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const wave = harmonics => ctx.createPeriodicWave(
    new Float32Array(harmonics.length), Float32Array.from(harmonics));
  const reed = wave([0, 1, .23, .27, .055, .09, 0, .035]);
  const pluck = wave([0, 1, .36, .12, .09]);
  const bass = wave([0, 1, .40, .15, .08, .04]);

  // A short deterministic noise sample shared by every snare and shaker.
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .16), ctx.sampleRate);
  const samples = noise.getChannelData(0);
  let seed = 73, last = 0;
  for (let i = 0; i < samples.length; ++i) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1;
    samples[i] = (n - last) * .5;
    last = n;
  }

  function voice(source, at, level, attack, length, sustain = .65) {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + attack);
    env.gain.exponentialRampToValueAtTime(level * sustain, at + length * .44);
    env.gain.exponentialRampToValueAtTime(.0001, at + length);
    source.connect(env);
    env.connect(out);
    playing.add(source);
    source.onended = () => {
      playing.delete(source);
      source.disconnect();
      env.disconnect();
      if (stopped && !playing.size) out.disconnect();
    };
    source.start(at);
    source.stop(at + length + .002);
  }

  function tone(shape, at, freq, level, length, end = 0, attack = .004, sustain = .65) {
    const osc = ctx.createOscillator();
    if (typeof shape === 'string') osc.type = shape;
    else osc.setPeriodicWave(shape);
    osc.frequency.setValueAtTime(freq, at);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, at + length * .48);
    voice(osc, at, level, attack, length, sustain);
  }
  function shh(at, level, length) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    voice(source, at, level, .001, length, .17);
  }
  // The same short, centered woodblock marks all 64 quarter notes.
  // Keep it above the bass and below the melody so it survives small speakers.
  function pulse(at, down, count) {
    tone('sine', at, 152, down ? .29 : .245, .19, 52, .002, .5);
    tone('sine', at, count ? (down ? 775 : 600) : 465,
         count ? .215 : .15, .082, count ? 520 : 359, .001, .21);
    tone('triangle', at, 1320, .057, .037, 980, .001, .22);
    shh(at, .12, .026);
  }

  // Bass root, fifth and three upper chord tones. The secondary dominant
  // in the second pass turns the returning hook toward B minor.
  const chords = [
    [38,45,62,66,69], [37,45,61,64,69], [35,42,59,62,66], [43,50,59,62,67],
    [40,47,59,64,67], [42,49,61,66,69], [43,50,59,62,66], [45,52,61,64,67],
    [38,45,62,66,71], [42,49,58,64,66], [35,42,59,62,66], [43,50,59,62,67],
    [40,47,59,62,67], [42,49,61,66,69], [43,50,59,62,67], [45,52,61,64,67]
  ];
  // Eight swung eighth-note slots per bar. Zero leaves space for the player.
  const hook = [
    [78,0,81,83,0,81,78,0], [76,0,0,73,76,0,0,0],
    [74,0,78,0,83,0,81,78], [79,0,0,0,0,74,76,0],
    [79,0,76,0,71,0,74,76], [78,0,0,73,69,0,0,0],
    [71,74,0,78,79,0,83,0], [81,0,0,0,76,0,0,0],
    [78,0,81,83,0,81,86,0], [85,0,0,82,78,0,76,0],
    [74,0,78,81,83,0,85,0], [86,0,0,83,79,0,0,0],
    [76,79,0,83,86,0,83,0], [81,0,78,0,76,0,73,0],
    [74,0,79,81,83,0,86,0], [85,0,81,0,76,0,73,0]
  ];

  // Beat zero is still the first hit. Pick out the tune quietly under
  // 4–3–2–1, then let the full band play the turnaround as tiles enter.
  function intro(beat, when, q) {
    if (stopped || muted || beat < -8 || beat >= 0) return;
    if (beat >= -4) {
      schedule(64 + beat, when, q);
      return;
    }
    const at = Math.max(when, ctx.currentTime), slot = beat + 8;
    const level = .019 + slot * .004;
    tone(pluck, at, hz([62, 66, 69, 74][slot]), level, q * .99, 0, .018, .66);
    tone(reed, at + .55 * q, hz([78, 81, 78, 81][slot]), level * .68, q * .44, 0, .012);
    if (slot % 2 === 0) tone(bass, at, hz(38), level, q * 1.96, 0, .035);
  }

  function schedule(beat, when, beatSeconds) {
    if (stopped || !Number.isInteger(beat) || beat < -4 || beat > 64 ||
        !Number.isFinite(when) || !(beatSeconds > 0)) return;
    const at = Math.max(when, ctx.currentTime);
    const q = beatSeconds, slot = beat & 3, bar = beat >> 2;
    pulse(at, slot === 0, beat < 0);
    if (beat < 0) return;
    if (beat === 64) {
      tone(bass, at, hz(38), .16, .62);
      [62,66,69,74,86].forEach((note,i) => tone(pluck, at+i*.012, hz(note), .055, .68));
      shh(at, .1, .155);
      return;
    }
    const chord = chords[bar], phrase = hook[bar];
    const bridge = bar >= 4 && bar < 8;
    const pickup = at + q * .55;
    if (slot & 1) {
      shh(at + .004, .155, .115);
      tone('sine', at, 214, .078, .107, 156, .001, .22);
    }
    if (beat !== 63) shh(pickup, bridge ? .034 : .063, .055);
    const low = slot === 2 ? chord[1] : chord[0] + (slot === 3 ? 12 : 0);
    tone(bass, at+.008, hz(low), .154, q * (slot & 1 ? .6 : .93), 0, .008, .78);
    if (bar >= 8 && slot === 1) tone(bass, pickup, hz(chord[0]+12), .085, q*.37);
    if (beat !== 63 && (!bridge || slot % 2 === 0)) {
      for (let i = 2; i < chord.length; ++i)
        tone(pluck, pickup+(i-2)*.006, hz(chord[i]), slot%2 ? .039 : .031, q*.47, 0, .006, .37);
    }
    for (let i = 0; i < 2; ++i) {
      const index = slot*2+i, note = phrase[index];
      if (!note) continue;
      const start = (i ? pickup : at) + .019;
      const length = q * (i ? .43 : phrase[index+1] ? .53 : .97);
      tone(reed, start, hz(note), bridge ? .073 : .087, length, 0, .009, .72);
      if (bar >= 8 && !i && slot % 2 === 0)
        tone('sine', start+.008, hz(note-12), .032, length*.94);
    }
  }

  // Power-on motif in the same key as Meadow Hop. Each note cues a piece
  // of the pixel logo. Leave a little silence before the roster appears.
  function boot() {
    if (stopped || muted) return;
    const at = ctx.currentTime + .025;
    for (const [delay, note, length] of [[0,74,.105],[.11,78,.105],[.22,81,.13],[.39,86,.30]]) {
      tone('square', at+delay, hz(note), .047, length, 0, .003, .48);
      tone('triangle', at+delay, hz(note-12), .071, length+.032, 0, .005, .56);
    }
    tone('square', at+.61, hz(81), .013, .15);
  }

  // Answer the startup phrase an octave lower, with a longer final note.
  function shutdown() {
    if (stopped || muted) return;
    const at = ctx.currentTime + .025;
    for (const [delay, note, length] of [[0,81,.14],[.16,78,.14],[.32,74,.18],[.55,62,.43]]) {
      tone('square', at+delay, hz(note), .036, length, 0, .004, .48);
      tone('triangle', at+delay, hz(note-12), .082, length+.025, 0, .007, .56);
    }
  }

  function hit(quality) {
    if (stopped || muted) return;
    const at = ctx.currentTime + .002;
    if (quality === 'perfect' || quality === 'good') {
      tone('sine', at, hz(quality === 'perfect' ? 93 : 86), .055, .096, 0, .003, .39);
      if (quality === 'perfect') tone('sine', at+.032, hz(98), .028, .105);
    } else if (quality === 'miss') {
      tone('triangle', at, 228, .043, .108, 147);
    } else if (quality === 'boost') {
      [81,86,90,93].forEach((n,i) => tone(pluck, at+i*.041, hz(n), .048, .145));
    } else {
      const notes = quality === 'win' ? [74,78,81,86,90,93,98] :
                    quality === 'loss' ? [81,78,76,74] : quality === 'tie' ? [78,81,78,86] : null;
      if (!notes) return;
      const gap = quality === 'win' ? .096 : .145;
      const end = at + gap*(notes.length-1);
      notes.forEach((n,i) => tone(reed, at+i*gap, hz(n), .092, i===notes.length-1 ? .55 : gap*1.5));
      [50,57,62,66].forEach((n,i) => tone(pluck, end+i*.009, hz(n), .058, .86));
      if (quality === 'win') shh(end,.083,.12);
    }
  }

  // Synthesize once per context. A tap only starts a short native sample,
  // independent of the sequencer's lookahead and the timing grade.
  function drum(low) {
    const rate = ctx.sampleRate, length = low ? .18 : .098;
    const buffer = ctx.createBuffer(1, Math.ceil(length * rate), rate);
    const data = buffer.getChannelData(0), tau = 2 * Math.PI;
    let peak = 0;
    for (let i = 0; i < data.length; ++i) {
      const t = i / rate;
      let sample;
      if (low) {
        // A taut skin dropping to D2, with a second harmonic for phone speakers.
        const phase = tau * (73.42*t + 1.78*(1-Math.exp(-69*t)));
        sample = (Math.sin(phase) + .27*Math.sin(2*phase)) * Math.exp(-17*t)
               + (.23*Math.sin(tau*806*t) + .19*(samples[i] || 0)) * Math.exp(-236*t);
      } else {
        // Two inharmonic wood resonances and a short, bright stick impact.
        sample = Math.sin(tau*1094*t) * Math.exp(-44*t)
               + .67*Math.sin(tau*1763*t) * Math.exp(-78*t)
               + (.49*Math.sin(tau*3287*t) + .89*samples[i]) * Math.exp(-210*t);
      }
      data[i] = sample * Math.min(1, t / (low ? .0016 : .0006), (length-t)/.008);
      peak = Math.max(peak, Math.abs(data[i]));
    }
    const level = (low ? .21 : .16) / peak;
    for (let i = 0; i < data.length; ++i) data[i] *= level;
    return {buffer, active:null, at:-Infinity};
  }
  const beatDrum = drum(true), snapDrum = drum(false);
  function pad(name) {
    if (stopped || muted || (name !== 'beat' && name !== 'snap')) return;
    const drum = name === 'beat' ? beatDrum : snapDrum;
    // Coalesce duplicate input events within five milliseconds. This
    // never delays the first strike or suppresses a simultaneous other pad.
    const now = ctx.currentTime;
    if (now - drum.at < .005) return;
    drum.at = now;
    if (drum.active) drum.active.gain.setTargetAtTime(0, now, .0015);
    const source = ctx.createBufferSource(), env = ctx.createGain();
    source.buffer = drum.buffer;
    source.connect(env);
    env.connect(out);
    drum.active = env;
    playing.add(source);
    source.onended = () => {
      if (drum.active === env) drum.active = null;
      playing.delete(source);
      source.disconnect();
      env.disconnect();
      if (stopped && !playing.size) out.disconnect();
    };
    source.start();
  }

  function playSection(buffer, when, offset, duration, {output = out, crossIn, crossOut} = {}) {
    if (stopped || offset >= buffer.duration) return;
    const source = ctx.createBufferSource(), env = ctx.createGain();
    source.buffer = buffer;
    source.connect(env);
    env.connect(output);
    env.gain.setValueAtTime(0, when);
    // Approximate equal power at the midpoint when joining different bars.
    if (crossIn) env.gain.linearRampToValueAtTime(.65 * Math.SQRT1_2, when + crossIn / 2);
    env.gain.linearRampToValueAtTime(.65, when + (crossIn || .007));
    if (duration) {
      env.gain.setValueAtTime(.65, when + duration - (crossOut || .055));
      if (crossOut) env.gain.linearRampToValueAtTime(.65 * Math.SQRT1_2, when + duration - crossOut / 2);
      env.gain.linearRampToValueAtTime(0, when + duration);
    }
    playing.add(source);
    source.onended = () => {
      playing.delete(source);
      source.disconnect();
      env.disconnect();
      if (stopped && !playing.size) out.disconnect();
    };
    source.start(when, offset, duration ?? buffer.duration - offset);
  }

  function playRace(buffer, when, offset, goAt, q) {
    if (stopped || muted || offset >= buffer.duration) return;
    // Change only the song level. The countdown, pads and volume knob
    // have independent gains. Unmuting rejoins the envelope in progress.
    const song = ctx.createGain();
    song.connect(out);
    // One quiet level and one short lift at GO. Avoid swelling through
    // a transition or resetting the gain when playback is already live.
    const quiet = .24, rise = .04;
    const progress = Math.min(1, Math.max(0, 1 + (when - goAt) / rise));
    song.gain.setValueAtTime(quiet + (1 - quiet) * progress, when);
    if (when < goAt - rise) song.gain.setValueAtTime(quiet, goAt - rise);
    if (when < goAt) song.gain.linearRampToValueAtTime(1, goAt);

    // When the recording covers the countdown, use one uninterrupted
    // source. Never skip the opening because beat detection began later.
    const gap = Math.max(0, -offset);
    if (gap <= .01) {
      playSection(buffer, when + gap, Math.max(0, offset), undefined, {output:song});
      return;
    }
    const bar = 4 * q, pickup = offset + Math.ceil(gap / bar) * bar;
    // For short clips and early saved selections, blend the pickup into
    // the downbeat, or file time zero if the recording starts even later.
    const join = Math.max(gap, goAt - when - rise);
    playSection(buffer, when, pickup, join + rise, {output:song, crossOut:rise});
    playSection(buffer, when + join, Math.max(0, offset + join), undefined, {output:song, crossIn:rise});
  }
  function fade(value) {
    const now = ctx.currentTime;
    const gain = out.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(value, now+.009);
  }
  function mute(value) {
    if (stopped) return;
    muted = !!value;
    if (!playing.size) out.gain.value = muted ? 0 : 1;
    else fade(muted ? 0 : 1);
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    fade(0);
    const end = ctx.currentTime + .012;
    for (const source of playing) source.stop(end);
    if (!playing.size) out.disconnect();
  }
  return {schedule, intro, hit, pad, mute, stop, boot, shutdown, playSection, playRace};
}
