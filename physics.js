// ============================================================================
// physics.js — Ice Skating Momentum, Rounded Boards, Linear Ratings & Saves
// ============================================================================

import { RINK, FACEOFF_DOTS, clamp, lerp, isLeftSide, getAttackDir, updateAIDecisions, recordTeamTouch } from './ai.js';

// Calibrates 1x live visual playback to authentic TV hockey broadcast pace (~18–20.5 mph skating
// across the 200-ft rink, crisp trackable passes & shots) while keeping 100% identical game stats & balance.
export const LIVE_BROADCAST_PACE = 0.75;

export function ensurePlayerGameStats(player) {
  if (!player.gameStats) {
    player.gameStats = {
      goals: 0,
      assists: 0,
      primaryAssists: 0,
      secondaryAssists: 0,
      points: 0,
      shots: 0,
      hits: 0,
      takeaways: 0,
      turnovers: 0,
      saves: 0,
      shotsAgainst: 0,
      goalsAgainst: 0
    };
  }
  return player.gameStats;
}

export function assignPuckTo(player, state) {
  const puck = state.puck;
  const prevPasser = puck.lastPasserId;
  const wasPassToMe = puck.passTargetId === player.id;
  const incomingSpeed = Math.hypot(puck.vx, puck.vy);

  puck.owner = player;
  puck.vx = player.vx;
  puck.vy = player.vy;
  puck.isShot = false;
  puck.isSlapshot = false;
  puck.sogCountedForShot = false;
  puck.beatGoalieId = null;
  puck.passTargetId = null;
  puck.lastTouchTeam = player.team;
  recordTeamTouch(puck, player);

  player.holdTimer = 0;
  player.slapWindupTimer = 0;
  const iqAbility = clamp((player.ratings.iq || 80) / 100, 0.25, 1.0);
  player.thinkTimer = lerp(0.36, 0.11, iqAbility);

  if (wasPassToMe && prevPasser && prevPasser !== player.id) {
    player.justReceivedTimer = 0.65;
    player.lastFromId = prevPasser;
    player.lastFromTimer = 2.6;
    if (!player.isGoalie && state.sfx) {
      state.sfx.passReceive(incomingSpeed);
    }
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
      p.x = isLeftSide(p.team) ? b.x2 + p.r : b.x1 - p.r;
    }
  }
}

function collidePuckWithGoals(puck, prevX, prevY, onLog, sfx = null) {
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
        const hitSpd = Math.hypot(puck.vx, puck.vy);
        if (hitSpd > 28 && sfx) sfx.postHit(hitSpd);
        if (hitSpd > 65 && puck.isShot) {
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
  const { onLog, onGoal, onSignificantSave, setupFaceoff, onPeriodEnd, onIntermissionEnd, onGoalCelebrationEnd } = callbacks;
  const leftTeamKey = (state.players.find(pl => isLeftSide(pl.team)) || { team: 'left' }).team;
  const rightTeamKey = (state.players.find(pl => !isLeftSide(pl.team)) || { team: 'right' }).team;

  if (state.phase === 'final') {
    return;
  }

  if (state.phase === 'intermission') {
    state.phaseTimer -= dt;
    for (const p of state.players) {
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    if (state.phaseTimer <= 0) {
      if (onIntermissionEnd) {
        onIntermissionEnd();
      } else {
        setupFaceoff(FACEOFF_DOTS.center);
      }
    }
    return;
  }

  const triggerGoalieWhistle = (goalie) => {
    const topSide = state.puck.y <= 50;
    const dot = isLeftSide(goalie.team)
      ? (topSide ? FACEOFF_DOTS.leftTop : FACEOFF_DOTS.leftBot)
      : (topSide ? FACEOFF_DOTS.rightTop : FACEOFF_DOTS.rightBot);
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
      const lC = state.players.find(p => isLeftSide(p.team) && p.role === 'C');
      const rC = state.players.find(p => !isLeftSide(p.team) && p.role === 'C');
      const lWeight = (lC.ratings.iq + lC.ratings.defense) * 0.75 + Math.random() * 115;
      const rWeight = (rC.ratings.iq + rC.ratings.defense) * 0.75 + Math.random() * 115;
      const winTeam = lWeight >= rWeight ? leftTeamKey : rightTeamKey;
      const winCenter = isLeftSide(winTeam) ? lC : rC;
      const dotName = (state.nextFaceoffDot && state.nextFaceoffDot.name) || 'Center Ice';
      const attackDir = getAttackDir(winTeam);

      if (state.sfx) state.sfx.stickTap();
      const drawRoll = Math.random();
      if (drawRoll < 0.36) {
        const winD = state.players.find(p => p.team === winTeam && p.role === 'D');
        const ang = Math.atan2(winD.y - state.puck.y, winD.x - state.puck.x) + (Math.random() - 0.5) * 0.16;
        const spd = 50 + Math.random() * 14;
        state.puck.vx = Math.cos(ang) * spd;
        state.puck.vy = Math.sin(ang) * spd;
        state.puck.lastTouchTeam = winTeam;
        state.puck.passTargetId = winD.id;
        state.puck.lastPasserId = winCenter.id;
        recordTeamTouch(state.puck, winCenter);
        lC.pickupCooldown = 0.38;
        rC.pickupCooldown = 0.38;
        onLog(`${winCenter.name} wins the draw cleanly back to ${winD.name} (${dotName})!`, winTeam);
      } else if (drawRoll < 0.72) {
        const winF = state.players.find(p => p.team === winTeam && p.role === 'F');
        const ang = Math.atan2(winF.y - state.puck.y, winF.x - state.puck.x) + (Math.random() - 0.5) * 0.18;
        const spd = 48 + Math.random() * 16;
        state.puck.vx = Math.cos(ang) * spd;
        state.puck.vy = Math.sin(ang) * spd;
        state.puck.lastTouchTeam = winTeam;
        state.puck.passTargetId = winF.id;
        state.puck.lastPasserId = winCenter.id;
        recordTeamTouch(state.puck, winCenter);
        lC.pickupCooldown = 0.38;
        rC.pickupCooldown = 0.38;
        onLog(`${winCenter.name} snaps the faceoff over to ${winF.name} on the wing!`, winTeam);
      } else if (drawRoll < 0.88) {
        const sideSign = Math.random() < 0.5 ? 1 : -1;
        const ang = (sideSign * Math.PI * 0.5) + (Math.random() - 0.5) * 1.1;
        const spd = 24 + Math.random() * 20;
        state.puck.vx = Math.cos(ang) * spd;
        state.puck.vy = Math.sin(ang) * spd;
        state.puck.lastTouchTeam = null;
        state.puck.passTargetId = null;
        state.puck.assistTeam = null;
        state.puck.assistChain = [];
        lC.pickupCooldown = 0.48;
        rC.pickupCooldown = 0.48;
        onLog(`Tie-up on the draw at ${dotName} — loose puck scrambles free!`, null);
      } else {
        const pushAng = (attackDir === 1 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.75;
        const spd = 30 + Math.random() * 14;
        state.puck.vx = Math.cos(pushAng) * spd;
        state.puck.vy = Math.sin(pushAng) * spd;
        state.puck.lastTouchTeam = winTeam;
        state.puck.passTargetId = winCenter.id;
        state.puck.lastPasserId = winCenter.id;
        recordTeamTouch(state.puck, winCenter);
        lC.pickupCooldown = isLeftSide(winTeam) ? 0.20 : 0.52;
        rC.pickupCooldown = !isLeftSide(winTeam) ? 0.20 : 0.52;
        onLog(`${winCenter.name} chips the faceoff forward past his man and bursts after it!`, winTeam);
      }

      for (const pl of state.players) {
        pl.routeTimer = 0;
      }
    }
    return;
  }

  if (state.phase === 'goal') {
    state.phaseTimer -= dt;
    const netDrag = Math.pow(0.012, dt);
    state.puck.x += state.puck.vx * dt;
    state.puck.y += state.puck.vy * dt;
    state.puck.vx *= netDrag;
    state.puck.vy *= netDrag;
    if (state.puck.x < 100) {
      state.puck.x = clamp(state.puck.x, 10.1, RINK.GOAL_LEFT_X - 0.15);
    } else {
      state.puck.x = clamp(state.puck.x, RINK.GOAL_RIGHT_X + 0.15, 189.9);
    }
    state.puck.y = clamp(state.puck.y, RINK.GOAL_Y_MIN + 0.7, RINK.GOAL_Y_MAX - 0.7);
    const skaterGlide = Math.pow(0.22, dt);
    for (const pl of state.players) {
      pl.vx *= skaterGlide;
      pl.vy *= skaterGlide;
      pl.x += pl.vx * dt;
      pl.y += pl.vy * dt;
      constrainCircleToRink(pl, 0.2);
      collideSkaterWithGoalExterior(pl);
    }
    if (state.phaseTimer <= 0) {
      if (state.pendingFinalAfterGoal) {
        state.pendingFinalAfterGoal = false;
        if (onGoalCelebrationEnd) {
          onGoalCelebrationEnd();
        } else {
          state.phase = 'final';
        }
      } else {
        setupFaceoff(FACEOFF_DOTS.center);
      }
    }
    return;
  }

  const clockRate = state.clockRate || 1;
  state.clock = Math.max(0, state.clock - dt * clockRate);
  if (state.clock <= 0) {
    if (onPeriodEnd) {
      onPeriodEnd();
    } else {
      state.clock = 300;
      onLog('New 5:00 3-on-3 period begins!', null, true);
      setupFaceoff(FACEOFF_DOTS.center);
    }
    return;
  }

  for (const p of state.players) {
    if (p.pickupCooldown > 0) p.pickupCooldown = Math.max(0, p.pickupCooldown - dt);
    if (p.checkCooldown > 0) p.checkCooldown = Math.max(0, p.checkCooldown - dt);
    if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
    if (p.hitAnimTimer > 0) p.hitAnimTimer = Math.max(0, p.hitAnimTimer - dt);
    if (p.slapFollowTimer > 0) p.slapFollowTimer = Math.max(0, p.slapFollowTimer - dt);
    if (p.saveTimer > 0) {
      p.saveTimer = Math.max(0, p.saveTimer - dt);
      if (p.saveTimer <= 0) p.saveType = null;
    }
    if (p.knockdownTimer > 0) {
      p.knockdownTimer = Math.max(0, p.knockdownTimer - dt);
      if (p.knockdownTimer <= 0) {
        p.aiTag = 'RECOVER';
        p.aiDetail = 'Back up on skates';
      }
    }
    if (p.justReceivedTimer > 0) p.justReceivedTimer = Math.max(0, p.justReceivedTimer - dt);
    if (p.lastFromTimer > 0) p.lastFromTimer = Math.max(0, p.lastFromTimer - dt);
    if (state.puck.owner === p) {
      p.holdTimer += dt;
    } else {
      p.holdTimer = 0;
      p.slapWindupTimer = 0;
    }
  }

  updateAIDecisions(state, dt, onLog, triggerGoalieWhistle);
  if (state.phase === 'whistle') return;

  for (const p of state.players) {
    if (p.knockdownTimer > 0) {
      const slideDrag = Math.pow(0.18, dt);
      p.vx *= slideDrag;
      p.vy *= slideDrag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      constrainCircleToRink(p, 0.35);
      collideSkaterWithGoalExterior(p);
      continue;
    }

    let navX = p.targetX;
    let navY = p.targetY;

    // Smooth bidirectional steering around Left & Right goal cages for behind-the-net plays & wraparounds!
    if (!p.isGoalie) {
      const midY = (p.y + navY) * 0.5;
      const postBypassY = (Math.abs(p.y - 50) > 2 ? p.y < 50 : midY < 50) ? 35.2 : 64.8;

      // Left net box: x in [9.0, 14.2], y in [42.9, 57.1]
      const straddlesLeftX = (p.x < 14.8 && navX > 13.5) || (p.x > 8.4 && navX < 9.6);
      if (straddlesLeftX && Math.abs(p.y - 50) < 11.2) {
        navY = postBypassY;
        navX = navX < p.x ? 7.2 : 16.5;
      }

      // Right net box: x in [185.8, 191.0], y in [42.9, 57.1]
      const straddlesRightX = (p.x > 185.2 && navX < 186.5) || (p.x < 191.6 && navX > 190.4);
      if (straddlesRightX && Math.abs(p.y - 50) < 11.2) {
        navY = postBypassY;
        navX = navX > p.x ? 192.8 : 183.5;
      }
    }

    const dx = navX - p.x;
    const dy = navY - p.y;
    const dist = Math.hypot(dx, dy);

    if (p.isGoalie) {
      const puckDist = Math.hypot(state.puck.x - p.x, state.puck.y - p.y);
      const shotIncoming = state.puck.isShot && state.puck.shotTeam !== p.team && puckDist < 28;
      const inButterfly = (p.saveTimer > 0 && p.saveType === 'butterfly') || shotIncoming;
      const inDesperation = p.saveTimer > 0.22 && (p.saveType === 'sprawl' || p.saveType === 'stack' || p.saveType === 'windmill');
      const stanceSpeedMult = inDesperation ? 0.24 : (inButterfly ? 0.52 : 1.0);
      const stanceAccelMult = inDesperation ? 0.35 : (inButterfly ? 0.62 : 1.0);

      // Direct linear ability scaling from goalie reflexes rating
      const reflexAbility = clamp((p.ratings.reflexes || 80) / 100, 0.25, 1.0);
      const maxGSpeed = 34.0 * reflexAbility * stanceSpeedMult;
      const wantSpeed = Math.min(maxGSpeed, dist * 9);
      const dvx = dist > 0.05 ? (dx / dist) * wantSpeed : 0;
      const dvy = dist > 0.05 ? (dy / dist) * wantSpeed : 0;
      p.vx = lerp(p.vx, dvx, clamp(dt * 12 * stanceAccelMult, 0, 1));
      p.vy = lerp(p.vy, dvy, clamp(dt * 12 * stanceAccelMult, 0, 1));
    } else {
      const windupGlide = p.slapWindupTimer > 0 ? 0.78 : (state.puck.owner === p ? 0.96 : 1.0);
      // Direct linear ability scaling from skater's rating
      const skateAbility = clamp(p.ratings.skating / 100, 0.25, 1.0);
      const maxSpeed = 42.0 * skateAbility * windupGlide;
      const accel = 6.8 * skateAbility * (p.style === 'elusive' ? 1.12 : 1.0);
      const arriveFactor = dist < 5.5 ? dist / 5.5 : 1;
      const desiredVx = dist > 0.1 ? (dx / dist) * maxSpeed * arriveFactor : 0;
      const desiredVy = dist > 0.1 ? (dy / dist) * maxSpeed * arriveFactor : 0;

      p.vx = lerp(p.vx, desiredVx, clamp(dt * accel, 0, 1));
      p.vy = lerp(p.vy, desiredVy, clamp(dt * accel, 0, 1));

      if (p.slapWindupTimer <= 0 && Math.hypot(p.vx, p.vy) > 2.2) {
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

  let carrier = state.puck.owner;
  if (carrier && !carrier.isGoalie && !(carrier.knockdownTimer > 0)) {
    const defenders = state.players.filter(p => p.team !== carrier.team && !p.isGoalie && !(p.knockdownTimer > 0));

    for (const def of defenders) {
      const dx = carrier.x - def.x;
      const dy = carrier.y - def.y;
      const d = Math.hypot(dx, dy);
      const defStyle = def.style || 'balanced';
      const carrierStyle = carrier.style || 'balanced';
      const isGrinder = defStyle === 'grinder';
      const isAggro = defStyle === 'aggressive';

      if (d <= carrier.r + def.r + 0.55 && d > 0.01 && (def.hitCooldown || 0) <= 0) {
        const nx = dx / d;
        const ny = dy / d;
        const defSpeed = Math.hypot(def.vx, def.vy);
        const alignCos = defSpeed > 1 ? (def.vx * nx + def.vy * ny) / defSpeed : 0;
        const closingSpeed = (def.vx - carrier.vx) * nx + (def.vy - carrier.vy) * ny;
        const minHitSpd = isGrinder ? 22.0 : (isAggro ? 24.0 : 26.0);
        const minClosing = isGrinder ? 31.5 : (isAggro ? 33.5 : 36.0);
        const minAlign = (isGrinder || isAggro) ? 0.89 : 0.92;

        if (defSpeed >= minHitSpd && alignCos >= minAlign && closingSpeed >= minClosing) {
          def.hitCooldown = isGrinder ? 10.5 : (isAggro ? 12.5 : 16.0);
          def.hitAnimTimer = 0.45;

          const defMass = (def.build && def.build.mass) || 1.0;
          const carrierMass = (carrier.build && carrier.build.mass) || 1.0;
          const massEdge = (defMass - carrierMass) * 0.14;
          const brawlerBonus = isGrinder ? 0.10 : (isAggro ? 0.06 : 0.0);

          const contactQuality = clamp((closingSpeed - 32) / 26, 0, 1) * clamp((alignCos - 0.88) / 0.12, 0, 1);
          const poise = carrier.ratings.skating * 0.55 + carrier.ratings.iq * 0.45;
          const skillEdge = (def.ratings.defense - poise) * 0.004;
          const windupVuln = carrier.slapWindupTimer > 0 ? 0.15 : 0;
          const bigHitProb = clamp(0.08 + contactQuality * 0.24 + skillEdge + massEdge + brawlerBonus + windupVuln, 0.03, 0.46);

          if (alignCos >= minAlign + 0.02 && closingSpeed >= minClosing + 1.5 && Math.random() < bigHitProb) {
            carrier.knockdownTimer = 1.35;
            carrier.pickupCooldown = 1.50;
            carrier.slapWindupTimer = 0;
            carrier.vx = nx * 29 + def.vx * 0.35;
            carrier.vy = ny * 29 + def.vy * 0.35;
            carrier.aiTag = 'FLATTENED!';
            carrier.aiDetail = `Checked hard onto the ice by ${def.name}!`;

            def.vx *= 0.35;
            def.vy *= 0.35;
            def.aiTag = 'BIG HIT!';
            def.aiDetail = `Delivered clean body check on ${carrier.name}!`;

            state.stats.steals[def.team]++;
            if (state.stats.hits) state.stats.hits[def.team]++;
            ensurePlayerGameStats(def).hits++;
            ensurePlayerGameStats(def).takeaways++;
            ensurePlayerGameStats(carrier).turnovers++;

            state.puck.owner = null;
            const popAng = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.45;
            state.puck.vx = Math.cos(popAng) * 40;
            state.puck.vy = Math.sin(popAng) * 40;
            state.puck.isShot = false;
            state.puck.isSlapshot = false;
            state.puck.passTargetId = null;

            const nearBoards = carrier.y < 14 || carrier.y > 86 || carrier.x < 18 || carrier.x > 182;
            if (state.sfx) state.sfx.bodyCheck(closingSpeed, nearBoards);
            const hitCall = nearBoards
              ? `CRUNCH! ${def.name} rattles the boards with a huge check on ${carrier.name}!`
              : `BOOM! ${def.name} levels ${carrier.name} with a clean open-ice body check!`;
            onLog(hitCall, def.team, true);
            carrier = null;
            break;
          } else {
            if (state.sfx) state.sfx.bump();
            carrier.vx += nx * 5.5;
            carrier.vy += ny * 5.5;
            def.vx *= 0.58;
            def.vy *= 0.58;
            def.checkCooldown = 1.2;
          }
        }
      }

      if (!carrier) break;
      const defAbility = clamp(def.ratings.defense / 100, 0.25, 1.0);
      const reach = 5.85 + 2.20 * defAbility;
      if (d < reach && def.checkCooldown <= 0) {
        def.checkCooldown = 1.35;

        const toDefAngle = Math.atan2(def.y - carrier.y, def.x - carrier.x);
        const angleDiff = Math.abs(Math.atan2(Math.sin(toDefAngle - carrier.facing), Math.cos(toDefAngle - carrier.facing)));
        const bodyShieldFactor = angleDiff > Math.PI * 0.58 ? 0.42 : 1.0;
        const windupFactor = carrier.slapWindupTimer > 0 ? 1.35 : 1.0;
        const elusiveFactor = carrierStyle === 'elusive' ? 0.82 : 1.0;

        const atkPoise = (carrier.ratings.skating + carrier.ratings.iq) * 0.5;
        const stealChance = clamp(0.16 + (def.ratings.defense - atkPoise) * 0.006, 0.04, 0.42) * bodyShieldFactor * windupFactor * elusiveFactor;

        if (Math.random() < stealChance) {
          const wasWindingUp = carrier.slapWindupTimer > 0;
          carrier.pickupCooldown = 0.72;
          carrier.slapWindupTimer = 0;
          state.stats.steals[def.team]++;
          ensurePlayerGameStats(def).takeaways++;
          ensurePlayerGameStats(carrier).turnovers++;
          if (state.sfx) state.sfx.stickTap();
          if (Math.random() < 0.65) {
            assignPuckTo(def, state);
            def.aiTag = 'STEAL!';
            def.aiDetail = `Stripped puck from ${carrier.name}!`;
            onLog(
              wasWindingUp
                ? `${def.name} strips ${carrier.name} mid-slapshot windup!`
                : `${def.name} poke-checks the puck away from ${carrier.name}!`,
              def.team
            );
          } else {
            state.puck.owner = null;
            const popAngle = Math.atan2(carrier.y - def.y, carrier.x - def.x) + (Math.random() - 0.5) * 1.3;
            state.puck.vx = Math.cos(popAngle) * 34;
            state.puck.vy = Math.sin(popAngle) * 34;
            state.puck.isShot = false;
            state.puck.isSlapshot = false;
            state.puck.passTargetId = null;
            onLog(`${def.name} knocks the puck loose from ${carrier.name}!`, def.team);
          }
          carrier = null;
          break;
        }
      }
    }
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

  const puck = state.puck;
  if (puck.owner) {
    const o = puck.owner;
    const reachScale = (o.build && o.build.reachScale) || 1.0;
    const stickDist = o.isGoalie ? o.r * 0.48 : (4.65 * reachScale);
    const handAng = o.isGoalie ? 0 : (o.hand === 'L' ? -0.17 : 0.17);
    puck.x = clamp(o.x + Math.cos(o.facing + handAng) * stickDist, RINK.PUCK_R + 0.5, RINK.W - RINK.PUCK_R - 0.5);
    puck.y = clamp(o.y + Math.sin(o.facing + handAng) * stickDist, RINK.PUCK_R + 0.5, RINK.H - RINK.PUCK_R - 0.5);
    puck.vx = o.vx;
    puck.vy = o.vy;
    const cSpeed = Math.hypot(o.vx, o.vy);
    puck.trail.push({ x: puck.x, y: puck.y, speed: cSpeed, isShot: false, isSlapshot: false });
    if (puck.trail.length > 10) puck.trail.shift();
    return;
  }

  const findAttackerForShot = (atkTeam) => {
    const byShooter = puck.lastShooterId && state.players.find(pl => pl.id === puck.lastShooterId && pl.team === atkTeam);
    if (byShooter) return byShooter;
    const byPasser = puck.lastPasserId && state.players.find(pl => pl.id === puck.lastPasserId && pl.team === atkTeam);
    if (byPasser) return byPasser;
    if (Array.isArray(puck.assistChain) && puck.assistTeam === atkTeam && puck.assistChain.length > 0) {
      const lastId = puck.assistChain[puck.assistChain.length - 1];
      const byChain = state.players.find(pl => pl.id === lastId && pl.team === atkTeam);
      if (byChain) return byChain;
    }
    return state.players.find(pl => !pl.isGoalie && pl.team === atkTeam) || null;
  };

  const creditGoalieAndShooterForGoal = (scoringTeamKey) => {
    const defGoalie = state.players.find(pl => pl.isGoalie && pl.team !== scoringTeamKey);
    if (!puck.sogCountedForShot) {
      state.stats.sog[scoringTeamKey]++;
      if (state.currentPeriodShots) state.currentPeriodShots[scoringTeamKey]++;
      const shooter = findAttackerForShot(scoringTeamKey);
      if (shooter) ensurePlayerGameStats(shooter).shots++;
      if (defGoalie) {
        const gs = ensurePlayerGameStats(defGoalie);
        gs.shotsAgainst++;
        gs.goalsAgainst++;
      }
      puck.sogCountedForShot = true;
    } else if (defGoalie) {
      const gs = ensurePlayerGameStats(defGoalie);
      if (gs.saves > 0) gs.saves--;
      gs.goalsAgainst++;
    }
  };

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

    if (prevX >= RINK.GOAL_LEFT_X - 0.4 && puck.x < RINK.GOAL_LEFT_X && puck.y > RINK.GOAL_Y_MIN + 0.45 && puck.y < RINK.GOAL_Y_MAX - 0.45) {
      creditGoalieAndShooterForGoal(rightTeamKey);
      onGoal(rightTeamKey);
      return;
    }
    if (prevX <= RINK.GOAL_RIGHT_X + 0.4 && puck.x > RINK.GOAL_RIGHT_X && puck.y > RINK.GOAL_Y_MIN + 0.45 && puck.y < RINK.GOAL_Y_MAX - 0.45) {
      creditGoalieAndShooterForGoal(leftTeamKey);
      onGoal(leftTeamKey);
      return;
    }

    collidePuckWithGoals(puck, prevX, prevY, onLog, state.sfx);
    constrainCircleToRink(puck, 0.76, RINK.PUCK_R);

    const puckSpeed = Math.hypot(puck.vx, puck.vy);
    for (const p of state.players) {
      if (p.pickupCooldown > 0 || p.knockdownTimer > 0) continue;

      if (p.isGoalie) {
        if (puck.beatGoalieId === p.id) continue;
        const reflexAbility = clamp((p.ratings.reflexes || 80) / 100, 0.25, 1.0);
        const reflexBonus = 1.95 * reflexAbility;
        // Modern butterfly flares lower leg pads horizontally along the ice, covering extra lateral net!
        const butterflyPadBonus = puck.isShot ? 0.32 : 0.15;
        const saveRadius = p.r + RINK.PUCK_R + 0.85 + reflexBonus + butterflyPadBonus;
        const d = Math.hypot(puck.x - p.x, puck.y - p.y);
        if (d < saveRadius) {
          const coreHit = d < p.r * 0.92;
          const slapPenalty = puck.isSlapshot ? 0.07 : 0.0;
          const saveProb = (coreHit
            ? clamp(0.84 + 0.14 * reflexAbility, 0.70, 0.98)
            : clamp(0.54 + 0.38 * reflexAbility - Math.max(0, puckSpeed - 85) * 0.0045, 0.24, 0.93)) - slapPenalty;

          if (Math.random() >= saveProb) {
            puck.beatGoalieId = p.id;
            continue;
          }

          const oppTeam = isLeftSide(p.team) ? rightTeamKey : leftTeamKey;
          if ((puck.isShot && puck.shotTeam === oppTeam && !puck.sogCountedForShot) ||
              (puck.lastTouchTeam === oppTeam && puckSpeed > 36 && !puck.sogCountedForShot)) {
            state.stats.sog[oppTeam]++;
            if (state.currentPeriodShots) state.currentPeriodShots[oppTeam]++;
            const shooter = findAttackerForShot(oppTeam);
            if (shooter) ensurePlayerGameStats(shooter).shots++;
            const gs = ensurePlayerGameStats(p);
            gs.shotsAgainst++;
            gs.saves++;
            puck.sogCountedForShot = true;
          }

          const rebAbility = clamp((p.ratings.reboundCtrl || 80) / 100, 0.25, 1.0);
          const rawHold = puckSpeed < 68
            ? clamp(0.94 * rebAbility + 0.04, 0.40, 0.90)
            : clamp(0.82 * rebAbility, 0.20, 0.80);
          const holdProb = puck.isSlapshot ? rawHold * 0.72 : rawHold;
          const wasSlap = Boolean(puck.isSlapshot);
          p.saveSide = puck.y >= p.y ? 1 : -1;

          const pDirX = puck.vx / Math.max(puckSpeed, 1);
          const pDirY = puck.vy / Math.max(puckSpeed, 1);
          const crossOff = Math.abs((p.x - puck.x) * pDirY - (p.y - puck.y) * pDirX);
          const goalieSlideSpeed = Math.hypot(p.vx, p.vy);
          const isDesperateStretch =
            puckSpeed > 82 &&
            ((goalieSlideSpeed > 6.5 && crossOff > 1.85) || d > saveRadius - 0.42);

          if (Math.random() < holdProb) {
            assignPuckTo(p, state);
            const roll = Math.random();
            if (isDesperateStretch && roll < 0.18) {
              const despRoll = Math.random();
              if (despRoll < 0.48) {
                p.saveType = 'windmill';
                p.saveTimer = 1.02;
                p.aiTag = 'WINDMILL SAVE!';
                onLog(`HIGHLIGHT REEL! ${p.name} drops into the full splits and flashes a dramatic windmill glove save!`, p.team, true);
              } else {
                p.saveType = 'sprawl';
                p.saveTimer = 1.00;
                p.aiTag = 'DIVING SAVE!';
                onLog(`DESPERATION SAVE! ${p.name} dives full-stretch across the crease to smother it!`, p.team, true);
              }
              if (onSignificantSave) {
                onSignificantSave({ goalie: p, saveType: p.saveType, held: true });
              }
            } else if (roll < 0.78) {
              p.saveType = 'butterfly';
              p.saveTimer = 0.95;
              p.aiTag = 'BUTTERFLY!';
              if (puckSpeed > 44) onLog(`Butterfly SAVE by ${p.name} — flares both pads horizontal to seal the ice!`, p.team);
            } else {
              p.saveType = 'glove';
              p.saveTimer = 0.85;
              p.aiTag = 'GLOVE SAVE!';
              if (puckSpeed > 44) onLog(`FLASHING GLOVE! ${p.name} snags the ${wasSlap ? 'slapshot' : 'shot'} out of mid-air!`, p.team);
            }
          } else {
            const cornerY = puck.y < 50 ? 15 : 85;
            const clearX = isLeftSide(p.team) ? 32 : 168;
            const rebAng = Math.atan2(cornerY - p.y, clearX - p.x);
            const rebSpeed = wasSlap ? 52 : 44;
            puck.vx = Math.cos(rebAng) * rebSpeed;
            puck.vy = Math.sin(rebAng) * rebSpeed;
            puck.isShot = false;
            puck.isSlapshot = false;
            p.pickupCooldown = 0.38;

            const roll = Math.random();
            if (isDesperateStretch && roll < 0.22) {
              const despRoll = Math.random();
              if (despRoll < 0.44) {
                p.saveType = 'stack';
                p.saveTimer = 0.98;
                p.aiTag = 'TWO-PAD STACK!';
                onLog(`WHAT A STOP! ${p.name} throws a dramatic two-pad stack across the goal mouth!`, p.team, true);
              } else if (despRoll < 0.76) {
                p.saveType = 'sprawl';
                p.saveTimer = 0.95;
                p.aiTag = 'DIVING STOP!';
                onLog(`DESPERATION LUNGE! ${p.name} dives flat across the crease to rob a sure goal!`, p.team, true);
              } else {
                p.saveType = 'windmill';
                p.saveTimer = 0.96;
                p.aiTag = 'FULL SPLITS!';
                onLog(`UNBELIEVABLE! ${p.name} kicks out into the full splits for a desperation pad stop!`, p.team, true);
              }
              if (onSignificantSave && (wasSlap || puckSpeed >= 96)) {
                onSignificantSave({ goalie: p, saveType: p.saveType, held: false });
              }
            } else if (roll < 0.66) {
              p.saveType = 'butterfly';
              p.saveTimer = 0.92;
              p.aiTag = 'BUTTERFLY!';
              onLog(`${p.name} drops into a wide butterfly and steers the rebound to the corner!`, p.team);
            } else if (roll < 0.84) {
              p.saveType = 'kick';
              p.saveTimer = 0.76;
              p.aiTag = 'KICK SAVE!';
              onLog(`Kick SAVE by ${p.name} — lower pad shoots out to rob the shooter!`, p.team);
            } else {
              p.saveType = 'blocker';
              p.saveTimer = 0.72;
              p.aiTag = 'BLOCKER SAVE';
              onLog(`Blocker SAVE by ${p.name} — deflected safely to the corner!`, p.team);
            }
          }
          if (puckSpeed > 26 && state.sfx) {
            state.sfx.save(p.saveType, puckSpeed, wasSlap);
          }
          return;
        }
      } else {
        const isOpponentPassOrShot = puck.lastTouchTeam && puck.lastTouchTeam !== p.team;
        const defAbility = clamp(p.ratings.defense / 100, 0.25, 1.0);
        const reach = isOpponentPassOrShot
          ? p.r + RINK.PUCK_R + 0.80 + 1.10 * defAbility
          : p.r + RINK.PUCK_R + 2.15;
        const d = Math.hypot(puck.x - p.x, puck.y - p.y);

        if (d < reach) {
          if (puck.isShot && puck.shotTeam !== p.team && puckSpeed > 82) {
            const defAng = Math.atan2(puck.y - p.y, puck.x - p.x) + (Math.random() - 0.5) * 0.8;
            puck.vx = Math.cos(defAng) * 32;
            puck.vy = Math.sin(defAng) * 32;
            puck.isShot = false;
            puck.isSlapshot = false;
            p.pickupCooldown = 0.35;
            p.aiTag = 'BLOCK!';
            if (state.sfx) state.sfx.save('blocker', puckSpeed, false);
            onLog(`${p.name} sacrifices the body to block the ${puckSpeed > 108 ? 'slapshot' : 'shot'}!`, p.team);
            return;
          }

          if (isOpponentPassOrShot && puckSpeed > 40) {
            const intProb = clamp(0.52 * defAbility, 0.10, 0.52);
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

  const finalSpeed = Math.hypot(puck.vx, puck.vy);
  puck.trail.push({
    x: puck.x,
    y: puck.y,
    speed: finalSpeed,
    isShot: Boolean(puck.isShot),
    isSlapshot: Boolean(puck.isSlapshot)
  });
  if (puck.trail.length > 18) puck.trail.shift();
}
