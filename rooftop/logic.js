// One tick = 1/60 second. Both boxers use the same controls and move data.
export const meta = { game: "Pocket Punch", minPlayers: 1, maxPlayers: 1 };

const ROUND = 3600;
const CHARGE = 24;
const moves = {
  // Contact frame, duration, reach, step, energy, damage, stun, knockback.
  jab:      { at: 5,  end: 16, reach: 176, step: 5,  cost: 8,  damage: 5,  stun: 9,  push: 5 },
  cross:    { at: 7,  end: 21, reach: 181, step: 9,  cost: 12, damage: 8,  stun: 12, push: 12 },
  hook:     { at: 10, end: 28, reach: 164, step: 12, cost: 17, damage: 11, stun: 14, push: 17 },
  uppercut: { at: 9,  end: 26, reach: 157, step: 8,  cost: 16, damage: 10, stun: 14, push: 14 },
  heavy:    { at: 9,  end: 36, reach: 180, step: 18, cost: 28, damage: 17, stun: 18, push: 28 },
};

function boxer(id, x) {
  return {
    id, x, hp: 100, energy: 100, pose: "idle", phase: 0, extend: 0, combo: 0,
    vx: 0, stride: 0, walkBlend: 0, walkWeight: 0,
    charge: 0, low: false, push: 0, stun: 0, stunLength: 0, frame: 0,
    guard: 0, parryCooldown: 0, comboTime: 0, doubleTap: 0,
    held: false, queued: "", winding: "", windTime: 0,
  };
}

function round(player, options) {
  return {
    player, t: 0, winner: null, events: [], freeze: 0,
    level: options.level ?? 1, seed: (options.seed ?? 1) >>> 0,
    f: [boxer(options.you ?? 0, 298), boxer(options.cpu ?? 1, 502)],
    ai: { wait: 20, action: "idle", y: 0, x: 0, follow: false },
  };
}

export function setup(players) {
  return round(players[0] ?? "local", {});
}

export function validateAction(s, player, a) {
  if (s.player !== player) return { ok: false, error: "Not the active player" };
  if (a?.type === "start") {
    const index = (v, max) => v === undefined || (Number.isInteger(v) && v >= 0 && v <= max);
    if (index(a.you, 3) && index(a.cpu, 3) && index(a.level, 2) &&
        (a.seed === undefined || Number.isSafeInteger(a.seed))) return { ok: true };
  }
  if (s.winner === null && a?.type === "step" && [-1, 0, 1].includes(a.x) &&
      [-1, 0, 1].includes(a.y) && typeof a.punch === "boolean" &&
      typeof a.block === "boolean" &&
      (a.pressed === undefined || typeof a.pressed === "boolean")) return { ok: true };
  return { ok: false, error: "Invalid action" };
}

function random(s) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}

// Commit to a short plan before polling the opponent again. Higher difficulties
// have shorter pauses, make more reads and follow a jab more often.
function opponent(s) {
  const [you, cpu] = s.f;
  const ai = s.ai;
  const d = cpu.x - you.x;
  const level = s.level;
  const plan = (action, wait, x = 0, y = 0) => {
    Object.assign(ai, { action, wait, x, y });
  };
  const range = (n) => Math.floor(random(s) * n);
  if (cpu.stun) {
    ai.follow = false;
    plan("idle", [18, 10, 2][level] + range(9));
  } else if (moves[cpu.pose]) {
    if (cpu.frame === 1) {
      ai.follow = cpu.pose === "jab" && random(s) < [0.15, 0.35, 0.68][level];
      plan("idle", ai.follow ? 1 : [72, 37, 13][level] + range(21));
    }
  } else if (ai.action === "retreat" && (ai.wait <= 0 || d >= 188 || cpu.x >= 720)) {
    // Set the feet after a backstep before committing to another approach.
    plan("idle", 7 + range(6));
  } else if (ai.action === "close" && d <= 160) {
    plan("set", 4);
  } else if (ai.wait <= 0) {
    const danger = d < 195 && (you.pose === "charge" || moves[you.pose]);
    const body = you.low || you.pose === "block";
    if (ai.follow && cpu.energy >= 12 && d <= 185) {
      plan("punch", 1);
    } else if (d > 175) {
      plan("close", Math.ceil((d - 160) / 3.35) + 8, -1);
    } else if (cpu.energy < 18) {
      plan("rest", 23 + range(18), d < 155 && cpu.x < 690 ? 1 : 0);
    } else if (danger && random(s) < [0.15, 0.45, 0.72][level]) {
      const low = random(s) < 0.55 + 0.18 * level ? you.low : !you.low;
      plan("guard", 10 + range(13), 0, low ? 1 : 0);
    } else {
      const roll = random(s);
      if (ai.action !== "set" && cpu.x < 695 && roll < (d < 140 ? 0.20 : 0.10))
        plan("retreat", 9 + range(5), 1);
      else if (roll < 0.20) plan("guard", 10 + range(14), 0, range(4) === 0 ? 1 : 0);
      else if (roll < 0.25) plan("slip", 12 + range(9), 0, 1);
      else {
        const pick = random(s);
        const wind = [14, 9, 3][level] + range(6);
        if (body && random(s) < 0.25 + 0.25 * level) {
          plan("punch", wind, 0, you.low && d < 164 ? -1 : 1);
        } else if (pick < 0.15 && cpu.energy >= 28) plan("punch", CHARGE);
        else if (pick < 0.33) plan("punch", wind, 0, 1);
        else if (pick < 0.52 && d < 165) plan("punch", wind, 0, -1);
        else if (pick < 0.74) plan("punch", wind, -1);
        else plan("punch", wind);
      }
    }
    ai.follow = false;
  }
  if (ai.action === "rest" && d >= 180) ai.x = 0;
  const input = { x: ai.x, y: ai.y, punch: ai.action === "punch", block: ai.action === "guard" };
  if (--ai.wait <= 0 && input.punch) plan("release", 1);
  return input;
}

function cancelWind(b) {
  b.windTime = b.charge = 0;
  b.winding = "";
}

// Lock the direction on the press. "pressed" also covers a release and
// re-press between simulation ticks. Hold at most one follow-up through the
// current strike and hitstop. A fresh press can replace it, never stack it.
function sample(b, input, dir) {
  const press = input.pressed || (input.punch && !b.held);
  b.held = input.punch;
  if (input.block) {
    b.queued = "";
    b.doubleTap = 0;
    cancelWind(b);
  } else if (press && b.stun < 10) {
    b.queued = input.y > 0 ? "body" : input.y < 0 ? "uppercut" :
      input.x === dir ? "hook" :
      (b.doubleTap || b.winding === "jab") ? "cross" : "jab";
  }
}

function advance(b, input, dir) {
  b.x += b.push;
  b.push *= 0.7;
  if (Math.abs(b.push) < 0.05) b.push = 0;
  if (b.comboTime && !--b.comboTime) b.combo = 0;
  if (b.doubleTap) --b.doubleTap;
  if (b.parryCooldown) --b.parryCooldown;
  if (b.stun) {
    b.pose = "hit";
    b.phase = 1 - --b.stun / b.stunLength;
    return;
  }
  const current = moves[b.pose];
  if (current && b.frame < current.end) {
    // A connected jab can flow directly into the next strike.
    if (!(b.pose === "jab" && b.combo && b.frame >= 10 && b.queued)) {
      swing(b, current, dir);
      return;
    }
  }

  b.frame = b.extend = 0;
  b.reaction = "";
  b.phase = 0;
  b.low = input.y > 0;
  if (input.block) {
    b.pose = "block";
    ++b.guard;
    b.energy = Math.min(100, b.energy + 0.11);
    return;
  }
  if (b.guard) b.parryCooldown = 16;
  b.guard = 0;
  if (b.queued && !b.winding) {
    b.winding = b.queued;
    b.queued = "";
  }
  if (b.winding && b.energy >= moves.jab.cost) {
    b.low = b.winding === "body";
    // A second press means the first button-up occurred between samples.
    // Release that strike now, preserving the new one for the next opening.
    if (input.punch && !b.queued && ++b.windTime < CHARGE) {
      b.pose = "charge";
      b.phase = b.charge = b.windTime / CHARGE;
      return;
    }
    let name = b.windTime >= CHARGE ? "heavy" : b.low ? "jab" : b.winding;
    if (b.energy < moves[name].cost) name = "jab";
    cancelWind(b);
    b.pose = name;
    b.doubleTap = name === "jab" && !b.low ? 34 : 0;
    b.energy -= moves[name].cost;
    swing(b, moves[name], dir);
    return;
  }
  cancelWind(b);
  b.pose = b.low ? "duck" : input.x ? "walk" : "idle";
  b.energy = Math.min(100, b.energy + 0.48);
}

function swing(b, m, dir) {
  b.frame++;
  b.phase = b.frame / m.end;
  if (b.frame <= m.at) {
    b.x += dir * m.step / m.at;
    b.extend = (b.frame / m.at) ** 2;
  } else {
    b.extend = Math.max(0, 1 - (b.frame - m.at) / (m.end - m.at - 3)) ** 2;
  }
}

// Locomotion is independent of attack lunges and recoil. Reversals pass
// through zero velocity even when the player changes direction in one tick.
function footwork(b, input) {
  const origin = b.x;
  if (moves[b.pose] || b.pose === "hit") {
    b.vx = 0;
    return origin;
  }
  const pace = b.pose === "charge" ? 0.95 : b.pose === "block" ? 1.12 : b.low ? 1.5 : 3.35;
  const target = input.x * pace;
  const reverse = target * b.vx < 0 || (target && Math.abs(b.vx) <= 1.675 && b.walkWeight > 0.5);
  const accel = reverse ? 1.675 : target ? 1.12 : 1.05;
  b.vx += Math.max(-accel, Math.min(accel, target - b.vx));
  if (Math.abs(b.vx) < 0.001) b.vx = 0;
  b.x += b.vx;
  if (b.pose === "idle" && b.vx) b.pose = "walk";
  return origin;
}

// Measure the actual distance after collision resolution. Being pushed, lunging
// or walking into the ropes must never cycle the feet in place.
function stride(b, origin, x, facing) {
  const travel = Math.max(Math.min(b.vx, 0), Math.min(Math.max(b.vx, 0), b.x - origin));
  b.stride += facing * travel;
  if (Math.abs(travel) < 0.001) {
    b.vx = 0;
    if (b.pose === "walk") b.pose = "idle";
  }
  const stepping = x && Math.abs(travel) > 0.001;
  b.walkBlend = Math.max(0, Math.min(20, b.walkBlend + (stepping ? 5 : -4)));
  const w = b.walkBlend / 20;
  b.walkWeight = w * w * (3 - 2 * w);
}

function separate([left, right]) {
  left.x = Math.max(76, left.x);
  right.x = Math.min(724, right.x);
  if (right.x - left.x < 125) {
    left.x = Math.max(76, Math.min(599, (left.x + right.x - 125) / 2));
    right.x = left.x + 125;
  }
}

function contact(s, side) {
  const b = s.f[side], target = 1 - side, other = s.f[target];
  const m = moves[b.pose];
  if (!m || b.frame !== m.at) return null;
  const low = b.low;
  const evaded = !low && other.low && b.pose !== "uppercut";
  let type = "hit";
  if (evaded || Math.abs(b.x - other.x) > m.reach) type = "whiff";
  else if (other.guard && low === other.low && other.energy >= 4) {
    type = other.guard <= 5 && !other.parryCooldown ? "parry" : "block";
  }
  return { target, type, low, damage: type === "hit" ? m.damage :
    type === "block" && b.pose === "heavy" ? 2 : 0, move: b.pose };
}

function stun(b, frames, push) {
  b.stun = b.stunLength = frames;
  b.pose = "hit";
  b.push = push;
  b.vx = 0;
  b.frame = b.phase = b.extend = b.guard = b.combo = b.doubleTap = 0;
  b.queued = "";
  cancelWind(b);
}

function resolve(s, e) {
  const b = s.f[1 - e.target], other = s.f[e.target];
  const m = moves[e.move], dir = e.target ? 1 : -1;
  if (e.type === "whiff") {
    b.combo = 0;
    return;
  }
  other.hp = Math.max(0, other.hp - e.damage);
  if (e.type === "parry") {
    stun(b, 22, -dir * 3);
    b.reaction = "parry";
    other.energy = Math.min(100, other.energy + 8);
    s.freeze = Math.max(s.freeze, 5);
  } else if (e.type === "block") {
    b.combo = 0;
    other.energy = Math.max(0, other.energy - m.cost * 0.72);
    other.push = dir * m.push * 0.15;
    s.freeze = Math.max(s.freeze, 2);
  } else {
    stun(other, m.stun, dir * m.push * 0.3);
    other.reaction = e.low ? "body" : e.move;
    ++b.combo;
    b.comboTime = 43;
    s.freeze = Math.max(s.freeze, e.move === "heavy" ? 6 : e.move === "jab" ? 3 : 4);
  }
}

export function applyAction(state, player, a) {
  if (!validateAction(state, player, a).ok) return state;
  if (a.type === "start") return round(player, a);
  const s = { ...state, f: state.f.map(b => ({ ...b })), ai: { ...state.ai }, events: [] };
  ++s.t;
  sample(s.f[0], a, 1);
  if (s.freeze) {
    --s.freeze;
  } else {
    const cpu = opponent(s);
    sample(s.f[1], cpu, -1);
    advance(s.f[0], a, 1);
    advance(s.f[1], cpu, -1);
    const left = footwork(s.f[0], a);
    const right = footwork(s.f[1], cpu);
    separate(s.f);
    stride(s.f[0], left, a.x, 1);
    stride(s.f[1], right, cpu.x, -1);
    // Evaluate both punches first so a simultaneous knockout is possible.
    s.events = [contact(s, 0), contact(s, 1)].filter(Boolean);
    for (const event of s.events) resolve(s, event);
  }
  const [p, c] = s.f;
  if (s.t >= ROUND || !p.hp || !c.hp) {
    s.winner = p.hp === c.hp ? -1 : p.hp > c.hp ? 0 : 1;
    s.f.forEach((b, i) => {
      b.pose = !b.hp ? "ko" : i === s.winner ? "win" : "idle";
      b.phase = b.extend = b.charge = 0;
      b.vx = b.walkWeight = b.walkBlend = 0;
      b.low = false;
    });
  }
  return s;
}

export function isGameOver(s) {
  return s.winner === null ? { over: false } : { over: true, winner: s.winner };
}

export function viewFor(s) {
  return s;
}
