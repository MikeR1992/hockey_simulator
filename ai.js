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
  PUCK_R: 1.25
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
      { name: 'Aragorn', role: 'C', isCaptain: true,  num: 9,  title: 'Center / Captain', ratings: { skating: 85, shooting: 84, passing: 89, defense: 84, iq: 90 } },
      { name: 'Legolas', role: 'F', isCaptain: false, num: 17, title: 'Forward',          ratings: { skating: 90, shooting: 92, passing: 84, defense: 72, iq: 85 } },
      { name: 'Frodo',   role: 'D', isCaptain: false, num: 4,  title: 'Defender',         ratings: { skating: 82, shooting: 74, passing: 85, defense: 88, iq: 89 } },
      { name: 'Merry',   role: 'G', isCaptain: false, num: 30, title: 'Goalie',           ratings: { reflexes: 83, positioning: 84, reboundCtrl: 81 } }
    ]
  },
  red: {
    name: 'RED',
    players: [
      { name: 'Boromir', role: 'C', isCaptain: true,  num: 19, title: 'Center / Captain', ratings: { skating: 84, shooting: 88, passing: 84, defense: 83, iq: 85 } },
      { name: 'Gimli',   role: 'F', isCaptain: false, num: 88, title: 'Forward',          ratings: { skating: 80, shooting: 90, passing: 81, defense: 88, iq: 83 } },
      { name: 'Pippin',  role: 'D', isCaptain: false, num: 7,  title: 'Defender',         ratings: { skating: 86, shooting: 76, passing: 84, defense: 85, iq: 82 } },
      { name: 'Samwise', role: 'G', isCaptain: false, num: 35, title: 'Goalie',           ratings: { reflexes: 84, positioning: 83, reboundCtrl: 87 } }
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

export function evaluateShotUtility(carrier, players) {
  const goalX = getOpponentGoalX(carrier.team);
  const dx = goalX - carrier.x;
  const dy = 50 - carrier.y;
  const dist = Math.hypot(dx, dy);

  const inFrontOfNet = carrier.team === 'blue'
    ? carrier.x < goalX - 3.0
    : carrier.x > goalX + 3.0;
  if (!inFrontOfNet || dist > 72) return 0;

  const distScore = clamp(1 - (dist - 14) / 46, 0, 1) * 58;
  const angleCos = Math.abs(dx) / Math.max(dist, 1);
  const angleScore = Math.pow(angleCos, 1.35) * 25;

  const defenders = players.filter(p => p.team !== carrier.team && !p.isGoalie);
  let blockPenalty = 0;
  for (const d of defenders) {
    const perp = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, goalX, 50);
    if (perp < 4.8) blockPenalty += (4.8 - perp) * 8.5;
  }

  const sniperBonus = (carrier.ratings.shooting - 72) * 0.35;
  const oneTimerBonus = carrier.justReceivedTimer > 0 && dist < 48 ? 20 : 0;

  return clamp(
    Math.round(distScore + angleScore + sniperBonus + oneTimerBonus - blockPenalty),
    0,
    99
  );
}

/**
 * Pass evaluation strongly respects lane clearance so players don't force
 * careless passes straight into defenders (dramatically reducing turnovers).
 */
export function evaluatePassOptions(carrier, players) {
  const teammates = players.filter(
    p => p.team === carrier.team && !p.isGoalie && p.id !== carrier.id
  );
  const defenders = players.filter(p => p.team !== carrier.team && !p.isGoalie);
  const goalX = getOpponentGoalX(carrier.team);
  const iqFactor = carrier.ratings.iq / 100;

  let minDefDist = 999;
  for (const d of defenders) {
    minDefDist = Math.min(minDefDist, Math.hypot(d.x - carrier.x, d.y - carrier.y));
  }
  const pressureBoost = minDefDist < 12 ? (12 - minDefDist) * 2.2 : 0;
  const carrierDistToGoal = Math.hypot(goalX - carrier.x, 50 - carrier.y);

  const options = teammates.map(tm => {
    const passDist = Math.hypot(tm.x - carrier.x, tm.y - carrier.y);
    if (passDist < 15 || passDist > 125) {
      return { target: tm, score: 5, blocked: false };
    }

    const leadX = clamp(tm.x + tm.vx * 0.32, 16, 184);
    const leadY = clamp(tm.y + tm.vy * 0.32, 10, 90);

    let minLaneClearance = 999;
    let targetOpenness = 999;
    for (const d of defenders) {
      const laneD = pointToSegmentDist(d.x, d.y, carrier.x, carrier.y, leadX, leadY);
      minLaneClearance = Math.min(minLaneClearance, laneD);
      targetOpenness = Math.min(targetOpenness, Math.hypot(d.x - leadX, d.y - leadY));
    }

    // Stronger lane-block awareness so carriers protect the puck instead of throwing giveaways
    const perceivedBlockPenalty = minLaneClearance < 8.5
      ? (8.5 - minLaneClearance) * lerp(6.0, 14.5, iqFactor)
      : 0;

    const tmDistToGoal = Math.hypot(goalX - leadX, 50 - leadY);
    const advanceGain = clamp((carrierDistToGoal - tmDistToGoal) * 0.85, -10, 26);
    const openBonus = clamp((targetOpenness - 10) * 1.45, -12, 24);
    const pingPongPenalty =
      carrier.lastFromId === tm.id && carrier.lastFromTimer > 0 ? 25 : 0;
    const passSkill = (carrier.ratings.passing - 70) * 0.28;

    const raw =
      44 + advanceGain + openBonus + pressureBoost + passSkill
      - perceivedBlockPenalty - pingPongPenalty;

    return {
      target: tm,
      leadX,
      leadY,
      score: clamp(Math.round(raw), 0, 98),
      blocked: minLaneClearance < 5.8
    };
  });

  options.sort((a, b) => b.score - a.score);
  return options;
}

export function executeShot(shooter, state, onLog) {
  const goalX = getOpponentGoalX(shooter.team);
  const oppGoalie = state.players.find(p => p.team !== shooter.team && p.isGoalie);

  const goalieY = oppGoalie ? oppGoalie.y : 50;
  const topSpace = goalieY - RINK.GOAL_Y_MIN;
  const botSpace = RINK.GOAL_Y_MAX - goalieY;
  let aimY = topSpace > botSpace ? RINK.GOAL_Y_MIN + 2.1 : RINK.GOAL_Y_MAX - 2.1;

  const maxErrorY = lerp(8.5, 0.85, shooter.ratings.shooting / 100);
  aimY += (Math.random() - 0.5) * 2 * maxErrorY;

  const dx = goalX - shooter.x;
  const dy = aimY - shooter.y;
  const angle = Math.atan2(dy, dx);
  const shotSpeed = lerp(76, 118, shooter.ratings.shooting / 100);

  const puck = state.puck;
  puck.owner = null;
  puck.x = shooter.x + Math.cos(angle) * (shooter.r + RINK.PUCK_R + 0.6);
  puck.y = shooter.y + Math.sin(angle) * (shooter.r + RINK.PUCK_R + 0.6);
  puck.vx = Math.cos(angle) * shotSpeed;
  puck.vy = Math.sin(angle) * shotSpeed;
  puck.isShot = true;
  puck.shotTeam = shooter.team;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = shooter.team;
  puck.passTargetId = null;
  puck.lastPasserId = shooter.id;

  shooter.facing = angle;
  shooter.pickupCooldown = 0.45;
  shooter.aiTag = 'SHOOT!';
  shooter.aiDetail = `Fires shot (${Math.round(shotSpeed * 0.68)} mph)`;

  const shotType = shooter.justReceivedTimer > 0 ? 'one-timer' : 'wrist shot';
  onLog(`${shooter.name} fires a ${shotType} from ${Math.round(Math.hypot(dx, dy))} ft!`, shooter.team);
}

export function executePass(passer, option, state, onLog) {
  const tm = option.target;
  const dist = Math.hypot(tm.x - passer.x, tm.y - passer.y);
  const passSpeed = lerp(66, 95, passer.ratings.passing / 100);
  const flightTime = dist / passSpeed;

  const leadX = clamp(tm.x + tm.vx * flightTime * 0.65, 14, 186);
  const leadY = clamp(tm.y + tm.vy * flightTime * 0.65, 9, 91);

  let angle = Math.atan2(leadY - passer.y, leadX - passer.x);
  const maxAngleErr = lerp(0.13, 0.01, passer.ratings.passing / 100);
  angle += (Math.random() - 0.5) * 2 * maxAngleErr;

  const puck = state.puck;
  puck.owner = null;
  puck.x = passer.x + Math.cos(angle) * (passer.r + RINK.PUCK_R + 0.6);
  puck.y = passer.y + Math.sin(angle) * (passer.r + RINK.PUCK_R + 0.6);
  puck.vx = Math.cos(angle) * passSpeed;
  puck.vy = Math.sin(angle) * passSpeed;
  puck.isShot = false;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.lastTouchTeam = passer.team;
  puck.passTargetId = tm.id;
  puck.lastPasserId = passer.id;

  passer.facing = angle;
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
    g.aiTag = 'COVER PUCK';
    g.aiDetail = `${g.name} holding onto puck for whistle`;
    if (g.holdTimer >= 0.62) {
      onWhistle(g);
    }
  } else {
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
    const attackDir = team === 'blue' ? 1 : -1;
    const oppGoalX = getOpponentGoalX(team);
    const ownGoalX = getOwnGoalX(team);

    // ========================================================================
    // CASE A: OFFENSE — Wide 3-Man Umbrella Triangle (No Bunching!)
    // ========================================================================
    if (owner && owner.team === team && !owner.isGoalie) {
      const offPuck = skaters.filter(p => p.id !== owner.id);
      // Prefer the Defender ('D') as the high-point umbrella anchor; other skater takes weak-side wing!
      let pointPlayer = offPuck.find(p => p.role === 'D') || offPuck[1];
      let weakSideWing = offPuck.find(p => p.id !== (pointPlayer && pointPlayer.id)) || offPuck[0];

      // 1. Weak-Side Wing stretches wide to the opposite circle (50+ ft across ice from carrier!)
      if (weakSideWing) {
        const carrierTop = owner.y < 50;
        const wideY = carrierTop ? 77 : 23;
        const advanceX = clamp(
          Math.max(owner.x * attackDir + 12, (oppGoalX - attackDir * 28) * attackDir) * attackDir,
          26,
          174
        );
        const spaced = adjustTargetForOpenIce(advanceX, wideY, weakSideWing, skaters, opponents, 14, 28);
        weakSideWing.targetX = spaced.x;
        weakSideWing.targetY = spaced.y;
        weakSideWing.aiTag = 'WEAK SIDE';
        weakSideWing.aiDetail = 'Stretching opposite circle for cross-ice pass';
        weakSideWing.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      // 2. Point / High-Slot Anchor stays 34–48 ft back from net for clean triangle spacing
      if (pointPlayer) {
        const balanceY = clamp(50 + (owner.y < 50 ? 12 : -12), 28, 72);
        const umbrellaX = clamp(
          Math.min(owner.x * attackDir - 18, (oppGoalX - attackDir * 52) * attackDir) * attackDir,
          36,
          164
        );
        const spaced = adjustTargetForOpenIce(umbrellaX, balanceY, pointPlayer, skaters, opponents, 13, 28);
        pointPlayer.targetX = spaced.x;
        pointPlayer.targetY = spaced.y;
        pointPlayer.aiTag = 'HIGH POINT';
        pointPlayer.aiDetail = 'Holding high blue-line umbrella & defensive safety';
        pointPlayer.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };
      }

      // 3. Puck Carrier weaves laterally into open lane toward slot
      const shootScore = evaluateShotUtility(owner, state.players);
      const passOptions = evaluatePassOptions(owner, state.players);
      const bestPass = passOptions[0] || { score: 0, target: null };

      let nearestDef = 999;
      for (const d of opponents) {
        nearestDef = Math.min(nearestDef, Math.hypot(d.x - owner.x, d.y - owner.y));
      }
      const distToGoal = Math.hypot(oppGoalX - owner.x, 50 - owner.y);
      const carryScore = clamp(
        Math.round(55 + (nearestDef > 15 ? 12 : -(15 - nearestDef) * 1.7) + (distToGoal > 55 ? 10 : -3)),
        18,
        86
      );

      owner.debugScores = { shoot: shootScore, pass: bestPass.score, carry: carryScore, passOptions };

      // Attack down current lane before cutting to slot (avoids running straight into central traffic)
      const laneY = distToGoal > 48
        ? (owner.y < 50 ? 26 : 74)
        : (owner.y < 50 ? 37 : 63);
      const driveX = oppGoalX - attackDir * 23;
      const evasive = adjustTargetForOpenIce(driveX, laneY, owner, skaters, opponents, 18, 24);
      owner.targetX = evasive.x;
      owner.targetY = evasive.y;

      owner.thinkTimer -= dt;
      if (owner.thinkTimer <= 0 && owner.holdTimer > 0.18) {
        owner.thinkTimer = lerp(0.46, 0.17, owner.ratings.iq / 100);
        if (shootScore >= bestPass.score && shootScore >= carryScore && shootScore >= 52) {
          executeShot(owner, state, onLog);
        } else if (bestPass.target && !bestPass.blocked && bestPass.score >= carryScore && bestPass.score >= 52) {
          executePass(owner, bestPass, state, onLog);
        } else {
          owner.aiTag = 'CARRY';
          owner.aiDetail = `Carrying puck into open ice (Carry ${carryScore})`;
        }
      }
    }

    // ========================================================================
    // CASE B: DEFENSE — True 3v3 Man-to-Man Leverage (Eliminates Slot Pileups!)
    // ========================================================================
    else if (owner && owner.team !== team) {
      const pairings = assignManToManDefense(skaters, opponents);

      for (const { defender, attacker } of pairings) {
        defender.debugScores = { shoot: 0, pass: 0, carry: 0, passOptions: [] };

        if (attacker.id === owner.id) {
          // Angle the puck carrier from the defensive (inside) side
          const angToOwnNet = Math.atan2(50 - owner.y, ownGoalX - owner.x);
          defender.targetX = owner.x + Math.cos(angToOwnNet) * 4.8;
          defender.targetY = owner.y + Math.sin(angToOwnNet) * 4.8;
          defender.aiTag = 'PRESSURE';
          defender.aiDetail = `Angling puck carrier ${owner.name}`;
        } else {
          // Shadow assigned off-puck man at ~72% distance from own goal (goal-side leverage, spread wide!)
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
