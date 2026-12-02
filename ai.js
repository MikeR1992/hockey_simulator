// ============================================================================
// ai.js — Rule-Based Utility AI for 3v3 + Goalie Hockey Simulation
// ============================================================================
// Tuned for authentic 3-on-3 spacing (wide offensive umbrella + man-on-man
// defensive leverage + teammate separation) and realistic puck possession.

export const RINK = {
  W: 200,
  H: 100,
  CORNER_R: 26,
  GOAL_LEFT_X: 14,
  GOAL_RIGHT_X: 186,
  GOAL_Y_MIN: 43.2,
  GOAL_Y_MAX: 56.8,
  SKATER_R: 3.35,
  GOALIE_R: 3.55,
  PUCK_R: 0.56
};

export const FACEOFF_DOTS = {
  center:  { x: 100, y: 50, name: 'Center Ice' },
  blueTop: { x: 38,  y: 28, name: 'Blue Zone (Left Circle)' },
  blueBot: { x: 38,  y: 72, name: 'Blue Zone (Right Circle)' },
  redTop:  { x: 162, y: 28, name: 'Red Zone (Right Circle)' },
  redBot:  { x: 162, y: 72, name: 'Red Zone (Left Circle)' }
};

export const DEFAULT_TEAMS = {
  blue: {
    name: 'BLUE',
    players: [
      {
        name: 'Aragorn', role: 'C', isCaptain: true, num: 9, title: 'Center / Captain (6\'4" Ranger)',
        build: { heightFt: 6.35, widthScale: 0.89, reachScale: 1.03, mass: 1.02, radius: 3.30 },
        ratings: { skating: 85, shooting: 84, passing: 89, defense: 84, iq: 90 }
      },
      {
        name: 'Legolas', role: 'F', isCaptain: false, num: 17, title: 'Forward (6\'0" Slender Elf)',
        build: { heightFt: 6.0, widthScale: 0.79, reachScale: 0.96, mass: 0.84, radius: 3.05 },
        ratings: { skating: 90, shooting: 92, passing: 84, defense: 72, iq: 85 }
      },
      {
        name: 'Frodo', role: 'D', isCaptain: false, num: 4, title: 'Defender (3\'0" Hobbit)',
        build: { heightFt: 3.0, widthScale: 0.62, reachScale: 0.60, mass: 0.58, radius: 2.35 },
        ratings: { skating: 82, shooting: 74, passing: 85, defense: 88, iq: 89 }
      },
      {
        name: 'Merry', role: 'G', isCaptain: false, num: 30, title: 'Goalie (3\'0" Hobbit)',
        build: { heightFt: 3.0, widthScale: 0.66, reachScale: 0.62, mass: 0.60, radius: 3.55 },
        ratings: { reflexes: 83, positioning: 84, reboundCtrl: 81 }
      }
    ]
  },
  red: {
    name: 'RED',
    players: [
      {
        name: 'Boromir', role: 'C', isCaptain: true, num: 19, title: 'Center / Captain (6\'0" Gondorian)',
        build: { heightFt: 6.0, widthScale: 1.08, reachScale: 1.00, mass: 1.12, radius: 3.45 },
        ratings: { skating: 84, shooting: 88, passing: 84, defense: 83, iq: 85 }
      },
      {
        name: 'Gimli', role: 'F', isCaptain: false, num: 88, title: 'Forward (4\'0" Heavy Dwarf)',
        build: { heightFt: 4.0, widthScale: 1.40, reachScale: 0.84, mass: 1.34, radius: 3.55 },
        ratings: { skating: 80, shooting: 90, passing: 81, defense: 88, iq: 83 }
      },
      {
        name: 'Pippin', role: 'D', isCaptain: false, num: 7, title: 'Defender (3\'0" Hobbit)',
        build: { heightFt: 3.0, widthScale: 0.62, reachScale: 0.60, mass: 0.58, radius: 2.35 },
        ratings: { skating: 86, shooting: 76, passing: 84, defense: 85, iq: 82 }
      },
      {
        name: 'Samwise', role: 'G', isCaptain: false, num: 35, title: 'Goalie (3\'1" Hobbit)',
        build: { heightFt: 3.1, widthScale: 0.74, reachScale: 0.64, mass: 0.68, radius: 3.55 },
        ratings: { reflexes: 84, positioning: 83, reboundCtrl: 87 }
      }
    ]
  }
};

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function getOpponentGoalX(team) {
  return team === 'blue' ? RINK.GOAL_RIGHT_X : RINK.GOAL_LEFT_X;
}

export function getOwnGoalX(team) {
  return team === 'blue' ? RINK.GOAL_LEFT_X : RINK.GOAL_RIGHT_X;
}

/**
 * Evaluates raw scoring danger (0–100) of an ice coordinate (x, y) based on
 * BOTH distance and shooting angle to the net. Locations way off to the side
 * of the net (sharp angles / corners) score very low!
 */
export function evaluateLocationScoringQuality(x, y, team) {
  const goalX = getOpponentGoalX(team);
  const attackDir = team === 'blue' ? 1 : -1;
  const forwardDist = (goalX - x) * attackDir;
  if (forwardDist < 3.5 || forwardDist > 75) return 0;

  const dy = Math.abs(50 - y);
  const dist = Math.hypot(forwardDist, dy);
  if (dist > 74) return 0;

  const angleCos = forwardDist / Math.max(dist, 1);
  // Steeply penalize wide side-of-net / corner board angles (angleCos < 0.65)
  const angleFactor = Math.pow(angleCos, 2.35);
  const distFactor = clamp(1 - (dist - 11) / 48, 0, 1);
  const slotBonus = (dist < 32 && dy < 14 && angleCos > 0.78) ? 22 : 0;

  return clamp(Math.round((distFactor * 64 + 20) * angleFactor + slotBonus), 0, 100);
}

export function evaluateShotUtility(carrier, players) {
  const goalX = getOpponentGoalX(carrier.team);
  const attackDir = carrier.team === 'blue' ? 1 : -1;
  const dx = goalX - carrier.x;
  const dy = 50 - carrier.y;
  const dist = Math.hypot(dx, dy);

  const inFrontOfNet = carrier.team === 'blue'
    ? carrier.x < goalX - 3.2
    : carrier.x > goalX + 3.2;
  if (!inFrontOfNet || dist > 74) return 0;

  const angleCos = Math.abs(dx) / Math.max(dist, 1);
  // Refuse terrible sharp-angle shots from way off to the side of the net!
  if (angleCos < 0.48 || (Math.abs(dy) > 25 && dist < 28)) return 8;

  const angleFactor = Math.pow(angleCos, 2.15);
  const distScore = clamp(1 - (dist - 11) / 44, 0, 1) * 58 * (0.35 + 0.65 * angleFactor);
  const angleScore = angleFactor * 28;

  const defenders = players.filter(p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0));
  let blockPenalty = 0;
  let nearestDef = 999;
  let defendersGoalSide = 0;
  for (const d of defenders) {
    const perp = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, goalX, 50);
    if (perp < 4.8) blockPenalty += (4.8 - perp) * 8.8;
    nearestDef = Math.min(nearestDef, Math.hypot(d.x - carrier.x, d.y - carrier.y));

    const isGoalSideX = attackDir === 1
      ? (d.x > carrier.x - 1.5 && d.x < goalX + 2)
      : (d.x < carrier.x + 1.5 && d.x > goalX - 2);
    if (isGoalSideX && Math.abs(d.y - 50) < 28) {
      defendersGoalSide++;
    }
  }

  // Breakaways & High-Danger Central Slot chances strongly favor shooting!
  const isBreakaway = defendersGoalSide === 0 && dist < 44 && angleCos > 0.68;
  const inHighDangerSlot = dist < 31 && Math.abs(dy) < 15.5 && angleCos > 0.75;
  const breakawayBonus = isBreakaway ? 26 : 0;
  const highDangerBonus = inHighDangerSlot ? 20 : (dist < 22 && angleCos > 0.72 ? 14 : 0);

  const sniperBonus = (carrier.ratings.shooting - 72) * 0.36;
  // Scale one-timer bonus by angleFactor so passes out to the side boards NEVER trigger bad-angle shots!
  const oneTimerBonus = carrier.justReceivedTimer > 0 && dist < 48 && angleCos > 0.68
    ? Math.round(22 * angleFactor)
    : 0;
  const slapLaneBonus = dist >= 27 && dist <= 58 && angleCos > 0.72 && nearestDef > 12.5 && blockPenalty < 4 ? 9 : 0;

  return clamp(
    Math.round(distScore + angleScore + breakawayBonus + highDangerBonus + sniperBonus + oneTimerBonus + slapLaneBonus - blockPenalty),
    0,
    99
  );
}

/**
 * Situational Pass Evaluation ("Only pass if it improves our situation!"):
 *  - D-Zone & Neutral Zone: strongly prefers passing further down-ice, ONLY
 *    passing laterally/back if covered with an open outlet OR if a faster
 *    teammate is flying past with speed.
 *  - Offensive Zone: compares scoring location quality & coverage — refuses to
 *    pass from a good close/central look out to a covered teammate or a low-angle
 *    side-of-net spot, while rewarding feeds INTO an open prime slot!
 */
export function evaluatePassOptions(carrier, players) {
  const teammates = players.filter(
    p => p.team === carrier.team && !p.isGoalie && p.id !== carrier.id && !(p.knockdownTimer > 0)
  );
  const defenders = players.filter(p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0));
  const goalX = getOpponentGoalX(carrier.team);
  const attackDir = carrier.team === 'blue' ? 1 : -1;
  const iqFactor = carrier.ratings.iq / 100;

  let minDefDist = 999;
  let defendersGoalSide = 0;
  for (const d of defenders) {
    minDefDist = Math.min(minDefDist, Math.hypot(d.x - carrier.x, d.y - carrier.y));
    const isGoalSideX = attackDir === 1
      ? (d.x > carrier.x - 1.5 && d.x < goalX + 2)
      : (d.x < carrier.x + 1.5 && d.x > goalX - 2);
    if (isGoalSideX && Math.abs(d.y - 50) < 28) defendersGoalSide++;
  }

  const carrierCovered = minDefDist < 10.5;
  const carrierDistToGoal = Math.hypot(goalX - carrier.x, 50 - carrier.y);
  const carrierSpeed = Math.hypot(carrier.vx, carrier.vy);
  const carrierFwdSpeed = carrier.vx * attackDir;
  const carrierLocQuality = evaluateLocationScoringQuality(carrier.x, carrier.y, carrier.team);

  const inOffZone = carrier.team === 'blue' ? carrier.x >= 128 : carrier.x <= 72;
  const onBreakaway = defendersGoalSide === 0 && carrierDistToGoal < 52;

  const options = teammates.map(tm => {
    const passDist = Math.hypot(tm.x - carrier.x, tm.y - carrier.y);
    if (passDist < 15 || passDist > 128) {
      return { target: tm, score: 5, blocked: false };
    }

    const leadX = clamp(tm.x + tm.vx * 0.30, 16, 184);
    const leadY = clamp(tm.y + tm.vy * 0.30, 10, 90);

    let minLaneClearance = 999;
    let targetOpenness = 999;
    for (const d of defenders) {
      const laneD = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, leadX, leadY);
      minLaneClearance = Math.min(minLaneClearance, laneD);
      targetOpenness = Math.min(targetOpenness, Math.hypot(d.x - leadX, d.y - leadY));
    }

    // 1. Lane-block & Covered-Recipient penalties (don't pass to a tightly covered player within 9.5 ft!)
    const perceivedBlockPenalty = minLaneClearance < 7.8
      ? (7.8 - minLaneClearance) * lerp(6.2, 14.2, iqFactor)
      : 0;
    const recipientCoveredPenalty = targetOpenness < 9.5
      ? (9.5 - targetOpenness) * 4.2
      : 0;
    const openBonus = targetOpenness > 11.5
      ? clamp((targetOpenness - 11.5) * 1.35, 0, 18)
      : 0;

    const tmSpeed = Math.hypot(tm.vx, tm.vy);
    const tmFwdSpeed = tm.vx * attackDir;
    const downIceGain = (leadX - carrier.x) * attackDir;
    const tmLocQuality = evaluateLocationScoringQuality(leadX, leadY, carrier.team);

    let situationScore = 0;

    if (!inOffZone) {
      // DEFENSIVE & NEUTRAL ZONE: Want to pass to players further down the ice!
      // Exceptions: (a) carrier is covered & teammate is wide open, or (b) teammate is skating faster & going past them!
      const teammateFlyingPast = tmFwdSpeed > carrierFwdSpeed + 5.5 && tmFwdSpeed > 15.0 && downIceGain > -13;
      const escapeOutlet = carrierCovered && targetOpenness > 13.5;

      if (downIceGain >= 7) {
        situationScore += clamp(downIceGain * 0.70, 7, 26);
        if (tmFwdSpeed > 12) situationScore += 6;
      } else if (teammateFlyingPast) {
        situationScore += 18;
      } else if (escapeOutlet) {
        situationScore += 12;
      } else {
        // Unpressured lateral/backward pass in D-zone or Neutral zone doesn't improve situation!
        situationScore -= 32;
      }
    } else {
      // OFFENSIVE ZONE: Must improve scoring danger (or escape heavy double-team to an open point/slot option)
      const qualityDiff = tmLocQuality - carrierLocQuality;
      const escapeToOpenIce = minDefDist < 8.2 && targetOpenness > 14.0 && tmLocQuality >= 28;

      if (tmLocQuality >= 48 && qualityDiff >= 6 && targetOpenness > 10.5) {
        // Great pass into a prime central scoring spot!
        situationScore += clamp(14 + qualityDiff * 0.45, 14, 28);
      } else if (carrierLocQuality >= 52 && qualityDiff < -4 && !escapeToOpenIce) {
        // Carrier is ALREADY close / in a good spot and teammate is way off to the side or further out — DO NOT PASS IT AWAY!
        situationScore -= 38;
      } else if (tmLocQuality < 28 && !escapeToOpenIce) {
        // Teammate is in a low-danger perimeter / bad side-of-net angle — low motivation to pass there!
        situationScore -= 24;
      } else if (escapeToOpenIce) {
        situationScore += 13;
      } else {
        situationScore += clamp(qualityDiff * 0.45, -14, 14);
      }
    }

    const pingPongPenalty = carrier.lastFromId === tm.id && carrier.lastFromTimer > 0 ? 40 : 0;
    const stationaryPenalty = (carrierSpeed < 10 && tmSpeed < 10) ? 24 : 0;
    const earlyDishPenalty = (carrier.holdTimer < 0.38 && !carrierCovered) ? 9 : 0;
    const breakawayPenalty = onBreakaway ? 45 : 0;
    const passSkill = (carrier.ratings.passing - 70) * 0.28;

    const raw =
      53 + situationScore + openBonus + passSkill
      - perceivedBlockPenalty - recipientCoveredPenalty - pingPongPenalty - stationaryPenalty - earlyDishPenalty - breakawayPenalty;

    return {
      target: tm,
      leadX,
      leadY,
      score: clamp(Math.round(raw), 0, 96),
      blocked: minLaneClearance < 5.6
    };
  });

  options.sort((a, b) => b.score - a.score);
  return options;
}

export function executeShot(shooter, state, onLog, isSlapshot = false) {
  const goalX = getOpponentGoalX(shooter.team);
  const oppGoalie = state.players.find(p => p.team !== shooter.team && p.isGoalie);

  const goalieY = oppGoalie ? oppGoalie.y : 50;
  const topSpace = goalieY - RINK.GOAL_Y_MIN;
  const botSpace = RINK.GOAL_Y_MAX - goalieY;
  let aimY = topSpace > botSpace ? RINK.GOAL_Y_MIN + 2.0 : RINK.GOAL_Y_MAX - 2.0;

  const accuracyScale = isSlapshot ? 1.12 : 1.0;
  const maxErrorY = lerp(8.2, 0.85, shooter.ratings.shooting / 100) * accuracyScale;
  aimY += (Math.random() - 0.5) * 2 * maxErrorY;

  const dx = goalX - shooter.x;
  const dy = aimY - shooter.y;
  const angle = Math.atan2(dy, dx);
  const shotSpeed = isSlapshot
    ? lerp(112, 148, shooter.ratings.shooting / 100)
    : lerp(76, 114, shooter.ratings.shooting / 100);

  const puck = state.puck;
  puck.owner = null;
  puck.x = shooter.x + Math.cos(angle) * (shooter.r + RINK.PUCK_R + 0.85);
  puck.y = shooter.y + Math.sin(angle) * (shooter.r + RINK.PUCK_R + 0.85);
  puck.vx = Math.cos(angle) * shotSpeed;
  puck.vy = Math.sin(angle) * shotSpeed;
  puck.isShot = true;
  puck.isSlapshot = Boolean(isSlapshot);
  puck.shotTeam = shooter.team;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = shooter.team;
  puck.passTargetId = null;
  puck.lastPasserId = shooter.id;

  shooter.facing = angle;
  shooter.slapWindupTimer = 0;
  shooter.slapFollowTimer = isSlapshot ? 0.42 : 0.24;
  shooter.pickupCooldown = 0.45;
  const mph = Math.round(shotSpeed * 0.72);
  shooter.aiTag = isSlapshot ? 'SLAPSHOT!' : 'SHOOT!';
  shooter.aiDetail = isSlapshot
    ? `Unleashes ${mph} mph slapshot!`
    : `Fires shot (${mph} mph)`;

  const distFt = Math.round(Math.hypot(dx, dy));
  if (isSlapshot) {
    onLog(`BOOM! ${shooter.name} winds up and blasts a ${mph} mph slapshot from ${distFt} ft!`, shooter.team, true);
  } else {
    const shotType = shooter.justReceivedTimer > 0 ? 'one-timer' : 'wrist shot';
    onLog(`${shooter.name} fires a ${shotType} (${mph} mph) from ${distFt} ft!`, shooter.team);
  }
}

export function executePass(passer, option, state, onLog) {
  const tm = option.target;
  const dist = Math.hypot(tm.x - passer.x, tm.y - passer.y);
  const passSpeed = lerp(68, 98, passer.ratings.passing / 100);
  const flightTime = dist / passSpeed;

  const leadX = clamp(tm.x + tm.vx * flightTime * 0.65, 14, 186);
  const leadY = clamp(tm.y + tm.vy * flightTime * 0.65, 9, 91);

  let angle = Math.atan2(leadY - passer.y, leadX - passer.x);
  const maxAngleErr = lerp(0.11, 0.01, passer.ratings.passing / 100);
  angle += (Math.random() - 0.5) * 2 * maxAngleErr;

  const puck = state.puck;
  puck.owner = null;
  puck.x = passer.x + Math.cos(angle) * (passer.r + RINK.PUCK_R + 0.85);
  puck.y = passer.y + Math.sin(angle) * (passer.r + RINK.PUCK_R + 0.85);
  puck.vx = Math.cos(angle) * passSpeed;
  puck.vy = Math.sin(angle) * passSpeed;
  puck.isShot = false;
  puck.isSlapshot = false;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = passer.team;
  puck.passTargetId = tm.id;
  puck.lastPasserId = passer.id;

  passer.facing = angle;
  passer.slapWindupTimer = 0;
  passer.pickupCooldown = 0.42;
  passer.aiTag = `PASS -> ${tm.name}`;
  passer.aiDetail = `Tape-to-tape pass toward ${tm.name}`;

  tm.aiTag = 'RECEIVE';
  tm.aiDetail = `Receiving pass from ${passer.name}`;
  state.stats.passes[passer.team]++;
}

// Steer away from nearby defenders AND maintain wide spacing from own teammates!
function adjustTargetForOpenIce(tx, ty, self, teammates, opponents, oppRadius = 15, mateRadius = 26) {
  let rx = tx;
  let ry = ty;

  for (const o of opponents) {
    const dx = rx - o.x;
    const dy = ry - o.y;
    const d = Math.hypot(dx, dy);
    if (d < oppRadius && d > 0.1) {
      const push = (oppRadius - d) * 0.65;
      rx += (dx / d) * push;
      ry += (dy / d) * push;
    }
  }

  for (const m of teammates) {
    if (m.id === self.id) continue;
    // Compare against both teammate's current spot AND where they are skating
    const refX = (m.x + m.targetX) * 0.5;
    const refY = (m.y + m.targetY) * 0.5;
    const dx = rx - refX;
    const dy = ry - refY;
    const d = Math.hypot(dx, dy);
    if (d < mateRadius && d > 0.1) {
      const push = (mateRadius - d) * 0.7;
      rx += (dx / d) * push;
      ry += (dy / d) * push;
    }
  }

  return { x: clamp(rx, 19, 181), y: clamp(ry, 11, 89) };
}

// Unique 1-to-1 defensive assignment minimizing total skating distance (prevents double-teaming!)
function assignManToManDefense(defenders, attackers) {
  const perms = [
    [0, 1, 2], [0, 2, 1],
    [1, 0, 2], [1, 2, 0],
    [2, 0, 1], [2, 1, 0]
  ];
  let bestPerm = perms[0];
  let bestCost = Infinity;

  for (const perm of perms) {
    let cost = 0;
    for (let i = 0; i < 3; i++) {
      const def = defenders[i];
      const atk = attackers[perm[i]];
      if (def && atk) {
        cost += Math.hypot(def.x - atk.x, def.y - atk.y);
      }
    }
    if (cost < bestCost) {
      bestCost = cost;
      bestPerm = perm;
    }
  }

  return defenders.map((def, i) => ({
    defender: def,
    attacker: attackers[bestPerm[i]] || attackers[0]
  }));
}

export function updateGoalieAI(g, state, onWhistle) {
  const puck = state.puck;
  const homeX = getOwnGoalX(g.team);
  const angle = Math.atan2(puck.y - 50, puck.x - homeX);
  const maxAngle = Math.PI * 0.44;

  let clampedAngle = angle;
  if (g.team === 'blue') {
    clampedAngle = clamp(angle, -maxAngle, maxAngle);
  } else {
    let rel = Math.atan2(puck.y - 50, homeX - puck.x);
    rel = clamp(rel, -maxAngle, maxAngle);
    clampedAngle = Math.PI - rel;
  }

  const creaseDepth = lerp(3.4, 5.6, (g.ratings.positioning || 80) / 100);
  g.targetX = homeX + Math.cos(clampedAngle) * creaseDepth;
  g.targetY = clamp(
    50 + Math.sin(clampedAngle) * (creaseDepth * 1.15),
    RINK.GOAL_Y_MIN + 1.8,
    RINK.GOAL_Y_MAX - 1.8
  );
  g.facing = Math.atan2(puck.y - g.y, puck.x - g.x);

  if (puck.owner === g) {
    if (!g.saveTimer || g.saveTimer <= 0) {
      g.aiTag = 'COVER PUCK';
    }
    g.aiDetail = `${g.name} holding onto puck for whistle`;
    if (g.holdTimer >= 0.68) {
      onWhistle(g);
    }
  } else if (!g.saveTimer || g.saveTimer <= 0) {
    g.aiTag = 'TRACKING';
    g.aiDetail = 'Square to puck at top of crease';
  }
}

export function updateAIDecisions(state, dt, onLog, onWhistle) {
  const puck = state.puck;
  const owner = puck.owner;

  for (const g of state.players.filter(p => p.isGoalie)) {
    updateGoalieAI(g, state, onWhistle);
  }

  if (owner && owner.isGoalie) {
    for (const s of state.players.filter(p => !p.isGoalie)) {
      if (s.knockdownTimer > 0) continue;
      s.targetX = s.x + s.vx * 0.1;
      s.targetY = s.y + s.vy * 0.1;
      s.aiTag = 'HOLD UP';
      s.aiDetail = 'Goalie covering puck for whistle';
      s.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
    }
    return;
  }

  for (const team of ['blue', 'red']) {
    const skaters = state.players.filter(p => p.team === team && !p.isGoalie);
    const opponents = state.players.filter(p => p.team !== team && !p.isGoalie);
    const activeOpponents = opponents.filter(p => !(p.knockdownTimer > 0));
    const attackDir = team === 'blue' ? 1 : -1;
    const oppGoalX = getOpponentGoalX(team);
    const ownGoalX = getOwnGoalX(team);

    // Refresh per-player route variation every ~2.5-4.2s so plays evolve organically!
    for (const s of skaters) {
      s.routeTimer = (s.routeTimer || 0) - dt;
      if (s.routeTimer <= 0) {
        s.routeTimer = 2.4 + Math.random() * 1.9;
        s.routeBiasX = (Math.random() - 0.5) * 14;
        s.routeBiasY = (Math.random() - 0.5) * 14;
        s.driveStyle = Math.random(); // <0.38 middle cut, <0.76 slot attack, else wide speed
      }
    }

    // ========================================================================
    // CASE A: OFFENSE — Prime Slot Cuts + Varied Entries + Smart Decisions
    // ========================================================================
    if (owner && owner.team === team && !owner.isGoalie) {
      const offPuck = skaters.filter(p => p.id !== owner.id);
      let pointPlayer = offPuck.find(p => p.role === 'D') || offPuck[1];
      let weakSideWing = offPuck.find(p => p.id !== (pointPlayer && pointPlayer.id)) || offPuck[0];

      const inOffZone = team === 'blue' ? owner.x >= 126 : owner.x <= 74;

      // 1. Off-Puck Forward: sprints ahead down-ice in transition, then cuts into PRIME SLOT / BACKDOOR (not dead side boards!)
      if (weakSideWing && !(weakSideWing.knockdownTimer > 0)) {
        const carrierTop = owner.y < 50;
        let targetWingX, targetWingY;
        if (!inOffZone) {
          // Streak ahead down-ice as a forward breakout option!
          targetWingY = clamp((carrierTop ? 68 : 32) + (weakSideWing.routeBiasY || 0) * 0.6, 18, 82);
          targetWingX = clamp(owner.x + attackDir * (26 + (weakSideWing.routeBiasX || 0) * 0.5), 30, 170);
          weakSideWing.aiTag = 'STREAK AHEAD';
          weakSideWing.aiDetail = 'Sprinting up-ice as down-ice breakout target';
        } else {
          // Cut into prime weak-side slot / inner circle (y ~ 36-42 or 58-64, 18-28 ft in front of goal!)
          targetWingY = clamp((carrierTop ? 61 : 39) + (weakSideWing.routeBiasY || 0) * 0.45, 32, 68);
          targetWingX = clamp(oppGoalX - attackDir * (22 + Math.abs(weakSideWing.routeBiasX || 0) * 0.7), 28, 172);
          weakSideWing.aiTag = 'SLOT CUT';
          weakSideWing.aiDetail = 'Cutting into prime weak-side slot for one-timer';
        }
        const spaced = adjustTargetForOpenIce(targetWingX, targetWingY, weakSideWing, skaters, activeOpponents, 13, 22);
        weakSideWing.targetX = spaced.x;
        weakSideWing.targetY = spaced.y;
        weakSideWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      // 2. Point / High-Slot Support: trails play with varied lateral shifts to open slapshot lanes
      if (pointPlayer && !(pointPlayer.knockdownTimer > 0)) {
        const baseY = clamp(50 + (owner.y < 50 ? 11 : -11) + (pointPlayer.routeBiasY || 0) * 0.6, 26, 74);
        const pointX = inOffZone
          ? clamp(oppGoalX - attackDir * (42 + (pointPlayer.routeBiasX || 0) * 0.5), 36, 164)
          : clamp(owner.x + attackDir * (14 + (pointPlayer.routeBiasX || 0) * 0.6), 30, 170);
        const spaced = adjustTargetForOpenIce(pointX, baseY, pointPlayer, skaters, activeOpponents, 13, 24);
        pointPlayer.targetX = spaced.x;
        pointPlayer.targetY = spaced.y;
        pointPlayer.aiTag = inOffZone ? 'HIGH SLOT' : 'SUPPORT RUSH';
        pointPlayer.aiDetail = inOffZone ? 'Shifting high for open slapshot lane' : 'Joining rush with speed';
        pointPlayer.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      // 3. Puck Carrier: if already winding up a slapshot, finish load-up & blast it!
      if (owner.slapWindupTimer > 0) {
        owner.slapWindupTimer -= dt;
        const aimAng = Math.atan2(50 - owner.y, oppGoalX - owner.x);
        owner.facing = aimAng;
        owner.targetX = owner.x + Math.cos(aimAng) * 8;
        owner.targetY = owner.y + Math.sin(aimAng) * 8;
        owner.aiTag = 'WINDUP!';
        owner.aiDetail = 'Stick raised high — loading up slapshot!';
        if (owner.slapWindupTimer <= 0) {
          executeShot(owner, state, onLog, true);
        }
        continue;
      }

      const shootScore = evaluateShotUtility(owner, state.players);
      const passOptions = evaluatePassOptions(owner, state.players);
      const bestPass = passOptions[0] || { score: 0, target: null };

      let nearestDef = 999;
      let defendersGoalSide = 0;
      for (const d of activeOpponents) {
        nearestDef = Math.min(nearestDef, Math.hypot(d.x - owner.x, d.y - owner.y));
        const isGoalSideX = attackDir === 1
          ? (d.x > owner.x - 1.5 && d.x < oppGoalX + 2)
          : (d.x < owner.x + 1.5 && d.x > oppGoalX - 2);
        if (isGoalSideX && Math.abs(d.y - 50) < 28) defendersGoalSide++;
      }
      const distToGoal = Math.hypot(oppGoalX - owner.x, 50 - owner.y);
      const onBreakaway = defendersGoalSide === 0 && distToGoal < 62;
      const badAngleSide = Math.abs(owner.y - 50) > 22 && distToGoal < 30;

      // If stuck off to the side of the net at a bad angle, cut aggressively toward the central slot!
      const holdDecay = onBreakaway ? 0 : Math.round(clamp((owner.holdTimer - 1.05) * 11, 0, 16));
      const carryScore = clamp(
        Math.round(
          (onBreakaway ? 66 : (badAngleSide ? 60 : 53))
          + (nearestDef > 15 ? 11 : -(15 - nearestDef) * 1.6)
          + (distToGoal > 58 ? 8 : -2)
          - holdDecay
        ),
        18,
        82
      );

      owner.debugScores = { shoot: shootScore, pass: bestPass.score, carry: carryScore, passOptions };

      if (onBreakaway || badAngleSide) {
        owner.targetX = oppGoalX - attackDir * 16;
        owner.targetY = clamp(lerp(owner.y, 50, 0.78), 39, 61);
      } else {
        // Varied attacking entries (middle cut vs slot attack vs wide drive)
        const style = owner.driveStyle ?? 0.5;
        let laneY;
        if (style < 0.36) {
          laneY = clamp(50 + (owner.routeBiasY || 0) * 0.7, 36, 64);
        } else if (distToGoal > 48) {
          laneY = clamp((owner.y < 50 ? 29 : 71) + (owner.routeBiasY || 0) * 0.4, 20, 80);
        } else {
          laneY = clamp((owner.y < 50 ? 40 : 60) + (owner.routeBiasY || 0) * 0.35, 34, 66);
        }
        const driveX = oppGoalX - attackDir * (19 + Math.abs(owner.routeBiasX || 0) * 0.4);
        const evasive = adjustTargetForOpenIce(driveX, laneY, owner, skaters, activeOpponents, 16, 23);
        owner.targetX = evasive.x;
        owner.targetY = evasive.y;
      }

      owner.thinkTimer -= dt;
      if (owner.thinkTimer <= 0 && owner.holdTimer > 0.16) {
        owner.thinkTimer = lerp(0.44, 0.17, owner.ratings.iq / 100) * (0.85 + Math.random() * 0.30);

        // Slight human/organic decision variance (±4.5 pts) so identical situations don't always pick the exact same action
        const jitterS = (Math.random() - 0.5) * 8;
        const jitterP = (Math.random() - 0.5) * 8;
        const effShoot = shootScore + jitterS;
        const effPass = bestPass.score + jitterP;

        const angleCos = Math.abs(oppGoalX - owner.x) / Math.max(distToGoal, 1);
        const isHighDangerShot = (distToGoal < 30 && angleCos > 0.72 && shootScore >= 56) || (onBreakaway && distToGoal < 30 && shootScore >= 58);

        if (isHighDangerShot || (effShoot >= effPass && effShoot >= carryScore && shootScore >= 52)) {
          const canWindupSlap = !onBreakaway && distToGoal >= 23 && nearestDef > 8.5 && !(owner.justReceivedTimer > 0 && distToGoal < 30);
          if (canWindupSlap) {
            const windupSecs = lerp(0.50, 0.34, owner.ratings.shooting / 100);
            owner.slapWindupTimer = windupSecs;
            owner.slapWindupTotal = windupSecs;
            owner.aiTag = 'WINDUP!';
            owner.aiDetail = 'Loading up heavy slapshot!';
          } else {
            executeShot(owner, state, onLog, false);
          }
        } else if (
          bestPass.target &&
          !bestPass.blocked &&
          !onBreakaway &&
          effPass >= carryScore &&
          bestPass.score >= 54 &&
          (owner.holdTimer >= 0.45 || nearestDef < 9.5)
        ) {
          executePass(owner, bestPass, state, onLog);
        } else {
          owner.aiTag = onBreakaway ? 'BREAKAWAY!' : 'CARRY';
          owner.aiDetail = onBreakaway
            ? 'Driving straight in on goal!'
            : `Skating into scoring lane (Carry ${carryScore})`;
        }
      }
    }

    // ========================================================================
    // CASE B: DEFENSE — Man-to-Man Leverage + Rare Open-Ice Step-Up Check
    // ========================================================================
    else if (owner && owner.team !== team) {
      const pairings = assignManToManDefense(skaters, opponents);

      for (const { defender, attacker } of pairings) {
        if (defender.knockdownTimer > 0) continue;
        defender.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };

        if (attacker.id === owner.id) {
          const dToCarrier = Math.hypot(owner.x - defender.x, owner.y - defender.y);
          const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
          // Only step up to line up a big body check when already positioned goal-side in front of an oncoming rusher!
          const defGoalSide = team === 'blue' ? defender.x < owner.x - 2 : defender.x > owner.x + 2;
          const carrierSpeed = Math.hypot(owner.vx, owner.vy);
          const inCheckWindow = defGoalSide && dToCarrier < 17 && carrierSpeed > 20 && (defender.hitCooldown || 0) <= 0 && defender.ratings.defense >= 80;
          if (inCheckWindow) {
            defender.targetX = owner.x + owner.vx * 0.12;
            defender.targetY = owner.y + owner.vy * 0.12;
            defender.aiTag = 'LINE UP HIT';
            defender.aiDetail = `Stepping up to check ${owner.name}`;
          } else {
            defender.targetX = owner.x + Math.cos(angToOwnNet) * 4.6;
            defender.targetY = owner.y + Math.sin(angToOwnNet) * 4.6;
            defender.aiTag = 'PRESSURE';
            defender.aiDetail = `Angling puck carrier ${owner.name}`;
          }
        } else {
          const anchorX = ownGoalX + attackDir * 16;
          const rawX = lerp(anchorX, attacker.x, 0.72);
          const rawY = lerp(50, attacker.y, 0.78);
          const spaced = adjustTargetForOpenIce(rawX, rawY, defender, skaters, [], 0, 20);
          defender.targetX = spaced.x;
          defender.targetY = spaced.y;
          defender.aiTag = `MARK ${attacker.name}`;
          defender.aiDetail = `Covering ${attacker.name} goal-side`;
        }
      }
    }

    // ========================================================================
    // CASE C: LOOSE PUCK — 1 Chaser, 1 Wide Outlet Wing, 1 Deep Safety Defender
    // ========================================================================
    else {
      const predX = clamp(puck.x + puck.vx * 0.28, 10, 190);
      const predY = clamp(puck.y + puck.vy * 0.28, 10, 90);

      let designatedChaser = skaters.find(s => s.id === puck.passTargetId);
      if (!designatedChaser) {
        designatedChaser = [...skaters].sort(
          (a, b) => Math.hypot(a.x - predX, a.y - predY) - Math.hypot(b.x - predX, b.y - predY)
        )[0];
      }

      const others = skaters.filter(s => s.id !== designatedChaser.id);
      const safetyD = others.find(s => s.role === 'D') || others[0];
      const outletWing = others.find(s => s.id !== (safetyD && safetyD.id)) || others[1];

      designatedChaser.targetX = predX;
      designatedChaser.targetY = predY;
      designatedChaser.aiTag = puck.passTargetId === designatedChaser.id ? 'RECEIVE' : 'CHASE';
      designatedChaser.aiDetail = 'Skating to win loose puck';
      designatedChaser.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };

      if (outletWing) {
        const wideY = predY < 50 ? 76 : 24;
        outletWing.targetX = clamp(predX + attackDir * 14, 28, 172);
        outletWing.targetY = wideY;
        outletWing.aiTag = 'OUTLET';
        outletWing.aiDetail = 'Spreading wide as pass outlet';
        outletWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      if (safetyD) {
        safetyD.targetX = clamp(predX - attackDir * 36, 22, 178);
        safetyD.targetY = clamp(lerp(50, predY, 0.35), 26, 74);
        safetyD.aiTag = 'SAFETY';
        safetyD.aiDetail = 'Holding defensive side';
        safetyD.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }
    }
  }
}
