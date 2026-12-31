// ============================================================================
// renderer.js — Top-Down Hockey Rink, Player Nameplates & AI Brain Overlay
// ============================================================================

import { RINK, TEAM_PALETTES, ensureMatchJerseys, getPlayerJerseyPalette, getOpponentGoalX, isLeftSide } from './ai.js';
import { getTeamLogoImage } from './logos.js';

function rinkPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(RINK.CORNER_R, 0);
  ctx.lineTo(RINK.W - RINK.CORNER_R, 0);
  ctx.arcTo(RINK.W, 0, RINK.W, RINK.CORNER_R, RINK.CORNER_R);
  ctx.lineTo(RINK.W, RINK.H - RINK.CORNER_R);
  ctx.arcTo(RINK.W, RINK.H, RINK.W - RINK.CORNER_R, RINK.H, RINK.CORNER_R);
  ctx.lineTo(RINK.CORNER_R, RINK.H);
  ctx.arcTo(0, RINK.H, 0, RINK.H - RINK.CORNER_R, RINK.CORNER_R);
  ctx.lineTo(0, RINK.CORNER_R);
  ctx.arcTo(0, 0, RINK.CORNER_R, 0, RINK.CORNER_R);
  ctx.closePath();
}

export function getRinkTransform(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const pad = Math.min(W, H) * 0.025;
  const scale = Math.min((W - pad * 2) / RINK.W, (H - pad * 2) / RINK.H);
  const ox = (W - RINK.W * scale) / 2;
  const oy = (H - RINK.H * scale) / 2;
  return { W, H, scale, ox, oy };
}

export function drawRinkAndPlayers(canvas, ctx, state) {
  ensureMatchJerseys(state);
  const { W, H, scale, ox, oy } = getRinkTransform(canvas);

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // 1. Ice Surface
  rinkPath(ctx);
  ctx.fillStyle = '#edf5fc';
  ctx.fill();
  ctx.save();
  ctx.clip();

  // 2. Rink Markings + Home Team Center-Ice Logo
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(RINK.GOAL_LEFT_X, 0); ctx.lineTo(RINK.GOAL_LEFT_X, RINK.H);
  ctx.moveTo(RINK.GOAL_RIGHT_X, 0); ctx.lineTo(RINK.GOAL_RIGHT_X, RINK.H);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(37, 99, 235, 0.52)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(72, 0); ctx.lineTo(72, RINK.H);
  ctx.moveTo(128, 0); ctx.lineTo(128, RINK.H);
  ctx.stroke();

  const homeTeamId = (state.matchup && state.matchup.right) || 'red';
  const homePal = TEAM_PALETTES[homeTeamId] || TEAM_PALETTES.red;
  const homeLogo = getTeamLogoImage(homeTeamId, homePal);
  const hasLogo = Boolean(homeLogo && homeLogo.complete && homeLogo.naturalWidth > 0);
  if (hasLogo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(100, 50, 14.2, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.72;
    ctx.drawImage(homeLogo, 100 - 11.2, 50 - 11.2, 22.4, 22.4);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.62)';
  ctx.beginPath();
  if (hasLogo) {
    ctx.moveTo(100, 0); ctx.lineTo(100, 35.5);
    ctx.moveTo(100, 64.5); ctx.lineTo(100, RINK.H);
  } else {
    ctx.moveTo(100, 0); ctx.lineTo(100, RINK.H);
  }
  ctx.stroke();

  // Faceoff Circles & Dots
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.45)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.arc(100, 50, 15, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
  for (const [fx, fy] of [[38, 28], [38, 72], [162, 28], [162, 72]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
    ctx.beginPath();
    ctx.arc(fx, fy, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.phase === 'faceoff' || state.phase === 'whistle') {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(state.nextFaceoffDot.x, state.nextFaceoffDot.y, 4.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(37, 99, 235, 0.75)';
  ctx.beginPath();
  ctx.arc(100, 50, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Goal Creases & Nets
  ctx.fillStyle = 'rgba(59, 130, 246, 0.24)';
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(RINK.GOAL_LEFT_X, 50, 6.8, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.arc(RINK.GOAL_RIGHT_X, 50, 6.8, Math.PI / 2, -Math.PI / 2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  if (state.phase === 'goal' && state.statusTeam) {
    const lampX = isLeftSide(state.statusTeam) ? 193.5 : 6.5;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.beginPath();
    ctx.arc(lampX, 50, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 0.85;
  ctx.fillRect(9.2, RINK.GOAL_Y_MIN, RINK.GOAL_LEFT_X - 9.2, RINK.GOAL_Y_MAX - RINK.GOAL_Y_MIN);
  ctx.strokeRect(9.2, RINK.GOAL_Y_MIN, RINK.GOAL_LEFT_X - 9.2, RINK.GOAL_Y_MAX - RINK.GOAL_Y_MIN);
  ctx.fillRect(RINK.GOAL_RIGHT_X, RINK.GOAL_Y_MIN, 190.8 - RINK.GOAL_RIGHT_X, RINK.GOAL_Y_MAX - RINK.GOAL_Y_MIN);
  ctx.strokeRect(RINK.GOAL_RIGHT_X, RINK.GOAL_Y_MIN, 190.8 - RINK.GOAL_RIGHT_X, RINK.GOAL_Y_MAX - RINK.GOAL_Y_MIN);

  // 3. AI Brain Overlay
  if (state.showOverlay) {
    drawAIOverlay(ctx, state, scale);
  }

  // 4. Grey Puck Trail
  const puck = state.puck;
  if (puck.trail.length >= 2) {
    for (let i = 1; i < puck.trail.length; i++) {
      const prev = puck.trail[i - 1];
      const pt = puck.trail[i];
      const frac = i / puck.trail.length;
      const alpha = frac * (puck.isSlapshot ? 0.65 : (puck.isShot ? 0.55 : 0.42));
      ctx.strokeStyle = `rgba(100, 116, 139, ${alpha})`;
      ctx.lineWidth = RINK.PUCK_R * (puck.isSlapshot ? 2.1 : 1.6) * frac;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
  }

  // 4b. Two Referees along top perimeter (or on ice during cutscenes)
  const refsToDraw = Array.isArray(state.referees) && state.referees.length > 0
    ? state.referees
    : (state.referee ? [state.referee] : []);
  if (refsToDraw.length > 0 && !state.isPreGame) {
    for (const ref of refsToDraw) {
      if (!ref) continue;
      const rx = ref.x || 100;
      const ry = ref.onIceCutscene ? (ref.y || 50) : Math.max(2.6, Math.min(10.0, ref.y || 4.0));
      ctx.save();
      ctx.fillStyle = ref.type === 'wizard' ? '#0ea5e9' : '#1e293b';
      ctx.strokeStyle = ref.armRaised ? '#f59e0b' : '#f8fafc';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(rx, ry, 2.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(2.2, 10 / scale).toFixed(2)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ref.type === 'wizard' ? '⚡' : 'R', rx, ry + 0.1);
      ctx.restore();
    }
  }

  // 5. Players
  for (const p of state.players) {
    if (p.practiceInactive || (p.penaltyState === 'box' && p.penaltyClock > 0)) continue;
    const isZapped = p.penaltyState === 'lightning' && p.penaltyClock > 0;
    const isSelected = p.id === state.selectedId;
    const hasPuck = puck.owner === p;
    const pal = getPlayerJerseyPalette(p, state);
    const drawR = (p.isGoalie && p.build && p.build.heightFt < 4.5) ? 2.90 : p.r;

    if (Array.isArray(p.shatterPieces) && p.shatterPieces.length > 0) {
      ctx.save();
      for (const sp of p.shatterPieces) {
        const pr = sp.part === 'torso' ? 1.85 : (sp.part === 'head' ? 1.25 : 0.95);
        ctx.fillStyle = sp.part === 'head' ? '#f3d4be' : (sp.part === 'stick' ? '#7c4a21' : pal.hex);
        ctx.strokeStyle = pal.secondaryHex || pal.strokeHex || '#0f172a';
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      const nameFont = Math.max(2.5, 11.0 / scale);
      ctx.font = `800 ${nameFont.toFixed(2)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#dc2626';
      ctx.fillText(`💥 #${p.num ?? ''} ${p.name} (SHATTERED)`, p.x, p.y + 4.4);
      ctx.restore();
      continue;
    }

    if ((p.healedBoostClock || 0) > 0) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, drawR + 1.55, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (isZapped) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 0.9;
      for (let k = 0; k < 5; k++) {
        const a1 = (k / 5) * Math.PI * 2 + (performance.now() * 0.015);
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a1) * (drawR + 0.4), p.y + Math.sin(a1) * (drawR + 0.4));
        ctx.lineTo(p.x + Math.cos(a1 + 0.35) * (drawR + 2.1), p.y + Math.sin(a1 + 0.35) * (drawR + 2.1));
        ctx.stroke();
      }
      ctx.restore();
    }

    if (isSelected) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, drawR + 1.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (p.slapWindupTimer > 0 && hasPuck) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(p.x, p.y, drawR + 1.25, 0, Math.PI * 2);
      ctx.stroke();
    } else if (hasPuck) {
      ctx.strokeStyle = p.isGoalie ? 'rgba(245, 158, 11, 0.95)' : 'rgba(16, 185, 129, 0.88)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(p.x, p.y, drawR + 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stick indicator (Left-handed 'L' vs Right-handed 'R' blade side + Forehand/Backhand shift!)
    const handSign = p.hand === 'L' ? -1 : 1;
    const handleSide = p.isGoalie ? 1 : (p.puckHandleSide ?? 1.0);
    const fx = Math.cos(p.facing || 0);
    const fy = Math.sin(p.facing || 0);
    const hipX = p.x + fx * (drawR * 0.28) + (-fy) * (drawR * 0.72 * handSign);
    const hipY = p.y + fy * (drawR * 0.28) + fx * (drawR * 0.72 * handSign);
    const stickFwd = drawR + (p.isBackskating ? 2.15 : 1.55);
    const bladeX = p.x + fx * stickFwd + (-fy) * (2.25 * handSign * handleSide);
    const bladeY = p.y + fy * stickFwd + fx * (2.25 * handSign * handleSide);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(bladeX, bladeY);
    ctx.stroke();

    // Circle (secondary color trim + gold trim for Captain, dimmed if knocked down)
    ctx.save();
    if (p.knockdownTimer > 0) ctx.globalAlpha = 0.58;
    ctx.fillStyle = p.isGoalie ? pal.goalieHex : pal.hex;
    ctx.strokeStyle = isZapped
      ? '#38bdf8'
      : (p.isCaptain ? ((p.teamId === 'yellow') ? '#0f172a' : '#fbbf24') : (pal.secondaryHex || pal.strokeHex));
    ctx.lineWidth = (p.isCaptain || isZapped) ? 1.0 : 0.85;
    ctx.beginPath();
    ctx.arc(p.x, p.y, drawR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const roleFont = Math.min(drawR * 1.05, Math.max(2.3, 11 / scale));
    ctx.fillStyle = pal.textHex;
    ctx.font = `bold ${roleFont.toFixed(2)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.num !== undefined ? String(p.num) : p.role, p.x, p.y + 0.15);

    // Pure black player nameplate underneath circle on ice (no background)
    const nameFont = Math.max(2.6, 11.5 / scale);
    ctx.font = `800 ${nameFont.toFixed(2)}px sans-serif`;
    const numPref = p.num !== undefined ? `#${p.num} ` : '';
    const dispName = `${numPref}${p.name}${p.isCaptain ? ' (C)' : ''}`;
    const ny = p.y + drawR + nameFont * 0.75 + 0.45;
    ctx.fillStyle = '#000000';
    ctx.fillText(dispName, p.x, ny);

    // Optional AI State Tag underneath name on ice
    const isHealed = (p.healedBoostClock || 0) > 0;
    const isVill = Boolean(p.isEmergencyVillager && (p.healingClock || 0) > 0);
    if (isZapped || isHealed || isVill || (state.showOverlay && (!p.isGoalie || hasPuck || p.saveTimer > 0))) {
      const tagFont = Math.max(2.15, 9.5 / scale);
      ctx.font = `700 ${tagFont.toFixed(2)}px sans-serif`;
      ctx.fillStyle = isZapped ? '#0284c7' : (isHealed ? '#047857' : (isVill ? '#7c2d12' : 'rgba(0, 0, 0, 0.68)'));
      const tagTxt = isZapped ? '⚡ ZAPPED!' : (isHealed ? '✨ 150% HEALED!' : (isVill ? '🌾 30 OVR SUB' : p.aiTag));
      ctx.fillText(tagTxt, p.x, ny + tagFont + 0.4);
    }
  }

  // 5b. Wizard Lightning Bolt Strike in 2D
  if (state.lightningBolt && state.lightningBolt.timer > 0) {
    const lb = state.lightningBolt;
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lb.fromX || 100, Math.max(2, lb.fromY || 4));
    ctx.lineTo((lb.fromX + lb.x) * 0.5 + (Math.random() - 0.5) * 6, (lb.fromY + lb.y) * 0.5 + (Math.random() - 0.5) * 6);
    ctx.lineTo(lb.x, lb.y);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Solid Black Puck (+ secondary half-ice warmup puck during Pre-Game Show)
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(puck.x, puck.y, RINK.PUCK_R, 0, Math.PI * 2);
  ctx.fill();
  if (state.extraWarmupPuck) {
    ctx.beginPath();
    ctx.arc(state.extraWarmupPuck.x, state.extraWarmupPuck.y, RINK.PUCK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Draw off-ice Center Penalty Boxes above top boards in 2D Tactical View
  const boxPlayers = state.players.filter(p => p.penaltyState === 'box' && p.penaltyClock > 0);
  if (boxPlayers.length > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 0.7;
    ctx.fillRect(88, 0.5, 24, 5.2);
    ctx.strokeRect(88, 0.5, 24, 5.2);
    ctx.fillStyle = '#fbbf24';
    ctx.font = `bold ${Math.max(2.1, 9.5 / scale).toFixed(2)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`SIN BIN: ${boxPlayers.map(b => b.name).join(', ')}`, 100, 3.8);
    ctx.restore();
  }

  rinkPath(ctx);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawAIOverlay(ctx, state, scale) {
  const owner = state.puck.owner;
  for (const p of state.players) {
    if (p.practiceInactive || p.isGoalie || p === owner || (p.penaltyState && p.penaltyClock > 0)) continue;
    if (Math.hypot(p.targetX - p.x, p.targetY - p.y) < 4) continue;
    const pal = getPlayerJerseyPalette(p, state);
    ctx.save();
    ctx.setLineDash([1.4, 1.6]);
    ctx.strokeStyle = pal.lineRgba;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.targetX, p.targetY);
    ctx.stroke();
    ctx.fillStyle = pal.lineRgba;
    ctx.beginPath();
    ctx.arc(p.targetX, p.targetY, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (owner && !owner.isGoalie && owner.debugScores) {
    for (const opt of (owner.debugScores.passOptions || [])) {
      const tm = opt.target;
      ctx.save();
      ctx.setLineDash([2.0, 1.5]);
      ctx.lineWidth = opt.score >= 52 && !opt.blocked ? 0.9 : 0.6;
      ctx.strokeStyle = opt.blocked
        ? 'rgba(239, 68, 68, 0.50)'
        : (opt.score >= 52 ? 'rgba(16, 185, 129, 0.82)' : 'rgba(100, 116, 139, 0.42)');
      ctx.beginPath();
      ctx.moveTo(owner.x, owner.y);
      ctx.lineTo(tm.x, tm.y);
      ctx.stroke();

      const mx = (owner.x + tm.x) / 2;
      const my = (owner.y + tm.y) / 2;
      const lblFont = Math.max(2.6, 12 / scale);
      ctx.font = `bold ${lblFont.toFixed(2)}px sans-serif`;
      const lbl = `P:${opt.score}`;
      const lw = ctx.measureText(lbl).width + 2.0;
      const lh = lblFont + 1.0;
      ctx.fillStyle = opt.blocked ? 'rgba(185, 28, 28, 0.85)' : 'rgba(5, 150, 105, 0.88)';
      ctx.beginPath();
      ctx.roundRect(mx - lw / 2, my - lh / 2, lw, lh, 1.0);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, mx, my + 0.1);
      ctx.restore();
    }
    if (owner.debugScores.shoot > 20) {
      const gx = getOpponentGoalX(owner.team);
      ctx.save();
      ctx.setLineDash([1.2, 1.2]);
      ctx.strokeStyle = owner.debugScores.shoot >= 52 ? 'rgba(239, 68, 68, 0.78)' : 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(owner.x, owner.y);
      ctx.lineTo(gx, 50);
      ctx.stroke();
      ctx.restore();
    }
  }
}
