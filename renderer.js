// ============================================================================
// renderer.js — Top-Down Hockey Rink, Player Nameplates & AI Brain Overlay
// ============================================================================

import { RINK, getOpponentGoalX } from './ai.js';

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

  // 2. Rink Markings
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

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.62)';
  ctx.beginPath();
  ctx.moveTo(100, 0); ctx.lineTo(100, RINK.H);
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

  if (state.phase === 'goal') {
    const lampX = state.statusTeam === 'blue' ? 193.5 : 6.5;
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

  // 4. Puck Trail
  const puck = state.puck;
  for (let i = 0; i < puck.trail.length; i++) {
    const pt = puck.trail[i];
    const alpha = ((i + 1) / puck.trail.length) * 0.25;
    ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, RINK.PUCK_R * ((i + 1) / puck.trail.length), 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Players
  for (const p of state.players) {
    const isSelected = p.id === state.selectedId;
    const hasPuck = puck.owner === p;

    if (isSelected) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 1.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (hasPuck) {
      ctx.strokeStyle = p.isGoalie ? 'rgba(245, 158, 11, 0.95)' : 'rgba(16, 185, 129, 0.88)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stick indicator
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(p.facing + 0.5) * p.r * 0.7, p.y + Math.sin(p.facing + 0.5) * p.r * 0.7);
    ctx.lineTo(p.x + Math.cos(p.facing) * (p.r + 1.8), p.y + Math.sin(p.facing) * (p.r + 1.8));
    ctx.stroke();

    // Circle (gold trim for Captain)
    ctx.fillStyle = p.team === 'blue'
      ? (p.isGoalie ? '#1d4ed8' : '#2563eb')
      : (p.isGoalie ? '#b91c1c' : '#dc2626');
    ctx.strokeStyle = p.isCaptain ? '#fbbf24' : '#ffffff';
    ctx.lineWidth = p.isCaptain ? 0.95 : 0.7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const roleFont = Math.max(3.0, 12 / scale);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${roleFont.toFixed(2)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.role, p.x, p.y + 0.15);

    // Player Nameplate below circle
    const nameFont = Math.max(2.7, 12 / scale);
    ctx.font = `700 ${nameFont.toFixed(2)}px sans-serif`;
    const dispName = p.isCaptain ? `${p.name} (C)` : p.name;
    const ny = p.y + p.r + nameFont * 0.75 + 0.35;
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.lineWidth = 0.85;
    ctx.strokeText(dispName, p.x, ny);
    ctx.fillStyle = p.team === 'blue' ? '#1e3a8a' : '#7f1d1d';
    ctx.fillText(dispName, p.x, ny);

    // AI State Tag above circle
    if (state.showOverlay && (!p.isGoalie || hasPuck)) {
      const tagFont = Math.max(2.55, 12 / scale);
      ctx.font = `600 ${tagFont.toFixed(2)}px sans-serif`;
      const tw = ctx.measureText(p.aiTag).width + 2.2;
      const th = tagFont + 1.1;
      const tx = p.x - tw / 2;
      const ty = p.y - p.r - th - 1.1;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, th, 1.2);
      ctx.fill();
      ctx.fillStyle = hasPuck ? (p.isGoalie ? '#fcd34d' : '#6ee7b7') : '#f8fafc';
      ctx.fillText(p.aiTag, p.x, ty + th / 2 + 0.1);
    }
  }

  // 6. Puck
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.arc(puck.x, puck.y, RINK.PUCK_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  rinkPath(ctx);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawAIOverlay(ctx, state, scale) {
  const owner = state.puck.owner;
  for (const p of state.players) {
    if (p.isGoalie || p === owner) continue;
    if (Math.hypot(p.targetX - p.x, p.targetY - p.y) < 4) continue;
    ctx.save();
    ctx.setLineDash([1.4, 1.6]);
    ctx.strokeStyle = p.team === 'blue' ? 'rgba(37, 99, 235, 0.26)' : 'rgba(220, 38, 38, 0.26)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.targetX, p.targetY);
    ctx.stroke();
    ctx.fillStyle = p.team === 'blue' ? 'rgba(37, 99, 235, 0.30)' : 'rgba(220, 38, 38, 0.30)';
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
