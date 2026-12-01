// ============================================================================
// physics.js — Ice Skating Momentum, Rounded Boards, Tuned Poke-Checks & SOG
// ============================================================================

import { RINK, FACEOFF_DOTS, clamp, lerp, updateAIDecisions } from './ai.js';

export function assignPuckTo(player, state) {
  const puck = state.puck;
  const prevPasser = puck.lastPasserId;
  const wasPassToMe = puck.passTargetId === player.id;

  puck.owner = player;
  puck.vx = player.vx;
  puck.vy = player.vy;
  puck.isShot = false;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.passTargetId = null;
  puck.lastTouchTeam = player.team;

  player.holdTimer = 0;
  player.thinkTimer = lerp(0.32, 0.12, (player.ratings.iq || 80) / 100);

  if (wasPassToMe && prevPasser && prevPasser !== player.id) {
    player.justReceivedTimer = 0.6;
    player.lastFromId = prevPasser;
    player.lastFromTimer = 1.4;
  } else {
    player.justReceivedTimer = 0;
  }
}

export function constrainCircleToRink(ent, restitution = 0.5, radiusOverride = null) {
  const r = radiusOverride || ent.r;
  const qx = clamp(ent.x, RINK.CORNER_R, RINK.W - RINK.CORNER_R);
  const qy = clamp(ent.y, RINK.CORNER_R, RINK.H - RINK.CORNER_R);
  const dx = ent.x - qx;
  const dy = ent.y - qy;
  const d = Math.hypot(dx, dy);
  const maxDist = RINK.CORNER_R - r;

  if (d > maxDist && d > 1e-5) {
    const nx = dx / d;
    const ny = dy / d;
    ent.x = qx + nx * maxDist;
    ent.y = qy + ny * maxDist;
    const vn = ent.vx * nx + ent.vy * ny;
    if (vn > 0) {
      ent.vx -= (1 + restitution) * vn * nx;
      ent.vy -= (1 + restitution) * vn * ny;
    }
  }
}

function collideSkaterWithGoalExterior(p) {
  const boxes = [
    { x1: 9.0, x2: RINK.GOAL_LEFT_X + 0.2, y1: RINK.GOAL_Y_MIN - 0.3, y2: RINK.GOAL_Y_MAX + 0.3 },
    { x1: RINK.GOAL_RIGHT_X - 0.2, x2: 191.0, y1: RINK.GOAL_Y_MIN - 0.3, y2: RINK.GOAL_Y_MAX + 0.3 }
  ];
  for (const b of boxes) {
    const cx = clamp(p.x, b.x1, b.x2);
    const cy = clamp(p.y, b.y1, b.y2);
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d = Math.hypot(dx, dy);
    if (d < p.r && d > 1e-4) {
      p.x = cx + (dx / d) * p.r;
      p.y = cy + (dy / d) * p.r;
    } else if (d <= 1e-4) {
      p.x = p.team === 'blue' ? b.x2 + p.r : b.x1 - p.r;
    }
  }
}

function collidePuckWithGoals(puck, prevX, prevY, onLog) {
  const posts = [
    { x: RINK.GOAL_LEFT_X,  y: RINK.GOAL_Y_MIN },
    { x: RINK.GOAL_LEFT_X,  y: RINK.GOAL_Y_MAX },
    { x: RINK.GOAL_RIGHT_X, y: RINK.GOAL_Y_MIN },
    { x: RINK.GOAL_RIGHT_X, y: RINK.GOAL_Y_MAX }
  ];
  for (const post of posts) {
    const dx = puck.x - post.x;
    const dy = puck.y - post.y;
    const d = Math.hypot(dx, dy);
    const minD = RINK.PUCK_R + 0.65;
    if (d < minD && d > 1e-4) {
      const nx = dx / d;
      const ny = dy / d;
      puck.x = post.x + nx * minD;
      puck.y = post.y + ny * minD;
      const vn = puck.vx * nx + puck.vy * ny;
      if (vn < 0) {
        if (Math.hypot(puck.vx, puck.vy) > 65 && puck.isShot) {
          onLog('PING! Shot rings off the iron! (No SOG)', puck.shotTeam);
          puck.isShot = false;
        }
        puck.vx -= 1.75 * vn * nx;
        puck.vy -= 1.75 * vn * ny;
      }
    }
  }

  const boxes = [
    { x1: 9.2, x2: RINK.GOAL_LEFT_X, y1: RINK.GOAL_Y_MIN, y2: RINK.GOAL_Y_MAX, openFrontX: RINK.GOAL_LEFT_X },
    { x1: RINK.GOAL_RIGHT_X, x2: 190.8, y1: RINK.GOAL_Y_MIN, y2: RINK.GOAL_Y_MAX, openFrontX: RINK.GOAL_RIGHT_X }
  ];
  for (const b of boxes) {
    if (
      puck.x + RINK.PUCK_R > b.x1 && puck.x - RINK.PUCK_R < b.x2 &&
      puck.y + RINK.PUCK_R > b.y1 && puck.y - RINK.PUCK_R < b.y2
    ) {
      if (prevY <= b.y1) { puck.y = b.y1 - RINK.PUCK_R; puck.vy = -Math.abs(puck.vy) * 0.45; }
      else if (prevY >= b.y2) { puck.y = b.y2 + RINK.PUCK_R; puck.vy = Math.abs(puck.vy) * 0.45; }
      else if (b.openFrontX === RINK.GOAL_LEFT_X && prevX <= b.x1) { puck.x = b.x1 - RINK.PUCK_R; puck.vx = -Math.abs(puck.vx) * 0.45; }
      else if (b.openFrontX === RINK.GOAL_RIGHT_X && prevX >= b.x2) { puck.x = b.x2 + RINK.PUCK_R; puck.vx = Math.abs(puck.vx) * 0.45; }
    }
  }
}

export function stepSimulation(state, dt, callbacks) {
  const { onLog, onGoal, setupFaceoff } = callbacks;

  const triggerGoalieWhistle = (goalie) => {
    const topSide = state.puck.y <= 50;
    const dot = goalie.team === 'blue'
      ? (topSide ? FACEOFF_DOTS.blueTop : FACEOFF_DOTS.blueBot)
      : (topSide ? FACEOFF_DOTS.redTop : FACEOFF_DOTS.redBot);
    state.nextFaceoffDot = dot;
    state.phase = 'whistle';
    state.phaseTimer = 0.85;
    onLog(`Whistle! ${goalie.name} holds onto the puck — faceoff at ${dot.name}.`, goalie.team);
  };

  if (state.phase === 'whistle') {
    state.phaseTimer -= dt;
    for (const p of state.players) {
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    if (state.phaseTimer <= 0) {
      setupFaceoff(state.nextFaceoffDot || FACEOFF_DOTS.center);
    }
    return;
  }

  if (state.phase === 'faceoff') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.phase = 'play';
      const bC = state.players.find(p => p.team === 'blue' && p.role === 'C');
      const rC = state.players.find(p => p.team === 'red' && p.role === 'C');
      const bWeight = (bC.ratings.iq + bC.ratings.defense) + Math.random() * 90;
      const rWeight = (rC.ratings.iq + rC.ratings.defense) + Math.random() * 90;
      const winTeam = bWeight >= rWeight ? 'blue' : 'red';
      const winCenter = winTeam === 'blue' ? bC : rC;
      const winMate = state.players.find(p => p.team === winTeam && p.role === 'D')
        || state.players.find(p => p.team === winTeam && p.role === 'F');
      const ang = Math.atan2(winMate.y - state.puck.y, winMate.x - state.puck.x) + (Math.random() - 0.5) * 0.1;
      state.puck.vx = Math.cos(ang) * 56;
      state.puck.vy = Math.sin(ang) * 56;
      state.puck.lastTouchTeam = winTeam;
      state.puck.passTargetId = winMate.id;
      bC.pickupCooldown = 0.35;
      rC.pickupCooldown = 0.35;
      const dotName = (state.nextFaceoffDot && state.nextFaceoffDot.name) || 'Center Ice';
      onLog(`${winCenter.name} wins the faceoff back to ${winMate.name} (${dotName})!`, winTeam);
    }
    return;
  }

  if (state.phase === 'goal') {
    state.phaseTimer -= dt;
    state.puck.vx *= 0.9;
    state.puck.vy *= 0.9;
    if (state.phaseTimer <= 0) setupFaceoff(FACEOFF_DOTS.center);
    return;
  }

  state.clock = Math.max(0, state.clock - dt);
  if (state.clock <= 0) {
    state.clock = 300;
    onLog('New 5:00 3-on-3 period begins!', null, true);
    setupFaceoff(FACEOFF_DOTS.center);
    return;
  }

  for (const p of state.players) {
    if (p.pickupCooldown > 0) p.pickupCooldown = Math.max(0, p.pickupCooldown - dt);
    if (p.checkCooldown > 0) p.checkCooldown = Math.max(0, p.checkCooldown - dt);
    if (p.justReceivedTimer > 0) p.justReceivedTimer = Math.max(0, p.justReceivedTimer - dt);
    if (p.lastFromTimer > 0) p.lastFromTimer = Math.max(0, p.lastFromTimer - dt);
    if (state.puck.owner === p) p.holdTimer += dt;
    else p.holdTimer = 0;
  }

  updateAIDecisions(state, dt, onLog, triggerGoalieWhistle);
  if (state.phase === 'whistle') return;

  for (const p of state.players) {
    let navX = p.targetX;
    let navY = p.targetY;

    if (!p.isGoalie) {
      if (p.x < RINK.GOAL_LEFT_X + 1 && navX > RINK.GOAL_LEFT_X + 2 && Math.abs(p.y - 50) < 10.5) {
        navY = p.y < 50 ? 35 : 65;
        navX = p.x + 2;
      } else if (p.x > RINK.GOAL_RIGHT_X - 1 && navX < RINK.GOAL_RIGHT_X - 2 && Math.abs(p.y - 50) < 10.5) {
        navY = p.y < 50 ? 35 : 65;
        navX = p.x - 2;
      }
    }

    const dx = navX - p.x;
    const dy = navY - p.y;
    const dist = Math.hypot(dx, dy);

    if (p.isGoalie) {
      const maxGSpeed = lerp(18, 34, (p.ratings.reflexes || 80) / 100);
      const wantSpeed = Math.min(maxGSpeed, dist * 9);
      const dvx = dist > 0.05 ? (dx / dist) * wantSpeed : 0;
      const dvy = dist > 0.05 ? (dy / dist) * wantSpeed : 0;
      p.vx = lerp(p.vx, dvx, clamp(dt * 12, 0, 1));
      p.vy = lerp(p.vy, dvy, clamp(dt * 12, 0, 1));
    } else {
      const carryPenalty = state.puck.owner === p ? 0.96 : 1.0;
      const maxSpeed = lerp(24, 41, p.ratings.skating / 100) * carryPenalty;
      const accel = lerp(3.6, 6.6, p.ratings.skating / 100);
      const arriveFactor = dist < 5.5 ? dist / 5.5 : 1;
      const desiredVx = dist > 0.1 ? (dx / dist) * maxSpeed * arriveFactor : 0;
      const desiredVy = dist > 0.1 ? (dy / dist) * maxSpeed * arriveFactor : 0;

      p.vx = lerp(p.vx, desiredVx, clamp(dt * accel, 0, 1));
      p.vy = lerp(p.vy, desiredVy, clamp(dt * accel, 0, 1));

      if (Math.hypot(p.vx, p.vy) > 2.2) {
        const velAngle = Math.atan2(p.vy, p.vx);
        let diff = velAngle - p.facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.facing += diff * clamp(dt * 10, 0, 1);
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;
    constrainCircleToRink(p, 0.25);
    collideSkaterWithGoalExterior(p);
  }

  for (let i = 0; i < state.players.length; i++) {
    for (let j = i + 1; j < state.players.length; j++) {
      const a = state.players[i];
      const b = state.players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const minD = a.r + b.r;
      if (d < minD && d > 0.001) {
        const overlap = (minD - d) * 0.5;
        const nx = dx / d;
        const ny = dy / d;
        if (!a.isGoalie) { a.x -= nx * overlap; a.y -= ny * overlap; }
        if (!b.isGoalie) { b.x += nx * overlap; b.y += ny * overlap; }
      }
    }
  }

  // Tuned Defensive Poke-Check (realistic stick-on-puck range, body shielding & cooldown)
  const carrier = state.puck.owner;
  if (carrier && !carrier.isGoalie) {
    const defenders = state.players.filter(p => p.team !== carrier.team && !p.isGoalie);
    for (const def of defenders) {
      const reach = 6.85 + (def.ratings.defense / 100) * 1.15;
      const d = Math.hypot(def.x - carrier.x, def.y - carrier.y);
      if (d < reach && def.checkCooldown <= 0) {
        def.checkCooldown = 1.35;

        // Check if carrier is shielding the puck with their body (defender approaching from behind)
        const toDefAngle = Math.atan2(def.y - carrier.y, def.x - carrier.x);
        const angleDiff = Math.abs(Math.atan2(Math.sin(toDefAngle - carrier.facing), Math.cos(toDefAngle - carrier.facing)));
        const bodyShieldFactor = angleDiff > Math.PI * 0.58 ? 0.42 : 1.0;

        const atkPoise = (carrier.ratings.skating + carrier.ratings.iq) * 0.5;
        const stealChance = clamp(0.14 + (def.ratings.defense - atkPoise) * 0.0055, 0.05, 0.36) * bodyShieldFactor;

        if (Math.random() < stealChance) {
          carrier.pickupCooldown = 0.72;
          state.stats.steals[def.team]++;
          if (Math.random() < 0.65) {
            assignPuckTo(def, state);
            def.aiTag = 'STEAL!';
            def.aiDetail = `Stripped puck from ${carrier.name}!`;
            onLog(`${def.name} poke-checks the puck away from ${carrier.name}!`, def.team);
          } else {
            state.puck.owner = null;
            const popAngle = Math.atan2(carrier.y - def.y, carrier.x - def.x) + (Math.random() - 0.5) * 1.3;
            state.puck.vx = Math.cos(popAngle) * 34;
            state.puck.vy = Math.sin(popAngle) * 34;
            state.puck.isShot = false;
            state.puck.passTargetId = null;
            onLog(`${def.name} knocks the puck loose from ${carrier.name}!`, def.team);
          }
          break;
        }
      }
    }
  }

  const puck = state.puck;
  if (puck.owner) {
    const o = puck.owner;
    const stickDist = o.isGoalie ? o.r * 0.55 : (o.r + RINK.PUCK_R + 0.35);
    puck.x = clamp(o.x + Math.cos(o.facing) * stickDist, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
    puck.y = clamp(o.y + Math.sin(o.facing) * stickDist, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
    puck.vx = o.vx;
    puck.vy = o.vy;
    puck.trail.push({ x: puck.x, y: puck.y });
    if (puck.trail.length > 8) puck.trail.shift();
    return;
  }

  const subSteps = 4;
  const subDt = dt / subSteps;

  for (let s = 0; s < subSteps; s++) {
    const prevX = puck.x;
    const prevY = puck.y;

    puck.x += puck.vx * subDt;
    puck.y += puck.vy * subDt;

    const drag = Math.pow(0.58, subDt);
    puck.vx *= drag;
    puck.vy *= drag;

    if (prevX >= RINK.GOAL_LEFT_X - 0.3 && puck.x < RINK.GOAL_LEFT_X && puck.y > RINK.GOAL_Y_MIN + 0.6 && puck.y < RINK.GOAL_Y_MAX - 0.6) {
      if (!puck.sogCountedForShot) {
        state.stats.sog.red++;
        puck.sogCountedForShot = true;
      }
      onGoal('red');
      return;
    }
    if (prevX <= RINK.GOAL_RIGHT_X + 0.3 && puck.x > RINK.GOAL_RIGHT_X && puck.y > RINK.GOAL_Y_MIN + 0.6 && puck.y < RINK.GOAL_Y_MAX - 0.6) {
      if (!puck.sogCountedForShot) {
        state.stats.sog.blue++;
        puck.sogCountedForShot = true;
      }
      onGoal('blue');
      return;
    }

    collidePuckWithGoals(puck, prevX, prevY, onLog);
    constrainCircleToRink(puck, 0.76, RINK.PUCK_R);

    const puckSpeed = Math.hypot(puck.vx, puck.vy);
    for (const p of state.players) {
      if (p.pickupCooldown > 0) continue;

      if (p.isGoalie) {
        if (puck.beatGoalieId === p.id) continue;
        const reflexBonus = ((p.ratings.reflexes || 80) / 100) * 1.65;
        const saveRadius = p.r + RINK.PUCK_R + reflexBonus;
        const d = Math.hypot(puck.x - p.x, puck.y - p.y);
        if (d < saveRadius) {
          const coreHit = d < p.r * 0.82;
          const saveProb = coreHit
            ? clamp(0.88 + ((p.ratings.reflexes || 80) - 75) * 0.004, 0.78, 0.97)
            : clamp(0.54 + ((p.ratings.reflexes || 80) - puckSpeed * 0.62) * 0.014, 0.15, 0.88);
          if (Math.random() >= saveProb) {
            puck.beatGoalieId = p.id;
            continue;
          }

          const oppTeam = p.team === 'blue' ? 'red' : 'blue';
          if ((puck.isShot && puck.shotTeam === oppTeam && !puck.sogCountedForShot) ||
              (puck.lastTouchTeam === oppTeam && puckSpeed > 36 && !puck.sogCountedForShot)) {
            state.stats.sog[oppTeam]++;
            puck.sogCountedForShot = true;
          }

          const rebCtrl = p.ratings.reboundCtrl || 80;
          const holdProb = puckSpeed < 68
            ? 0.88
            : clamp(0.32 + (rebCtrl / 100) * 0.48, 0.30, 0.82);

          if (Math.random() < holdProb) {
            assignPuckTo(p, state);
            p.aiTag = 'COVER PUCK';
            if (puckSpeed > 45) onLog(`Glove SAVE by ${p.name} — holding on for the whistle!`, p.team);
          } else {
            const cornerY = puck.y < 50 ? 15 : 85;
            const clearX = p.team === 'blue' ? 32 : 168;
            const rebAng = Math.atan2(cornerY - p.y, clearX - p.x);
            puck.vx = Math.cos(rebAng) * 44;
            puck.vy = Math.sin(rebAng) * 44;
            puck.isShot = false;
            p.pickupCooldown = 0.38;
            p.aiTag = 'PAD SAVE';
            onLog(`Pad SAVE by ${p.name} — rebound kicked out!`, p.team);
          }
          return;
        }
      } else {
        const isOpponentPassOrShot = puck.lastTouchTeam && puck.lastTouchTeam !== p.team;
        const reach = isOpponentPassOrShot
          ? p.r + RINK.PUCK_R + 0.25 + (p.ratings.defense / 100) * 0.95
          : p.r + RINK.PUCK_R + 1.5;
        const d = Math.hypot(puck.x - p.x, puck.y - p.y);

        if (d < reach) {
          if (puck.isShot && puck.shotTeam !== p.team && puckSpeed > 82) {
            const defAng = Math.atan2(puck.y - p.y, puck.x - p.x) + (Math.random() - 0.5) * 0.8;
            puck.vx = Math.cos(defAng) * 32;
            puck.vy = Math.sin(defAng) * 32;
            puck.isShot = false;
            p.pickupCooldown = 0.35;
            p.aiTag = 'BLOCK!';
            onLog(`${p.name} blocks the shot in front!`, p.team);
            return;
          }

          if (isOpponentPassOrShot && puckSpeed > 40) {
            const intProb = clamp(0.24 + (p.ratings.defense - 72) * 0.01, 0.12, 0.58);
            if (Math.random() > intProb) {
              p.pickupCooldown = 0.32;
              continue;
            }
            state.stats.steals[p.team]++;
            onLog(`${p.name} intercepts the pass!`, p.team);
          }

          assignPuckTo(p, state);
          return;
        }
      }
    }
  }

  puck.trail.push({ x: puck.x, y: puck.y });
  if (puck.trail.length > 12) puck.trail.shift();
}
