// ============================================================================
// embed_widget.js — Direct DOM / Shadow-DOM Mountable 3D & 2D Hockey Simulator
// ============================================================================
// Allows external apps (such as `MEHL`) to mount the full 3D/2D Hockey Simulator
// directly into a `<div>` in their own page WITHOUT an `<iframe>`!
// Eliminates all sandboxed-preview `frame-src` / nested-iframe restrictions while
// keeping 100% of game physics, AI, 3D models, sound, and UI inside this repo.

import {
  RINK,
  FACEOFF_DOTS,
  TEAM_ORDER,
  TEAM_PALETTES,
  DEFAULT_TEAMS,
  PLAYER_STYLE_LABELS,
  resolvePlayerTraits,
  resolvePlayerNumber,
  resolvePlayerSkills,
  syncRatingsFromSkills,
  getEffectiveSkill,
  isPlayerPenalized,
  isPlayerShatteredOnIce,
  isPlayerUnavailable,
  isLeftSide
} from './ai.js';
import {
  stepSimulation,
  ensurePlayerGameStats,
  ensureMatchReferee,
  applyPenaltyFaceoffOverrides,
  releasePowerPlayPenaltyOnGoal,
  initGoalCelebrationState,
  clearGoalCelebrationState,
  callMinorPenalty,
  activateEmergencyVillagerSub,
  resolveBigBenStoppageCleanup,
  resolveRingDudesStoppageCleanup,
  triggerCleanShatterHit,
  LIVE_BROADCAST_PACE
} from './physics.js';
import { drawRinkAndPlayers, getRinkTransform } from './renderer.js';
import { HockeyAudioEngine } from './audio.js';
import { CommentaryDirector } from './commentary.js';
import { InstantReplayController } from './replay.js';
import { CutsceneController } from './cutscenes.js';
import { PreGameShowController, renderPreGameCardHtml } from './pregame.js';
import { getTeamLogoSrc, getTeamLogoImage, onLogoLoaded, registerTeamLogoOverrides } from './logos.js';
import { HockeyRenderer3D } from './renderer3d.js';
import {
  MEHL_FRANCHISE_ORDER,
  ALL_FRANCHISE_ORDER,
  normalizeMatchupInput,
  normalizeTeamSpec,
  formatClockMMSS,
  getPeriodLabel,
  getShortPeriodCode,
  recordGoalWithAssists,
  buildMEHLGameResult
} from './mehl_bridge.js';

function scopeCssForShadow(raw) {
  return String(raw || '')
    .replace(/:root\s*\{/, ':host {')
    .replace(/\bbody\s*\{/, '.hsim-shell {');
}

let cachedCssText = null;
async function loadWidgetCssText() {
  if (cachedCssText) return cachedCssText;
  if (typeof globalThis !== 'undefined' && globalThis.__HOCKEY_SIM_INLINE_CSS__) {
    cachedCssText = scopeCssForShadow(globalThis.__HOCKEY_SIM_INLINE_CSS__);
    return cachedCssText;
  }
  try {
    if (typeof import.meta !== 'undefined' && import.meta.url && /^https?:|^file:/i.test(import.meta.url)) {
      const cssUrl = new URL('./style.css', import.meta.url).href;
      const res = await fetch(cssUrl);
      if (res.ok) {
        cachedCssText = scopeCssForShadow(await res.text());
        return cachedCssText;
      }
    }
  } catch (_) {}
  return `:host { display: block; color: #f8fafc; background: #0f172a; }`;
}

export async function mountHockeySimulatorWidget(hostEl, options = {}) {
  if (options.logosMap) {
    registerTeamLogoOverrides(options.logosMap);
  }
  const onGameComplete = typeof options.onGameComplete === 'function' ? options.onGameComplete : null;
  const shadow = hostEl.shadowRoot || hostEl.attachShadow({ mode: 'open' });
  const cssText = await loadWidgetCssText();

  shadow.innerHTML = `
    <style>
      ${cssText}
      :host {
        display: block;
        width: 100%;
      }
      .hsim-shell {
        padding: 14px;
        background: var(--bg, #0f172a);
        color: var(--text, #f8fafc);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        user-select: none;
        border-radius: 12px;
      }
      .hsim-shell .container {
        max-width: 100%;
      }
      .modal-backdrop {
        position: fixed;
      }
    </style>
    <div class="hsim-shell">
      <div class="container">
        <header class="card">
          <div class="scoreboard-grid">
            <div class="team-side left">
              <div style="display:flex; align-items:center; gap:10px">
                <img id="crestLeft" class="team-crest-sm" alt="Away Crest" />
                <div>
                  <div class="team-title-row">
                    <span id="dotLeft" class="team-dot" style="background:#dc2626"></span>
                    <span id="labelTeamLeft" class="game-team-label">AWAY</span>
                    <span class="venue-tag">AWAY</span>
                  </div>
                  <div id="rosterSubLeft" class="roster-sub">Loading lineup...</div>
                  <div class="sog-text">SOG: <strong id="sogLeft" style="color:#f8fafc">0</strong></div>
                </div>
              </div>
              <div id="scoreLeft" class="score-num">0</div>
            </div>

            <div class="clock-box">
              <div id="mehlSeriesBanner" class="venue-tag hidden" style="margin-bottom:3px; background:rgba(56,189,248,0.16); color:#bae6fd"></div>
              <div id="periodBadge" class="period-badge">1ST PERIOD</div>
              <div id="clockDisplay" class="clock-time">20:00</div>
              <div id="phaseDisplay" class="status-pill">CENTER FACEOFF</div>
              <div id="penaltyBanner" class="penalty-banner hidden"></div>
              <div id="refereeBadge" class="referee-pill"></div>
              <div id="periodSplits" class="period-splits-line"></div>
            </div>

            <div class="team-side right">
              <div id="scoreRight" class="score-num">0</div>
              <div style="display:flex; align-items:center; gap:10px; justify-content:flex-end">
                <div style="text-align:right">
                  <div class="team-title-row" style="justify-content:flex-end">
                    <span class="venue-tag" style="background:rgba(251,191,36,0.16); color:#fde68a">HOME</span>
                    <span id="labelTeamRight" class="game-team-label">HOME</span>
                    <span id="dotRight" class="team-dot" style="background:#2563eb"></span>
                  </div>
                  <div id="rosterSubRight" class="roster-sub">Loading lineup...</div>
                  <div class="sog-text">SOG: <strong id="sogRight" style="color:#f8fafc">0</strong></div>
                </div>
                <img id="crestRight" class="team-crest-sm" alt="Home Crest" />
              </div>
            </div>
          </div>

          <div class="control-strip">
            <div class="control-group">
              <button id="btnPlayPause" class="btn-primary">Pause</button>
              <div class="speed-group" title="Camera &amp; Render Mode">
                <button data-view="broadcast" class="view-btn active">3D Broadcast</button>
                <button data-view="action" class="view-btn">3D Action</button>
                <button data-view="orbit" class="view-btn">3D Free Cam</button>
                <button data-view="2d" class="view-btn">2D Classic</button>
              </div>
              <button id="btnActionZoom" class="hidden" title="Toggle 3D Action Camera Zoom Level (Standard / Close)">Action Zoom: Standard</button>
              <div class="speed-group" title="Simulation Speed (1x = Real TV Broadcast Pace)">
                <button data-speed="0.5" class="speed-btn" title="0.5x Slow-Motion Replay">0.5x</button>
                <button data-speed="0.8" class="speed-btn" title="0.8x Relaxed TV Pace">0.8x</button>
                <button data-speed="1" class="speed-btn active" title="1x Real TV Broadcast Pace">1x</button>
                <button data-speed="1.3" class="speed-btn" title="1.3x Brisk Pace">1.3x</button>
                <button data-speed="2" class="speed-btn" title="2x Fast-Forward">2x</button>
                <button data-speed="4" class="speed-btn" title="4x Rapid Sim">4x</button>
              </div>
              <button id="btnSimToEnd" title="Simulate remaining periods immediately to Final Box Score">Sim to Final</button>
              <button id="btnShowBoxScore" class="btn-success hidden">Box Score &amp; Log</button>
              <select id="qualitySelect" title="3D Graphics Preset">
                <option value="ultra">GFX: Ultra</option>
                <option value="high" selected>GFX: High</option>
                <option value="balanced">GFX: Balanced</option>
                <option value="performance">GFX: Fast</option>
              </select>
              <button id="btnSound" title="Toggle Arena &amp; Ice Sound Effects">Sound: On</button>
              <button id="btnBooth" title="Cycle Two-Announcer Broadcast Booth (Voice / Captions / Off)">Booth: Voice</button>
              <button id="btnPreGame" title="Toggle Pre-Game Warmups, Coaches &amp; Player Spotlight Broadcast">Pre-Game: On</button>
              <button id="btnReplays" title="Toggle Automatic 0.5x Instant Replays on Goals &amp; Huge Saves">Replays: On</button>
              <button id="btnCutscenes" title="Toggle On-Ice Drama Cutscenes (Penalty Anger, Scrums &amp; Frustration)">Cutscenes: On</button>
              <button id="btnCraziness" title="Cycle Craziness (0 = Regular Penalties Only • 1 = +10-Min Majors &amp; Shatter/Healing • 2 = +Big Ben &amp; RingDudes)">Craziness: 2 (Full)</button>
              <select id="shotModelSelect" title="Shooting &amp; Goaltending Engine (3D Physics Silhouette vs Classic)">
                <option value="physics" selected>Shots: Physics 3D</option>
                <option value="classic">Shots: Classic</option>
              </select>
              <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer">
                <input id="chkOverlay" type="checkbox" checked />
                <span>AI Brain Overlay</span>
              </label>
            </div>

            <div class="control-group">
              <span style="color:#94a3b8">
                Passes: <strong id="passesStat" style="color:#f8fafc">0 - 0</strong>
                &nbsp;&bull;&nbsp;
                Takeaways: <strong id="stealsStat" style="color:#f8fafc">0 - 0</strong>
                &nbsp;&bull;&nbsp;
                Hits: <strong id="hitsStat" style="color:#f8fafc">0 - 0</strong>
              </span>
            </div>
          </div>
        </header>

        <section class="card card-pad">
          <div id="canvasWrap" class="rink-wrap">
            <div id="threeMount" class="three-mount"></div>
            <canvas id="rinkCanvas" class="hidden-view"></canvas>
            <div id="pregameHud" class="pregame-hud hidden">
              <div class="pregame-topbar">
                <div class="pregame-live-pill">
                  <span class="pregame-dot"></span>
                  <span>PRE-GAME SHOW</span>
                  <span id="pregameChapterTag" class="pregame-chapter-tag">CHAPTER 1/6 &bull; ARENA WARMUPS</span>
                  <span id="pregameStepDots" class="pregame-step-dots"></span>
                </div>
                <div class="pregame-actions">
                  <button id="btnPregameNext" type="button" title="Jump to Next Pre-Game Spotlight">Next &#9656;</button>
                  <button id="btnPregameSkip" type="button" title="Skip Pre-Game Warmups to Opening Faceoff (Esc)">Skip Warmup &#9197;</button>
                </div>
              </div>
              <div id="pregameLowerThird" class="pregame-lower-third"></div>
            </div>
            <div id="replayHud" class="replay-hud hidden">
              <div class="replay-badge">
                <span class="replay-dot"></span>
                <span>INSTANT REPLAY (0.5x)</span>
                <span style="color:#94a3b8">&bull;</span>
                <span id="replayEventTitle">GOAL</span>
                <span id="replayAngleTag" class="replay-angle-tag">ANGLE 1/2 &bull; SLOT CAM</span>
              </div>
              <div class="replay-actions">
                <button id="btnReplayNextAngle" type="button" title="Switch to Second Replay Angle">Next Angle &#9656;</button>
                <button id="btnReplaySkip" type="button" title="Skip Instant Replay (Esc)">Skip Replay &#9197;</button>
              </div>
            </div>
            <div id="cutsceneHud" class="cutscene-hud hidden">
              <div>
                <div id="cutsceneKicker" class="cutscene-kicker">ON-ICE REACTION</div>
                <div id="cutsceneTitle" class="cutscene-title"></div>
              </div>
              <button id="btnCutsceneSkip" type="button" class="cutscene-skip-btn" title="Skip Cutscene (Esc)">Skip Cutscene &#9197;</button>
            </div>
            <div id="camHintBadge" class="cam-hint-badge hidden-view">Drag to rotate 360° &bull; Scroll to zoom &bull; Right-drag to pan</div>
          </div>
          <div id="boothTicker" class="booth-ticker hidden">
            <span id="boothSpeakerPill" class="booth-speaker-pill" style="color:#38bdf8; border-color:rgba(56,189,248,0.45)">
              <span id="boothDot" class="booth-dot" style="background:#38bdf8"></span>
              <span id="boothSpeakerName">HALBARAD &bull; PLAY-BY-PLAY</span>
            </span>
            <span id="boothText" class="booth-text"></span>
          </div>
          <div class="rink-footer">
            <span>Click any player on the ice to inspect live AI decisions &amp; stats &bull; Home Team logo painted at Center Ice</span>
            <span id="faceoffSpotLabel">Faceoff Spot: Center Ice</span>
          </div>
        </section>

        <section class="bottom-grid">
          <div class="card card-pad">
            <div class="inspector-head">
              <div style="display:flex; align-items:center; gap:10px">
                <span id="selBadge" class="role-badge" style="background:#2563eb">C</span>
                <div>
                  <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap">
                    <strong id="selNameLabel" style="font-size:0.95rem">Captain</strong>
                    <span id="selRoleSubtitle" style="font-size:0.78rem; color:#94a3b8">— Captain</span>
                  </div>
                  <div id="selActionText" style="font-size:0.78rem; color:#94a3b8; margin-top:3px">State: Evaluating ice...</div>
                  <div id="selTraitSummary" style="font-size:0.74rem; color:#fbbf24; margin-top:3px; font-weight:600">Shoots: R • Balanced Two-Way • Def: MAN</div>
                  <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; align-items:center">
                    <select id="selHandSelect" title="Stick Handedness (Left / Right)" style="font-size:0.74rem; padding:3px 6px">
                      <option value="L">Shoots: Left (L)</option>
                      <option value="R">Shoots: Right (R)</option>
                    </select>
                    <select id="selStyleSelect" title="Player AI Style Archetype" style="font-size:0.74rem; padding:3px 6px">
                      <option value="sniper">Style: Sniper (Corner-Picker)</option>
                      <option value="playmaker">Style: Strategic Playmaker</option>
                      <option value="grinder">Style: Bang &amp; Crash</option>
                      <option value="aggressive">Style: Aggressive Power</option>
                      <option value="elusive">Style: Elusive Skater</option>
                      <option value="balanced">Style: Balanced Two-Way</option>
                    </select>
                    <select id="selDefModeSelect" title="Team Defensive Scheme" style="font-size:0.74rem; padding:3px 6px">
                      <option value="auto">Team Def: Hybrid (Auto)</option>
                      <option value="man">Team Def: Man-to-Man</option>
                      <option value="zone">Team Def: 1-2 Zone</option>
                    </select>
                  </div>
                </div>
              </div>
              <div id="rosterPills" class="pills"></div>
            </div>

            <div class="utility-box">
              <div style="display:flex; justify-content:space-between">
                <h2 style="font-size:0.8rem; margin:0; font-weight:600">Live Utility AI Scores (Puck-Carrier Decision Engine)</h2>
                <span id="selPossessionTag" style="color:#94a3b8">Off-Puck</span>
              </div>
              <div class="utility-bars">
                <div>
                  <div style="display:flex; justify-content:space-between">
                    <span style="color:#94a3b8">Shoot Utility</span>
                    <strong id="valUtilShoot">0</strong>
                  </div>
                  <div class="bar-track"><div id="barUtilShoot" class="bar-fill" style="width:0%; background:#ef4444"></div></div>
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between">
                    <span style="color:#94a3b8">Best Pass Utility</span>
                    <strong id="valUtilPass">0</strong>
                  </div>
                  <div class="bar-track"><div id="barUtilPass" class="bar-fill" style="width:0%; background:#10b981"></div></div>
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between">
                    <span style="color:#94a3b8">Skate / Carry</span>
                    <strong id="valUtilCarry">0</strong>
                  </div>
                  <div class="bar-track"><div id="barUtilCarry" class="bar-fill" style="width:0%; background:#3b82f6"></div></div>
                </div>
              </div>
            </div>

            <div id="selSkillsGrid" class="skills-chip-grid"></div>
          </div>

          <div class="card card-pad">
            <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:8px; margin-bottom:8px; border-bottom:1px solid #334155">
              <strong style="font-size:0.9rem">Emergent Play-by-Play Feed</strong>
            </div>
            <div id="pbpFeed" class="pbp-feed"></div>
          </div>
        </section>
      </div>

      <div id="boxScoreModal" class="modal-backdrop hidden">
        <div class="modal-card">
          <div class="boxscore-header">
            <div style="display:flex; align-items:center; gap:10px">
              <img id="boxCrestAway" class="team-crest-lg" style="width:52px; height:52px" alt="Away Crest" />
              <div>
                <div class="venue-tag">AWAY</div>
                <div id="boxNameAway" style="font-weight:900; font-size:1.05rem; margin-top:2px">AWAY</div>
                <div id="boxSogAway" style="font-size:0.76rem; color:#94a3b8">SOG: 0</div>
              </div>
            </div>

            <div style="text-align:center">
              <div id="boxFinalBadge" class="period-badge" style="font-size:0.82rem">FINAL</div>
              <div id="boxFinalScore" style="font-size:2.1rem; font-weight:900; font-family:monospace">0 - 0</div>
              <div id="boxGwgNote" style="font-size:0.74rem; color:#94a3b8; margin-top:2px"></div>
            </div>

            <div style="display:flex; align-items:center; gap:10px; justify-content:flex-end; text-align:right">
              <div>
                <div class="venue-tag" style="background:rgba(251,191,36,0.16); color:#fde68a">HOME</div>
                <div id="boxNameHome" style="font-weight:900; font-size:1.05rem; margin-top:2px">HOME</div>
                <div id="boxSogHome" style="font-size:0.76rem; color:#94a3b8">SOG: 0</div>
              </div>
              <img id="boxCrestHome" class="team-crest-lg" style="width:52px; height:52px" alt="Home Crest" />
            </div>
          </div>

          <div id="boxStarsStrip" class="stars-strip"></div>

          <div style="margin-top:10px">
            <strong style="font-size:0.82rem; color:#cbd5e1">Period-by-Period Summary</strong>
            <table id="boxPeriodTable" class="box-table"></table>
          </div>

          <div style="margin-top:14px">
            <strong style="font-size:0.82rem; color:#cbd5e1">Scoring Summary (Goals &amp; Assists)</strong>
            <div id="boxScoringList" style="margin-top:6px; font-size:0.79rem; color:#cbd5e1; max-height:145px; overflow-y:auto"></div>
          </div>

          <div class="drawer-grid" style="margin-top:14px">
            <div>
              <strong id="boxRosterTitleAway" style="font-size:0.82rem; color:#cbd5e1">Away Box Score</strong>
              <table id="boxPlayersAway" class="box-table"></table>
            </div>
            <div>
              <strong id="boxRosterTitleHome" style="font-size:0.82rem; color:#cbd5e1">Home Box Score</strong>
              <table id="boxPlayersHome" class="box-table"></table>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-top:18px; padding-top:12px; border-top:1px solid #334155">
            <div style="display:flex; flex-wrap:wrap; gap:8px">
              <button id="btnCopyNotebookLog" class="btn-primary">Copy Log for NotebookLM</button>
              <span id="copyResultStatus" style="font-size:0.75rem; color:#10b981; align-self:center"></span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px">
              <button id="btnCloseBoxModal" class="btn-success">Close Box Score</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = id => shadow.getElementById(id);
  const sfx = new HockeyAudioEngine();
  let isFastSimming = false;
  const commentary = new CommentaryDirector({
    sfx,
    ttsEndpoint: options.ttsEndpoint || '/api/tts',
    onSubtitle: line => {
      const ticker = $('boothTicker');
      if (!ticker) return;
      if (!line || !line.text) {
        ticker.classList.add('hidden');
        return;
      }
      ticker.classList.remove('hidden');
      ticker.style.borderColor = line.speaker === 'color' ? 'rgba(251, 191, 36, 0.36)' : 'rgba(56, 189, 248, 0.36)';
      const pill = $('boothSpeakerPill');
      const dot = $('boothDot');
      pill.style.color = line.color;
      pill.style.borderColor = line.speaker === 'color' ? 'rgba(251, 191, 36, 0.45)' : 'rgba(56, 189, 248, 0.45)';
      dot.style.background = line.color;
      $('boothSpeakerName').textContent = `${line.name} • ${line.badge}`;
      $('boothText').textContent = line.text;
    }
  });
  function launchStretcherAndVillagerForVictim(vic, metaOverride = null) {
    resolveRingDudesStoppageCleanup(state, onLog);
    const meta = metaOverride || (vic && vic.shatteredMeta) || state.bigBenCrashMeta || {};
    if (meta.isBigBen || (vic && (vic.isBigBenStoppage || vic.shatteredByBigBen))) {
      resolveBigBenStoppageCleanup(state, onLog);
      updateHeaderVisuals();
      renderInspectorPills();
      updateInspectorHeader();
      updateUI(true);
      return false;
    }
    if (!vic) return false;
    const finishVillagerSwap = () => {
      if (isPlayerShatteredOnIce(vic)) {
        activateEmergencyVillagerSub(state, vic, onLog);
        updateHeaderVisuals();
        renderInspectorPills();
        updateInspectorHeader();
        updateUI(true);
      }
    };
    if (isFastSimming || !visible) {
      finishVillagerSwap();
      return false;
    }
    commentary.onShatterEvent(state, { stage: 'stretcher_and_villager', meta });
    const didCut = cutscenes.trigger(state, {
      kind: 'stretcher_healing',
      victim: vic,
      meta,
      onFinish: finishVillagerSwap
    });
    if (!didCut) finishVillagerSwap();
    return didCut;
  }

  const replay = new InstantReplayController({
    onHudChange: hud => {
      const wrap = $('replayHud');
      if (!wrap) return;
      if (!hud) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      $('replayEventTitle').textContent = hud.title;
      $('replayAngleTag').textContent = hud.angleLabel;
      $('btnReplayNextAngle').classList.toggle('hidden', !hud.hasNextAngle);
    },
    onAngle2Start: meta => commentary.onReplayAngle2(meta),
    onReplayComplete: rep => {
      if (rep && rep.kind === 'clean_shatter_hit') {
        const rMeta = rep.shatterMeta || state.bigBenCrashMeta;
        if (rMeta && rMeta.isBigBen) {
          launchStretcherAndVillagerForVictim({ isBigBenStoppage: true }, rMeta);
          return;
        }
        const vic = state.players.find(pl => pl.id === rep.shatterVictimId || isPlayerShatteredOnIce(pl));
        if (vic) {
          launchStretcherAndVillagerForVictim(vic, rep.shatterMeta || vic.shatteredMeta);
        }
        return;
      }
      if (rep && rep.kind === 'goal' && !isFastSimming && visible && !state.pendingFinalAfterGoal && !state.players.some(pl => isPlayerShatteredOnIce(pl))) {
        const roll = Math.random();
        if (roll < 0.28) {
          cutscenes.trigger(state, { kind: 'coach_upset', coachSide: rep.goalSide, reasonKind: 'goal' });
        } else if (roll < 0.46) {
          const awayScoredGoal = rep.scoringSide ? isLeftSide(rep.scoringSide) : rep.goalSide === 'right';
          cutscenes.trigger(state, {
            kind: 'fan_reaction',
            mood: awayScoredGoal ? 'away_goal' : 'home_goal',
            postGoal: true
          });
        }
      }
    }
  });
  const cutscenes = new CutsceneController({
    commentary,
    onHudChange: hud => {
      const wrap = $('cutsceneHud');
      if (!wrap) return;
      if (!hud) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      $('cutsceneKicker').textContent = hud.kicker;
      $('cutsceneTitle').textContent = hud.title;
    }
  });
  const pregame = new PreGameShowController({
    commentary,
    onHudChange: hud => {
      const wrap = $('pregameHud');
      if (!wrap) return;
      if (!hud) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      $('pregameChapterTag').textContent = hud.chapterLabel;
      $('btnPregameNext').classList.toggle('hidden', !hud.hasNext);
      const dots = [];
      for (let i = 0; i < hud.totalChapters; i++) {
        const cls = i === hud.chapterIndex ? 'active' : (i < hud.chapterIndex ? 'done' : '');
        dots.push(`<span class="pregame-step-dot ${cls}"></span>`);
      }
      $('pregameStepDots').innerHTML = dots.join('');
      const lt = $('pregameLowerThird');
      const tone = (hud.card && hud.card.tone) || 'neutral';
      lt.className = `pregame-lower-third tone-${tone}`;
      lt.innerHTML = renderPreGameCardHtml(hud.card, tid => {
        const pal = TEAM_PALETTES[tid] || TEAM_PALETTES.blue;
        const tObj = getTeamObj(tid);
        return getTeamLogoSrc(tid, pal, tObj && tObj.logoUrl);
      });
    },
    onComplete: () => {
      setupFaceoff(FACEOFF_DOTS.center);
      const seriesPrefix = state.gameMeta && state.gameMeta.seriesBanner ? `[${state.gameMeta.seriesBanner}] ` : '';
      onLog(`${seriesPrefix}GAME ON! ${state.teamNames.left} (Away) at ${state.teamNames.right} (Home Ice) — 1st Period of ${state.gameRules.regulationPeriods}!`, null, true);
      if (!isFastSimming && visible) commentary.onPreGamePuckDrop(state);
      updateUI(true);
    }
  });
  const teamRegistry = new Map();
  for (const key of ALL_FRANCHISE_ORDER) teamRegistry.set(key, normalizeTeamSpec(key, 'blue'));
  for (const key of TEAM_ORDER) teamRegistry.set(key, normalizeTeamSpec(key, key));

  let lastGameResult = null;
  let destroyed = false;
  let visible = true;

  const state = {
    sfx,
    shotModel: 'physics',
    paused: true,
    simSpeed: 1,
    showOverlay: true,
    gameId: 'mehl-embed',
    gameMeta: {},
    craziness: 2,
    gameRules: { regulationPeriods: 3, periodDurationSec: 1200, clockRate: 20, overtimeEnabled: true, overtimeDurationSec: 1200, craziness: 2 },
    period: 1,
    isOvertime: false,
    clockRate: 20,
    clock: 1200,
    phase: 'faceoff',
    phaseTimer: 0.95,
    pendingFinalAfterGoal: false,
    statusText: 'READY FOR PUCK DROP',
    statusTeam: null,
    nextFaceoffDot: FACEOFF_DOTS.center,
    matchup: { left: 'buckland', right: 'rivendell' },
    teamNames: { left: 'Buckland Bounders', right: 'Rivendell Arrows' },
    teamCoaches: { left: '', right: '' },
    teamDefenseMode: { left: 'auto', right: 'auto' },
    activeDefenseScheme: { left: 'man', right: 'man' },
    defSchemeTimers: { left: 0, right: 0 },
    score: { left: 0, right: 0 },
    stats: { sog: { left: 0, right: 0 }, passes: { left: 0, right: 0 }, steals: { left: 0, right: 0 }, hits: { left: 0, right: 0 }, pim: { left: 0, right: 0 } },
    currentPeriodGoals: { left: 0, right: 0 },
    currentPeriodShots: { left: 0, right: 0 },
    periodHistory: [],
    goalEvents: [],
    chronologicalLogs: [],
    referee: null,
    referees: null,
    delayedPenalty: null,
    lightningBolt: null,
    penaltyCooldown: 0,
    selectedId: 'L1',
    players: [],
    puck: { x: 100, y: 50, z: 0, vx: 0, vy: 0, vz: 0, owner: null, isShot: false, isSlapshot: false, assistChain: [], assistTeam: null, trail: [] },
    logs: []
  };

  function getTeamObj(key) {
    if (teamRegistry.has(key)) return teamRegistry.get(key);
    const norm = normalizeTeamSpec(key, 'blue');
    teamRegistry.set(norm.teamId, norm);
    return norm;
  }

  function createPlayerInstance(side, teamObj, tpl, idx) {
    const build = tpl.build ? { ...tpl.build } : { heightFt: 6.0, widthScale: 1.0, reachScale: 1.0, mass: 1.0, radius: RINK.SKATER_R };
    const pid = tpl.player_id || tpl.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const traits = resolvePlayerTraits({
      player_id: pid,
      name: tpl.name,
      race: tpl.race,
      hand: tpl.hand,
      style: tpl.style
    });
    const p = {
      id: `${side === 'left' ? 'L' : 'R'}${idx + 1}`,
      player_id: pid,
      team: side,
      teamId: teamObj.teamId || teamObj.id,
      name: tpl.name,
      model: tpl.model || null,
      role: tpl.role,
      position: tpl.position || tpl.role,
      race: tpl.race || 'man',
      hand: traits.hand,
      style: traits.style,
      overall: tpl.overall || 85,
      title: tpl.title || `${tpl.role} (${tpl.overall || 85} OVR)`,
      isCaptain: Boolean(tpl.isCaptain),
      num: resolvePlayerNumber({ player_id: pid, name: tpl.name, num: tpl.num }),
      isGoalie: tpl.role === 'G',
      build,
      r: tpl.role === 'G' ? RINK.GOALIE_R : (build.radius || RINK.SKATER_R),
      x: 100, y: 50, vx: 0, vy: 0, facing: side === 'left' ? 0 : Math.PI,
      targetX: 100, targetY: 50,
      ratings: { ...tpl.ratings },
      skills: null,
      penaltyState: null,
      penaltyClock: 0,
      penaltyCall: null,
      thinkTimer: 0.2, pickupCooldown: 0, checkCooldown: 0, hitCooldown: 0, hitAnimTimer: 0,
      knockdownTimer: 0, holdTimer: 0, slapWindupTimer: 0, slapWindupTotal: 0.45, slapFollowTimer: 0,
      saveType: null, saveTimer: 0, saveSide: 1,
      routeTimer: 0, routeBiasX: 0, routeBiasY: 0, driveStyle: 0.5,
      maneuverTimer: 0, maneuverMode: 'drive', behindNetTimer: 0, recentWrapTimer: 0,
      justReceivedTimer: 0, lastFromId: null, lastFromTimer: 0,
      aiTag: 'FACEOFF', aiDetail: '', debugScores: { shoot: 0, pass: 0, carry: 0, passOptions: [] }
    };
    p.skills = tpl.skills ? { ...tpl.skills } : resolvePlayerSkills(p);
    syncRatingsFromSkills(p);
    ensurePlayerGameStats(p);
    return p;
  }

  function updateHeaderVisuals() {
    const leftObj = getTeamObj(state.matchup.left);
    const rightObj = getTeamObj(state.matchup.right);
    const palL = TEAM_PALETTES[state.matchup.left] || TEAM_PALETTES.red;
    const palR = TEAM_PALETTES[state.matchup.right] || TEAM_PALETTES.blue;

    $('dotLeft').style.background = palL.dotHex;
    $('dotRight').style.background = palR.dotHex;
    $('crestLeft').src = getTeamLogoSrc(state.matchup.left, palL, leftObj.logoUrl);
    $('crestRight').src = getTeamLogoSrc(state.matchup.right, palR, rightObj.logoUrl);
    getTeamLogoImage(state.matchup.left, palL, leftObj.logoUrl);
    getTeamLogoImage(state.matchup.right, palR, rightObj.logoUrl);

    $('labelTeamLeft').textContent = state.teamNames.left;
    $('labelTeamRight').textContent = state.teamNames.right;
    $('rosterSubLeft').textContent = state.players.filter(p => p.team === 'left').map(p => `#${p.num} ${p.name}`).join(' • ');
    $('rosterSubRight').textContent = state.players.filter(p => p.team === 'right').map(p => `#${p.num} ${p.name}`).join(' • ');

    const bannerTxt = state.gameMeta && state.gameMeta.seriesBanner ? String(state.gameMeta.seriesBanner) : '';
    $('mehlSeriesBanner').textContent = bannerTxt;
    $('mehlSeriesBanner').classList.toggle('hidden', !bannerTxt);
  }

  onLogoLoaded(() => {
    if (!destroyed) updateHeaderVisuals();
  });

  function setupFaceoff(dot = FACEOFF_DOTS.center) {
    state.nextFaceoffDot = dot;
    const fx = dot.x, fy = dot.y, inSign = fy < 50 ? 1 : -1;
    const flipWings = dot === FACEOFF_DOTS.center && Math.random() < 0.45 ? -1 : 1;
    const jx = () => (Math.random() - 0.5) * 3.2;
    const jy = () => (Math.random() - 0.5) * 3.2;
    let spots;
    if (fx < 60) {
      spots = {
        left:  { C: [fx - 5.2, fy], D: [fx - 13 + jx(), fy + inSign * 12 + jy()], F: [fx - 2.5 + jx(), fy + inSign * 17 + jy()], G: [RINK.GOAL_LEFT_X + 3.6, 50] },
        right: { C: [fx + 5.2, fy], F: [fx + 5.0 + jx(), fy + inSign * 17 + jy()], D: [fx + 26 + jx(), fy + inSign * 9 + jy()], G: [RINK.GOAL_RIGHT_X - 3.8, 50] }
      };
    } else if (fx > 140) {
      spots = {
        left:  { C: [fx - 5.2, fy], F: [fx - 5.0 + jx(), fy + inSign * 17 + jy()], D: [fx - 26 + jx(), fy + inSign * 9 + jy()], G: [RINK.GOAL_LEFT_X + 3.8, 50] },
        right: { C: [fx + 5.2, fy], D: [fx + 13 + jx(), fy + inSign * 12 + jy()], F: [fx + 2.5 + jx(), fy + inSign * 17 + jy()], G: [RINK.GOAL_RIGHT_X - 3.6, 50] }
      };
    } else {
      spots = {
        left:  { C: [94.5, 50], F: [83 + jx(), 50 - flipWings * 22 + jy()], D: [66 + jx(), 50 + flipWings * 12 + jy()], G: [RINK.GOAL_LEFT_X + 3.8, 50] },
        right: { C: [105.5, 50], F: [117 + jx(), 50 + flipWings * 22 + jy()], D: [134 + jx(), 50 - flipWings * 12 + jy()], G: [RINK.GOAL_RIGHT_X - 3.8, 50] }
      };
    }
    for (const p of state.players) {
      const [x, y] = spots[p.team][p.role];
      p.x = x; p.y = y; p.targetX = x; p.targetY = y; p.vx = 0; p.vy = 0;
      p.facing = p.team === 'left' ? 0 : Math.PI;
      p.pickupCooldown = 0; p.checkCooldown = 0; p.hitCooldown = 0; p.hitAnimTimer = 0;
      if (!(p.knockedOutByBigBen && p.knockdownTimer > 0)) p.knockdownTimer = 0;
      p.holdTimer = 0; p.slapWindupTimer = 0; p.slapFollowTimer = 0;
      p.saveType = null; p.saveTimer = 0; p.heldSaveType = null; p.saveCatchZ = 0; p.saveCatchSide = 0;
      p.aiTag = 'FACEOFF';
      p.aiDetail = `Lined up at ${dot.name}`;
    }
    clearGoalCelebrationState(state);
    applyPenaltyFaceoffOverrides(state);
    Object.assign(state.puck, {
      x: fx, y: fy, z: 0, vx: 0, vy: 0, vz: 0, owner: null,
      isShot: false, isSlapshot: false, sogCountedForShot: false, missedWideLogged: false, beatGoalieId: null, passTargetId: null,
      assistChain: [], assistTeam: null, trail: []
    });
    state.phase = 'faceoff';
    state.phaseTimer = 0.95;
    state.statusText = dot === FACEOFF_DOTS.center ? 'CENTER FACEOFF' : 'ZONE FACEOFF';
    state.statusTeam = null;
    $('faceoffSpotLabel').textContent = `Faceoff Spot: ${dot.name}`;
  }

  function onLog(text, side = null, isHighlight = false) {
    const timePrefix = `${getShortPeriodCode(state.period, state.gameRules.regulationPeriods)} ${formatClockMMSS(state.clock)}`;
    let dotColor = '#94a3b8';
    if (side) {
      const tKey = isLeftSide(side) ? state.matchup.left : state.matchup.right;
      dotColor = (TEAM_PALETTES[tKey] && TEAM_PALETTES[tKey].dotHex) || '#94a3b8';
    }
    if (isHighlight || state.chronologicalLogs.length < 360) {
      state.chronologicalLogs.push(`[${timePrefix}] ${text}`);
    }
    state.logs.unshift({ timeStr: timePrefix, text, dotColor, isHighlight });
    if (state.logs.length > 60) state.logs.pop();
    $('pbpFeed').innerHTML = state.logs.map(item => `
      <div class="pbp-row ${item.isHighlight ? 'highlight' : ''}">
        <span style="font-family:monospace; color:#94a3b8; white-space:nowrap">${item.timeStr}</span>
        <span style="width:8px; height:8px; border-radius:999px; background:${item.dotColor}; border:1px solid rgba(255,255,255,0.25); margin-top:5px; flex-shrink:0"></span>
        <span>${item.text}</span>
      </div>
    `).join('');
    if (!isFastSimming && visible) {
      commentary.onLogEvent(state, text, side, isHighlight);
    }
  }

  function archiveCurrentPeriod() {
    const reg = state.gameRules.regulationPeriods || 3;
    state.periodHistory.push({
      period: state.period,
      periodCode: getShortPeriodCode(state.period, reg),
      goals: { ...state.currentPeriodGoals },
      shots: { ...state.currentPeriodShots }
    });
    state.currentPeriodGoals = { left: 0, right: 0 };
    state.currentPeriodShots = { left: 0, right: 0 };
  }

  function renderAndOpenBoxScoreModal(result) {
    if (!result) return;
    const awayPal = TEAM_PALETTES[result.teams.away.team_id] || TEAM_PALETTES.red;
    const homePal = TEAM_PALETTES[result.teams.home.team_id] || TEAM_PALETTES.blue;
    const awayObj = getTeamObj(result.teams.away.team_id);
    const homeObj = getTeamObj(result.teams.home.team_id);

    $('boxCrestAway').src = getTeamLogoSrc(result.teams.away.team_id, awayPal, awayObj.logoUrl);
    $('boxCrestHome').src = getTeamLogoSrc(result.teams.home.team_id, homePal, homeObj.logoUrl);
    $('boxNameAway').textContent = result.teams.away.name;
    $('boxNameHome').textContent = result.teams.home.name;
    $('boxSogAway').textContent = `SOG: ${result.teams.away.shotsOnGoal} • Hits: ${result.teams.away.hits} • PIM: ${result.teams.away.pim || 0}`;
    $('boxSogHome').textContent = `SOG: ${result.teams.home.shotsOnGoal} • Hits: ${result.teams.home.hits} • PIM: ${result.teams.home.pim || 0}`;
    $('boxFinalBadge').textContent = result.finalStatus;
    $('boxFinalScore').textContent = `${result.teams.away.goals} - ${result.teams.home.goals}`;
    $('boxGwgNote').textContent = result.gameWinningGoal
      ? `GWG: ${result.gameWinningGoal.name} (${result.gameWinningGoal.period} ${result.gameWinningGoal.clock})`
      : '';

    $('boxStarsStrip').innerHTML = (result.threeStars || []).map(st => `
      <div class="star-card">
        <div style="color:#fbbf24; font-weight:800; font-size:0.72rem">${'★'.repeat(4 - st.rank)} ${st.rank === 1 ? '1ST' : (st.rank === 2 ? '2ND' : '3RD')} STAR</div>
        <div style="font-weight:800; margin-top:2px">${st.name} <span style="color:#94a3b8; font-weight:500">(${st.team_name})</span></div>
        <div style="color:#94a3b8; margin-top:2px">${st.statLine}</div>
      </div>
    `).join('');

    const pCols = result.teams.away.periodBreakdown || [];
    $('boxPeriodTable').innerHTML = `
      <thead>
        <tr>
          <th>Team</th>
          ${pCols.map(p => `<th>${p.period}</th>`).join('')}
          <th>Total</th>
          <th>SOG</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${result.teams.away.name}</strong></td>
          ${result.teams.away.periodBreakdown.map(p => `<td>${p.goals} <span style="color:#64748b">(${p.shots})</span></td>`).join('')}
          <td><strong>${result.teams.away.goals}</strong></td>
          <td>${result.teams.away.shotsOnGoal}</td>
        </tr>
        <tr>
          <td><strong>${result.teams.home.name}</strong></td>
          ${result.teams.home.periodBreakdown.map(p => `<td>${p.goals} <span style="color:#64748b">(${p.shots})</span></td>`).join('')}
          <td><strong>${result.teams.home.goals}</strong></td>
          <td>${result.teams.home.shotsOnGoal}</td>
        </tr>
      </tbody>
    `;

    const scEl = $('boxScoringList');
    if (!result.scoringSummary || result.scoringSummary.length === 0) {
      scEl.innerHTML = `<div style="color:#94a3b8; padding:6px 0">Scoreless game.</div>`;
    } else {
      scEl.innerHTML = result.scoringSummary.map(g => {
        const aText = g.assists.length > 0 ? g.assists.map(a => a.name).join(', ') : 'unassisted';
        const ppTag = g.isPowerPlayGoal ? `<span class="venue-tag" style="background:rgba(56,189,248,0.22); color:#bae6fd">PPG</span> ` : '';
        const badge = g.isOTWinner
          ? `<span class="venue-tag" style="background:rgba(239,68,68,0.22); color:#fca5a5">OTW</span>`
          : (g.isGWG ? `<span class="venue-tag" style="background:rgba(251,191,36,0.2); color:#fde68a">GWG</span>` : '');
        return `
          <div style="padding:4px 0; border-bottom:1px solid rgba(51,65,85,0.45); display:flex; justify-content:space-between; gap:8px">
            <span><strong style="font-family:monospace; color:#94a3b8">${g.periodCode} ${g.clock}</strong> — <strong>${g.teamName}</strong>: <strong>${g.scorer.name}</strong> <span style="color:#94a3b8">(${aText})</span> ${ppTag}${badge}</span>
            <span style="font-family:monospace; color:#cbd5e1">${g.scoreAfter.away}-${g.scoreAfter.home}</span>
          </div>
        `;
      }).join('');
    }

    const renderSideBox = (side, titleId, tableId, teamName) => {
      $(titleId).textContent = `${teamName} — Skaters & Goalie`;
      const pList = result.playerStats.filter(ps => ps.side === side);
      const skaters = pList.filter(ps => ps.role !== 'G');
      const goalies = pList.filter(ps => ps.role === 'G');
      $(tableId).innerHTML = `
        <thead>
          <tr><th>Skater</th><th>Pos</th><th>G</th><th>A</th><th>PTS</th><th>SOG</th><th>HIT</th><th>PIM</th></tr>
        </thead>
        <tbody>
          ${skaters.map(s => `
            <tr>
              <td><strong>${s.num ? `#${s.num} ` : ''}${s.name}</strong></td>
              <td>${s.role}</td>
              <td>${s.goals}</td>
              <td>${s.assists}</td>
              <td><strong>${s.points}</strong></td>
              <td>${s.shots_taken}</td>
              <td>${s.hits}</td>
              <td>${s.pim || 0}</td>
            </tr>
          `).join('')}
          ${goalies.map(g => `
            <tr style="background:rgba(15,23,42,0.45)">
              <td><strong>${g.num ? `#${g.num} ` : ''}${g.name}</strong> <span style="color:#94a3b8">(G)</span></td>
              <td colspan="7" style="text-align:right; color:#cbd5e1">
                <strong>${g.saves} SV</strong> / ${g.shots_seen} SA &bull; ${g.goals_against} GA &bull; SV% ${(g.save_pct ?? 1).toFixed(3)}${g.shutout ? ' &bull; SO' : ''}
              </td>
            </tr>
          `).join('')}
        </tbody>
      `;
    };
    renderSideBox('away', 'boxRosterTitleAway', 'boxPlayersAway', result.teams.away.name);
    renderSideBox('home', 'boxRosterTitleHome', 'boxPlayersHome', result.teams.home.name);
    $('copyResultStatus').textContent = '';
    $('boxScoreModal').classList.remove('hidden');
  }

  function finalizeGame() {
    state.phase = 'final';
    const reg = state.gameRules.regulationPeriods || 3;
    const otCount = Math.max(0, state.period - reg);
    state.statusText = otCount > 0 ? (otCount === 1 ? 'FINAL / OT' : `FINAL / ${otCount}OT`) : 'FINAL';
    $('btnSimToEnd').classList.add('hidden');
    $('btnShowBoxScore').classList.remove('hidden');

    const resultSnap = buildMEHLGameResult(state);
    lastGameResult = resultSnap;
    onLog(`${state.statusText}! Final Score: ${state.teamNames.left} ${state.score.left} — ${state.teamNames.right} ${state.score.right}.`, null, true);
    commentary.onGameFinal(state, resultSnap);
    updateUI(true);
    if (onGameComplete) {
      try {
        onGameComplete(resultSnap);
      } catch (err) {
        console.error('onGameComplete callback error:', err);
      }
    }

    if (!isFastSimming && visible && cutscenes.enabled && viewMode !== '2d' && renderer3d) {
      replay.cancelAll();
      const started = cutscenes.trigger(state, {
        kind: 'postgame_locker',
        result: resultSnap,
        onFinish: () => {
          if (!destroyed && lastGameResult === resultSnap) renderAndOpenBoxScoreModal(resultSnap);
        }
      });
      if (!started) {
        renderAndOpenBoxScoreModal(resultSnap);
      }
    } else {
      renderAndOpenBoxScoreModal(resultSnap);
    }
  }

  function onGoal(scoringSide) {
    state.score[scoringSide]++;
    state.phase = 'goal';
    state.phaseTimer = 2.65;
    if (state.sfx) state.sfx.goalHorn();

    const wasPPG = releasePowerPlayPenaltyOnGoal(state, scoringSide, onLog);
    const event = recordGoalWithAssists(state, scoringSide, wasPPG);
    initGoalCelebrationState(state, scoringSide, event && event.scorer ? event.scorer.id : null);
    const tName = state.teamNames[scoringSide];
    const assistStr = event.assists.length > 0
      ? `Assists: ${event.assists.map(a => a.name).join(', ')}`
      : 'Unassisted';
    const ppSuffix = wasPPG ? ' [POWER-PLAY GOAL]' : '';

    if (state.isOvertime) {
      state.pendingFinalAfterGoal = true;
      state.statusText = `OT WINNER! ${event.scorer.name.toUpperCase()}`;
      state.statusTeam = scoringSide;
      archiveCurrentPeriod();
      onLog(`OVERTIME WINNER! ${event.scorer.name} (${assistStr}) wins it for ${tName}!${ppSuffix} (${state.score.left}-${state.score.right})`, scoringSide, true);
    } else {
      state.statusText = `${wasPPG ? 'PPG! ' : 'GOAL! '}${event.scorer.name.toUpperCase()}`;
      state.statusTeam = scoringSide;
      onLog(`GOAL! ${event.scorer.name} scores for ${tName} (${assistStr})!${ppSuffix} (${state.score.left}-${state.score.right})`, scoringSide, true);
    }
    if (!isFastSimming) {
      commentary.onGoal(state, event, scoringSide);
      replay.triggerGoalReplay(state, event, scoringSide);
    }
  }

  function onPeriodEnd() {
    archiveCurrentPeriod();
    const reg = state.gameRules.regulationPeriods || 3;
    if (state.period < reg) {
      const endedLabel = getPeriodLabel(state.period, reg);
      state.phase = 'intermission';
      state.phaseTimer = 2.2;
      state.statusText = `END OF ${endedLabel}`;
      state.statusTeam = null;
      onLog(`Horn sounds — End of ${endedLabel}! Score: ${state.teamNames.left} ${state.score.left}, ${state.teamNames.right} ${state.score.right}.`, null, true);
      if (!isFastSimming) commentary.onPeriodEnd(state, state.period, reg);
    } else if (state.score.left === state.score.right && state.gameRules.overtimeEnabled) {
      state.phase = 'intermission';
      state.phaseTimer = 2.4;
      state.statusText = 'HEADING TO OVERTIME';
      state.statusTeam = null;
      onLog(`Tied ${state.score.left}-${state.score.right} after ${getPeriodLabel(state.period, reg)} — sudden-death Overtime coming up!`, null, true);
      if (!isFastSimming) commentary.onPeriodEnd(state, state.period, reg);
    } else {
      if (state.sfx) state.sfx.goalHorn();
      finalizeGame();
    }
  }

  function onIntermissionEnd() {
    const reg = state.gameRules.regulationPeriods || 3;
    state.period++;
    state.isOvertime = state.period > reg;
    state.clock = state.isOvertime ? state.gameRules.overtimeDurationSec : state.gameRules.periodDurationSec;
    onLog(`${getPeriodLabel(state.period, reg)} underway at Center Ice!`, null, true);
    setupFaceoff(FACEOFF_DOTS.center);
  }

  function simToFinal() {
    if (state.phase === 'final') return;
    if (pregame.isActive) {
      pregame.cancel(true);
      setupFaceoff(FACEOFF_DOTS.center);
    }
    cutscenes.cancel();
    replay.cancelAll();
    commentary.stopAll(false);
    isFastSimming = true;
    const prevSfx = state.sfx;
    state.sfx = null;
    state.paused = false;
    $('btnPlayPause').textContent = 'Pause';

    let guard = 0;
    const maxSteps = 60 * 60 * 40;
    while (state.phase !== 'final' && guard < maxSteps) {
      if (state.phase === 'intermission') {
        onIntermissionEnd();
      } else if (state.phase === 'goal' && state.pendingFinalAfterGoal) {
        state.pendingFinalAfterGoal = false;
        state.sfx = prevSfx;
        isFastSimming = false;
        finalizeGame();
        return;
      } else {
        stepSimulation(state, 1 / 60, {
          onLog,
          onGoal,
          setupFaceoff,
          onPeriodEnd,
          onIntermissionEnd,
          onGoalCelebrationEnd: () => {
            isFastSimming = false;
            finalizeGame();
          }
        });
      }
      guard++;
    }
    isFastSimming = false;
    state.sfx = prevSfx;
    updateUI(true);
  }

  function renderInspectorPills() {
    const wrap = $('rosterPills');
    wrap.innerHTML = state.players.map(p => {
      const pal = TEAM_PALETTES[p.teamId] || TEAM_PALETTES.blue;
      const borderCss = pal.pillBorder && pal.pillBorder !== 'transparent' ? `1px solid ${pal.pillBorder}` : 'none';
      return `<button data-pid="${p.id}" class="pill-btn ${p.id === state.selectedId ? 'active' : ''}" style="background:${pal.hex}; color:${pal.textHex}; border:${borderCss}">#${p.num} ${p.name} (${p.role}•${p.overall})</button>`;
    }).join('');
    wrap.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedId = btn.dataset.pid;
        renderInspectorPills();
        updateInspectorHeader();
        updateUI(true);
      });
    });
  }

  const SKATER_CHIP_DEFS = [
    { key: 'speed',        label: 'Speed' },
    { key: 'strength',     label: 'Strength' },
    { key: 'shotPower',    label: 'Shot Power' },
    { key: 'shotAccuracy', label: 'Shot Acc.' },
    { key: 'puckControl',  label: 'Puck Ctrl' },
    { key: 'checking',     label: 'Checking' }
  ];
  const GOALIE_CHIP_DEFS = [
    { key: 'reflexes',    label: 'Reflexes' },
    { key: 'positioning', label: 'Positioning' },
    { key: 'reboundCtrl', label: 'Rebound Ctrl' },
    { key: 'athleticism', label: 'Athleticism' }
  ];

  function updateInspectorHeader() {
    const p = state.players.find(pl => pl.id === state.selectedId) || state.players[0];
    if (!p) return;
    if (!p.skills) {
      p.skills = resolvePlayerSkills(p);
      syncRatingsFromSkills(p);
    }
    const pal = TEAM_PALETTES[p.teamId] || TEAM_PALETTES.blue;
    const badge = $('selBadge');
    badge.style.background = pal.hex;
    badge.style.color = pal.textHex;
    badge.textContent = `#${p.num}`;
    $('selNameLabel').textContent = p.name;
    $('selRoleSubtitle').textContent = `— ${p.title}`;

    const handSel = $('selHandSelect');
    const styleSel = $('selStyleSelect');
    const defSel = $('selDefModeSelect');
    if (handSel) {
      handSel.value = p.hand === 'L' ? 'L' : 'R';
      handSel.disabled = Boolean(p.isGoalie);
    }
    if (styleSel) {
      styleSel.value = p.style || 'balanced';
      styleSel.disabled = Boolean(p.isGoalie);
    }
    if (defSel) {
      defSel.value = (state.teamDefenseMode && state.teamDefenseMode[p.team]) || 'auto';
    }

    const skillsGrid = $('selSkillsGrid');
    if (skillsGrid) {
      const defs = p.isGoalie ? GOALIE_CHIP_DEFS : SKATER_CHIP_DEFS;
      const isBoosted = (p.healedBoostClock || 0) > 0;
      const ovr = isBoosted ? Math.round((p.overall || 85) * 1.5) : (p.overall || 85);
      skillsGrid.innerHTML = defs.map(d => {
        const val = p.isGoalie ? (p.skills[d.key] ?? ovr) : getEffectiveSkill(p, d.key, p.overall || 85);
        const diff = val - (p.overall || 85);
        const cls = diff >= 2 ? 'plus' : (diff <= -2 ? 'minus' : '');
        const barCol = isBoosted ? '#34d399' : (diff >= 2 ? '#10b981' : (diff <= -2 ? '#f59e0b' : '#38bdf8'));
        const diffStr = diff > 0 ? ` (+${diff})` : (diff < 0 ? ` (${diff})` : '');
        return `
          <div class="skill-chip">
            <div class="skill-chip-top">
              <span class="skill-chip-lbl">${d.label}</span>
              <span class="skill-chip-val ${cls}">${val}${diffStr}</span>
            </div>
            <div class="bar-track" style="height:4px; margin-top:2px">
              <div class="bar-fill" style="width:${Math.max(0, Math.min(100, val))}%; background:${barCol}"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  const uiCache = {};
  function setText(id, val) {
    const s = String(val);
    if (uiCache[id] === s) return;
    uiCache[id] = s;
    const el = $(id);
    if (el) el.textContent = s;
  }

  function updateUI(force = false) {
    if (force) {
      for (const k of Object.keys(uiCache)) delete uiCache[k];
    }
    setText('scoreLeft', state.score.left);
    setText('scoreRight', state.score.right);
    setText('sogLeft', state.stats.sog.left);
    setText('sogRight', state.stats.sog.right);
    setText('passesStat', `${state.stats.passes.left} - ${state.stats.passes.right}`);
    setText('stealsStat', `${state.stats.steals.left} - ${state.stats.steals.right}`);
    setText('hitsStat', `${state.stats.hits.left} - ${state.stats.hits.right}`);
    setText('clockDisplay', formatClockMMSS(state.clock));

    const reg = state.gameRules.regulationPeriods || 3;
    const pBadge = pregame.isActive
      ? 'PRE-GAME SHOW'
      : (state.phase === 'final' ? state.statusText : getPeriodLabel(state.period, reg));
    setText('periodBadge', pBadge);
    const splits = state.periodHistory.map(ph => `${ph.periodCode}: ${ph.goals.left}-${ph.goals.right}`);
    if (state.phase !== 'final') {
      splits.push(`${getShortPeriodCode(state.period, reg)}: ${state.currentPeriodGoals.left}-${state.currentPeriodGoals.right}`);
    }
    setText('periodSplits', splits.join('  •  '));

    const leftActiveCnt = state.players.filter(pl => isLeftSide(pl.team) && !pl.isGoalie && !isPlayerUnavailable(pl)).length;
    const rightActiveCnt = state.players.filter(pl => !isLeftSide(pl.team) && !pl.isGoalie && !isPlayerUnavailable(pl)).length;
    const anyShatteredLive = state.players.some(pl => isPlayerShatteredOnIce(pl));
    const liveStrength = leftActiveCnt !== rightActiveCnt
      ? `${Math.max(leftActiveCnt, rightActiveCnt)}v${Math.min(leftActiveCnt, rightActiveCnt)} ${anyShatteredLive ? 'PLAYER SHATTERED' : 'POWER PLAY'}`
      : `${leftActiveCnt}v${rightActiveCnt} LIVE`;
    const phaseStr = pregame.isActive
      ? 'WARMUPS'
      : (state.phase === 'play' ? liveStrength : (state.phase === 'whistle' ? 'PUCK FROZEN' : state.statusText));
    setText('phaseDisplay', phaseStr);

    const refEl = $('refereeBadge');
    if (refEl && (state.referees || state.referee)) {
      const refs = Array.isArray(state.referees) && state.referees.length >= 2 ? state.referees : [state.referee];
      const isWiz = refs[0] && refs[0].type === 'wizard';
      refEl.classList.toggle('wizard', Boolean(isWiz));
      const namesStr = refs.length >= 2 ? `${refs[0].name} & ${refs[1].name}` : refs[0].name;
      setText(
        'refereeBadge',
        isWiz ? `⚡ Wizard Refs: ${namesStr}` : `Refs: ${namesStr} (${refs[0].race})`
      );
    }

    const penEl = $('penaltyBanner');
    if (penEl) {
      const activePen = state.players.filter(pl => isPlayerPenalized(pl));
      const shatteredPl = state.players.find(pl => isPlayerShatteredOnIce(pl));
      const villagerPl = state.players.find(pl => pl.isEmergencyVillager && (pl.healingClock || 0) > 0);
      const healedPl = state.players.find(pl => (pl.healedBoostClock || 0) > 0);

      if (state.delayedPenalty) {
        const dpPl = state.players.find(pl => pl.id === state.delayedPenalty.playerId);
        penEl.classList.remove('hidden', 'wizard-zap');
        setText('penaltyBanner', `✋ DELAYED PENALTY: ${dpPl ? dpPl.name : ''} (${state.delayedPenalty.callName})`);
      } else if (shatteredPl) {
        penEl.classList.remove('hidden', 'wizard-zap');
        setText('penaltyBanner', `💥 CLEAN MONSTER HIT: ${shatteredPl.name.toUpperCase()} SHATTERED ON ICE (OUT UNTIL WHISTLE!)`);
      } else if (activePen.length > 0) {
        const ap = activePen[0];
        const isZap = ap.penaltyState === 'lightning';
        const rattledPl = state.players.find(pl => (pl.rattledTimer || 0) > 0);
        const prefix = ap.penaltyIsMajor
          ? (isZap ? '⚡🟥 MAJOR ZAP' : '🟥 MAJOR SIN BIN')
          : (isZap ? '⚡ ZAPPED' : '🟨 SIN BIN');
        const rattledSuffix = rattledPl ? ` • 💫 ${rattledPl.name} Rattled` : '';
        penEl.classList.remove('hidden');
        penEl.classList.toggle('wizard-zap', isZap);
        setText(
          'penaltyBanner',
          `${prefix}: ${ap.name.toUpperCase()} • ${formatClockMMSS(ap.penaltyClock || 0)} (${ap.penaltyCall || 'Minor'})${rattledSuffix}`
        );
      } else if (villagerPl) {
        const origName = (villagerPl.originalIdentity && villagerPl.originalIdentity.name) || 'Star';
        const destShort = (villagerPl.healingDestination && villagerPl.healingDestination.shortName) || 'HOUSE OF HEALING';
        penEl.classList.remove('hidden', 'wizard-zap');
        setText(
          'penaltyBanner',
          `🏥 ${destShort}: ${origName} • 🌾 SUB #${villagerPl.num} ${villagerPl.name.toUpperCase()} (30 OVR) • ${formatClockMMSS(villagerPl.healingClock || 0)}`
        );
      } else if (healedPl) {
        penEl.classList.remove('hidden');
        penEl.classList.add('wizard-zap');
        setText(
          'penaltyBanner',
          `✨ 150% RESTORED (${(healedPl.healedBuffLabel || 'ELVEN RENEWAL').toUpperCase()}): ${healedPl.name.toUpperCase()} • ${formatClockMMSS(healedPl.healedBoostClock || 0)}`
        );
      } else {
        penEl.classList.add('hidden');
      }
    }

    const p = state.players.find(pl => pl.id === state.selectedId);
    if (p) {
      const gs = ensurePlayerGameStats(p);
      const statSuffix = p.isGoalie
        ? ` • [${gs.saves} SV / ${gs.shotsAgainst} SA]`
        : ` • [${gs.goals}G ${gs.assists}A ${gs.shots}SOG${gs.pim ? ` ${gs.pim}PIM` : ''}]`;
      setText('selActionText', `[${p.aiTag}] ${p.aiDetail}${statSuffix}`);
      const defPref = (state.teamDefenseMode && state.teamDefenseMode[p.team]) || 'auto';
      const activeDef = defPref === 'auto'
        ? `AUTO (${((state.activeDefenseScheme && state.activeDefenseScheme[p.team]) || 'man').toUpperCase()})`
        : defPref.toUpperCase();
      const boostSuffix = (p.healedBoostClock || 0) > 0
        ? ` • ✨ 150% (${p.healedBuffLabel || 'Healed'})`
        : (p.isEmergencyVillager ? ` • 🌾 30 OVR Villager` : '');
      const traitStr = p.isGoalie
        ? `Goalie • Post-Seal Tracking • Team Def: ${activeDef}`
        : `Shoots: ${p.hand || 'R'} • ${PLAYER_STYLE_LABELS[p.style] || p.style || 'Balanced'}${boostSuffix} • Team Def: ${activeDef}`;
      setText('selTraitSummary', traitStr);
      const hasPuck = state.puck.owner === p;
      setText(
        'selPossessionTag',
        isPlayerShatteredOnIce(p)
          ? '💥 SHATTERED ON ICE'
          : (isPlayerPenalized(p)
              ? (p.penaltyState === 'lightning' ? '⚡ IMMOBILIZED' : '🟨 IN PENALTY BOX')
              : (hasPuck ? (p.isGoalie ? 'COVERING PUCK' : 'HAS PUCK (Evaluating)') : (p.isGoalie ? 'In Crease' : 'Off-Puck Role')))
      );
      const sc = p.debugScores || { shoot: 0, pass: 0, carry: 0 };
      setText('valUtilShoot', sc.shoot);
      setText('valUtilPass', sc.pass);
      setText('valUtilCarry', sc.carry);
      $('barUtilShoot').style.width = `${sc.shoot}%`;
      $('barUtilPass').style.width = `${sc.pass}%`;
      $('barUtilCarry').style.width = `${sc.carry}%`;
    }
  }

  // Initialize 3D WebGL Renderer (with automatic 2D Canvas fallback if Three.js / WebGL unavailable)
  const canvas = $('rinkCanvas');
  const ctx = canvas.getContext('2d');
  const threeMount = $('threeMount');
  const camHintBadge = $('camHintBadge');

  let viewMode = 'broadcast';
  let renderer3d = null;
  try {
    renderer3d = new HockeyRenderer3D(threeMount, { modelLoader: options.modelLoader });
  } catch (err) {
    console.warn('3D WebGL renderer unavailable; activating 2D Classic view:', err);
    viewMode = '2d';
    threeMount.classList.add('hidden-view');
    canvas.classList.remove('hidden-view');
    shadow.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === '2d'));
  }

  function resize() {
    const wrap = $('canvasWrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 10) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(160, Math.floor(rect.height * dpr));
    if (renderer3d) renderer3d.resize();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe($('canvasWrap'));

  // Controls
  $('btnPlayPause').onclick = e => {
    state.paused = !state.paused;
    e.target.textContent = state.paused ? 'Resume' : 'Pause';
    sfx.ensureContext();
  };
  const btnActionZoom = $('btnActionZoom');
  function syncActionZoomButton() {
    if (!btnActionZoom) return;
    btnActionZoom.classList.toggle('hidden', viewMode !== 'action');
    if (renderer3d && typeof renderer3d.getActionCamZoomLabel === 'function') {
      btnActionZoom.textContent = renderer3d.getActionCamZoomLabel();
    }
  }
  if (btnActionZoom) {
    btnActionZoom.onclick = () => {
      if (!renderer3d || typeof renderer3d.cycleActionCamZoom !== 'function') return;
      renderer3d.cycleActionCamZoom();
      syncActionZoomButton();
    };
  }
  shadow.querySelectorAll('.view-btn').forEach(btn => {
    btn.onclick = () => {
      const nextView = btn.dataset.view;
      if (nextView !== '2d' && !renderer3d) return;
      viewMode = nextView;
      shadow.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b === btn));
      syncActionZoomButton();
      if (viewMode === '2d') {
        threeMount.classList.add('hidden-view');
        camHintBadge.classList.add('hidden-view');
        canvas.classList.remove('hidden-view');
        resize();
      } else {
        canvas.classList.add('hidden-view');
        threeMount.classList.remove('hidden-view');
        camHintBadge.classList.toggle('hidden-view', viewMode !== 'orbit');
        renderer3d.setCameraMode(viewMode);
        renderer3d.resize();
      }
    };
  });
  syncActionZoomButton();
  shadow.querySelectorAll('.speed-btn').forEach(btn => {
    btn.onclick = () => {
      state.simSpeed = Number(btn.dataset.speed);
      shadow.querySelectorAll('.speed-btn').forEach(b => b.classList.toggle('active', b === btn));
    };
  });
  $('selHandSelect').onchange = e => {
    const p = state.players.find(pl => pl.id === state.selectedId);
    if (!p || p.isGoalie) return;
    p.hand = e.target.value === 'L' ? 'L' : 'R';
    updateUI(true);
  };
  $('selStyleSelect').onchange = e => {
    const p = state.players.find(pl => pl.id === state.selectedId);
    if (!p || p.isGoalie) return;
    p.style = e.target.value;
    p.maneuverTimer = 0;
    updateUI(true);
  };
  $('selDefModeSelect').onchange = e => {
    const p = state.players.find(pl => pl.id === state.selectedId);
    if (!p) return;
    if (!state.teamDefenseMode) state.teamDefenseMode = { left: 'auto', right: 'auto' };
    state.teamDefenseMode[p.team] = e.target.value;
    updateUI(true);
  };
  $('btnSimToEnd').onclick = simToFinal;
  $('btnShowBoxScore').onclick = () => {
    if (lastGameResult) renderAndOpenBoxScoreModal(lastGameResult);
  };
  $('qualitySelect').onchange = e => {
    if (renderer3d) renderer3d.setQualityPreset(e.target.value);
  };
  $('btnSound').onclick = () => {
    sfx.setEnabled(!sfx.enabled);
    $('btnSound').textContent = sfx.enabled ? 'Sound: On' : 'Sound: Off';
  };
  $('btnBooth').onclick = () => {
    commentary.cycleMode();
    $('btnBooth').textContent = commentary.getModeLabel();
  };
  $('btnPreGame').textContent = pregame.getButtonLabel();
  $('btnPreGame').onclick = () => {
    pregame.toggleEnabled();
    $('btnPreGame').textContent = pregame.getButtonLabel();
  };
  $('btnPregameNext').onclick = e => {
    e.stopPropagation();
    pregame.nextSegment();
  };
  $('btnPregameSkip').onclick = e => {
    e.stopPropagation();
    pregame.skip();
  };
  $('btnReplays').onclick = () => {
    replay.toggleEnabled();
    $('btnReplays').textContent = replay.getButtonLabel();
  };
  $('btnReplayNextAngle').onclick = e => {
    e.stopPropagation();
    replay.nextAngle();
  };
  $('btnReplaySkip').onclick = e => {
    e.stopPropagation();
    replay.skip();
  };
  $('btnCutscenes').textContent = cutscenes.getButtonLabel();
  $('btnCutscenes').onclick = () => {
    cutscenes.toggleEnabled();
    $('btnCutscenes').textContent = cutscenes.getButtonLabel();
  };
  const CRAZINESS_BTN_LABELS = {
    0: 'Craziness: 0 (Regular)',
    1: 'Craziness: 1 (Majors+Shatter)',
    2: 'Craziness: 2 (Full)'
  };
  function syncCrazinessBtn() {
    const btn = $('btnCraziness');
    if (!btn) return;
    const cz = (state.craziness === 0 || state.craziness === 1 || state.craziness === 2) ? state.craziness : 2;
    btn.textContent = CRAZINESS_BTN_LABELS[cz];
  }
  syncCrazinessBtn();
  $('btnCraziness').onclick = () => {
    const cur = (state.craziness === 0 || state.craziness === 1 || state.craziness === 2) ? state.craziness : 2;
    const next = (cur + 1) % 3;
    state.craziness = next;
    if (state.gameRules) state.gameRules.craziness = next;
    if (next < 2) state.ringDudes = null;
    ensureMatchReferee(state);
    syncCrazinessBtn();
    const desc = next === 0
      ? 'Craziness set to 0 — Regular penalties only.'
      : (next === 1
          ? 'Craziness set to 1 — +10-minute Major brawls & breaking apart / House-of-Healing comeback.'
          : 'Craziness set to 2 — All events enabled (+Big Ben glass crash & The RingDudes fan invasion)!');
    onLog(desc, null, true);
  };
  $('btnCutsceneSkip').onclick = e => {
    e.stopPropagation();
    cutscenes.skip();
  };
  $('shotModelSelect').onchange = e => {
    state.shotModel = e.target.value === 'classic' ? 'classic' : 'physics';
    onLog(
      state.shotModel === 'classic'
        ? 'Switched to Classic Shooting & Save Mode.'
        : 'Switched to 3D Physics-Based Shooting & Silhouette Save Engine.',
      null,
      true
    );
  };
  const onKeyDown = e => {
    if (!destroyed && visible && e.key === 'Escape') {
      if (cutscenes.isActive) cutscenes.skip();
      else if (replay.isPlaying) replay.skip();
      else if (pregame.isActive) pregame.skip();
    }
  };
  window.addEventListener('keydown', onKeyDown);
  $('chkOverlay').onchange = e => {
    state.showOverlay = e.target.checked;
  };
  $('btnCloseBoxModal').onclick = () => {
    $('boxScoreModal').classList.add('hidden');
  };
  $('btnCopyNotebookLog').onclick = async () => {
    if (!lastGameResult || !lastGameResult.log_text) return;
    try {
      await navigator.clipboard.writeText(lastGameResult.log_text);
      $('copyResultStatus').textContent = 'Copied Broadcast Log for NotebookLM!';
    } catch (_) {
      $('copyResultStatus').textContent = 'Use Copy Log button in toolbar above.';
    }
  };

  let pointerDownPos = null;
  threeMount.addEventListener('pointerdown', e => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    sfx.ensureContext();
  });
  threeMount.addEventListener('pointerup', e => {
    if (!pointerDownPos || !renderer3d || viewMode === '2d') return;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    pointerDownPos = null;
    if (moved > 5) return;
    const picked = renderer3d.pickPlayerAtClientPos(e.clientX, e.clientY, state);
    if (picked) {
      state.selectedId = picked.id;
      renderInspectorPills();
      updateInspectorHeader();
      updateUI(true);
    }
  });
  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const px = (e.clientX - rect.left) * dpr;
    const py = (e.clientY - rect.top) * dpr;
    const { scale, ox, oy } = getRinkTransform(canvas);
    const wx = (px - ox) / scale;
    const wy = (py - oy) / scale;
    let closest = null, bestD = 12;
    for (const p of state.players) {
      const d = Math.hypot(p.x - wx, p.y - wy);
      if (d < bestD) { bestD = d; closest = p; }
    }
    if (closest) {
      state.selectedId = closest.id;
      renderInspectorPills();
      updateInspectorHeader();
      updateUI(true);
    }
  });

  function startMatchup(rawMatchupInput) {
    const config = normalizeMatchupInput(rawMatchupInput);
    teamRegistry.set(config.away.teamId, config.away);
    teamRegistry.set(config.home.teamId, config.home);
    pregame.cancel(true);
    cutscenes.cancel();
    replay.reset();

    const hasExplicitCraziness = rawMatchupInput && (
      rawMatchupInput.craziness !== undefined ||
      (rawMatchupInput.rules && rawMatchupInput.rules.craziness !== undefined)
    );
    if (!hasExplicitCraziness && typeof state.craziness === 'number') {
      config.rules.craziness = state.craziness;
    }
    state.craziness = config.rules.craziness;
    state.gameId = config.gameId;
    state.gameMeta = config.meta || {};
    state.gameRules = config.rules;
    syncCrazinessBtn();
    state.teamCoaches = { left: config.away.coach || '', right: config.home.coach || '' };
    state.matchup.left = config.away.teamId;
    state.matchup.right = config.home.teamId;
    state.teamNames.left = config.away.name;
    state.teamNames.right = config.home.name;

    state.players = [
      ...config.away.players.map((tpl, idx) => createPlayerInstance('left', config.away, tpl, idx)),
      ...config.home.players.map((tpl, idx) => createPlayerInstance('right', config.home, tpl, idx))
    ];
    state.selectedId = 'L1';

    state.score = { left: 0, right: 0 };
    state.stats = { sog: { left: 0, right: 0 }, passes: { left: 0, right: 0 }, steals: { left: 0, right: 0 }, hits: { left: 0, right: 0 }, pim: { left: 0, right: 0 } };
    state.period = 1;
    state.isOvertime = false;
    state.pendingFinalAfterGoal = false;
    state.clockRate = config.rules.clockRate;
    state.clock = config.rules.periodDurationSec;
    state.currentPeriodGoals = { left: 0, right: 0 };
    state.currentPeriodShots = { left: 0, right: 0 };
    state.periodHistory = [];
    state.goalEvents = [];
    state.chronologicalLogs = [];
    state.logs = [];
    state.referee = null;
    state.referees = null;
    state.delayedPenalty = null;
    state.lightningBolt = null;
    state.penaltyCooldown = 0;
    state.brawlCooldown = 0;
    state.shatterCooldown = 0;
    state.cleanShatterCount = 0;
    state.healingHistory = [];
    state.bigBen = null;
    state.bigBenCount = 0;
    state.bigBenCooldown = 0;
    state.ringDudes = null;
    state.ringDudesCount = 0;
    state.ringDudesCooldown = 0;
    lastGameResult = null;

    $('boxScoreModal').classList.add('hidden');
    $('btnShowBoxScore').classList.add('hidden');
    $('btnSimToEnd').classList.remove('hidden');
    $('btnPlayPause').textContent = 'Pause';
    state.paused = false;

    ensureMatchReferee(state);
    setupFaceoff(FACEOFF_DOTS.center);
    updateHeaderVisuals();
    renderInspectorPills();
    updateInspectorHeader();
    resize();
    sfx.ensureContext();

    if (pregame.enabled) {
      commentary.resetForNewMatch(state, { deferIntroForPreGame: true });
      onLog(`PRE-GAME WARMUPS: ${config.away.name} and ${config.home.name} take the ice!`, null, false);
      pregame.start(state);
      updateUI(true);
    } else {
      updateUI(true);
      const seriesPrefix = state.gameMeta && state.gameMeta.seriesBanner ? `[${state.gameMeta.seriesBanner}] ` : '';
      onLog(`${seriesPrefix}GAME ON! ${config.away.name} (Away) at ${config.home.name} (Home Ice) — 1st Period of ${config.rules.regulationPeriods}!`, null, true);
      commentary.resetForNewMatch(state);
    }
  }

  if (options.initialMatchup) {
    startMatchup(options.initialMatchup);
  } else {
    state.players = [
      ...getTeamObj('buckland').players.map((tpl, idx) => createPlayerInstance('left', getTeamObj('buckland'), tpl, idx)),
      ...getTeamObj('rivendell').players.map((tpl, idx) => createPlayerInstance('right', getTeamObj('rivendell'), tpl, idx))
    ];
    ensureMatchReferee(state);
    setupFaceoff(FACEOFF_DOTS.center);
    updateHeaderVisuals();
    renderInspectorPills();
    updateInspectorHeader();
    resize();
    updateUI(true);
  }

  let last = performance.now();
  let uiTick = 0;
  function loop(now) {
    if (destroyed) return;
    const rawDt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!visible) {
      sfx.updateSkating({ ...state, paused: true }, rawDt);
      requestAnimationFrame(loop);
      return;
    }

    let simDt = 0;
    const pregameStep = pregame.isActive ? pregame.update(rawDt, state) : null;
    const replayStep = (!pregameStep && replay.isPlaying) ? replay.update(rawDt, state) : null;
    const cutsceneStep = (!pregameStep && !replayStep) ? cutscenes.update(rawDt, state) : null;

    if (!pregameStep && !replayStep && !cutsceneStep) {
      if (!state.paused && state.phase !== 'final') {
        const effSpeed = LIVE_BROADCAST_PACE * state.simSpeed;
        simDt = rawDt * effSpeed;
        const steps = Math.max(1, Math.ceil(effSpeed));
        const subDt = simDt / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(state, subDt, {
            onLog,
            onGoal,
            onPenalty: info => {
              if (!isFastSimming && visible) commentary.onPenalty(state, info);
            },
            onCutsceneEvent: ev => {
              if (!isFastSimming && visible) cutscenes.trigger(state, ev);
            },
            onShatterEvent: info => {
              if (!isFastSimming && visible) {
                commentary.onShatterEvent(state, info);
                if (info.stage === 'live_hit' || info.stage === 'big_ben_crash') {
                  replay.captureDeferredShatterHit(state, info.meta);
                } else if (info.stage === 'healed_return' || info.stage === 'big_ben_cleanup') {
                  updateHeaderVisuals();
                  renderInspectorPills();
                  updateInspectorHeader();
                  updateUI(true);
                }
              }
            },
            onShatterStoppage: victim => {
              if (isFastSimming || !visible) return false;
              const meta = victim.shatteredMeta || {};
              const didReplay = replay.launchDeferredShatterReplay(state, victim);
              if (didReplay) {
                commentary.onShatterEvent(state, { stage: 'stoppage_replay', meta });
                return true;
              }
              return launchStretcherAndVillagerForVictim(victim, meta);
            },
            onSignificantSave: info => {
              if (!isFastSimming) replay.triggerSaveReplay(state, info);
            },
            setupFaceoff,
            onPeriodEnd,
            onIntermissionEnd,
            onGoalCelebrationEnd: finalizeGame
          });
          replay.recordFrame(state, subDt);
          if (replay.isPlaying || cutscenes.isActive) break;
        }
      } else {
        replay.update(rawDt, state);
      }
    }

    const activeRenderState = pregameStep
      ? pregameStep.renderState
      : (replayStep ? replayStep.renderState : (cutsceneStep ? cutsceneStep.renderState : state));
    const activeSimDt = pregameStep
      ? pregameStep.simDt
      : (replayStep ? replayStep.replaySimDt : (cutsceneStep ? rawDt : simDt));

    sfx.updateSkating(
      (replayStep || cutsceneStep) ? { ...state, paused: true } : (pregameStep ? pregameStep.renderState : state),
      rawDt
    );
    if (!pregameStep && !replayStep && !cutsceneStep) commentary.tick(state, rawDt);
    if (viewMode === '2d' || !renderer3d) {
      drawRinkAndPlayers(canvas, ctx, activeRenderState);
    } else {
      renderer3d.render(activeRenderState, rawDt, activeSimDt);
    }

    uiTick += rawDt;
    if (uiTick > 0.1) {
      uiTick = 0;
      updateUI();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  return {
    state,
    renderer3d,
    commentary,
    replay,
    cutscenes,
    pregame,
    startMatchup,
    simToFinal,
    callMinorPenalty: (offender, callName = 'Slashing') => callMinorPenalty(offender, callName, state, onLog),
    triggerCleanShatterHit: (hitter, victim, nx = 1, ny = 0, closing = 42) =>
      triggerCleanShatterHit(hitter, victim, nx, ny, closing, state, onLog),
    registerLogos: registerTeamLogoOverrides,
    getLastResult: () => lastGameResult,
    setVisible: v => {
      visible = Boolean(v);
      if (visible) resize();
      else {
        state.paused = true;
        if (pregame.isActive) {
          pregame.cancel(true);
          setupFaceoff(FACEOFF_DOTS.center);
        }
        cutscenes.cancel();
        replay.cancelAll();
        commentary.stopAll(true);
      }
    },
    destroy: () => {
      destroyed = true;
      window.removeEventListener('keydown', onKeyDown);
      pregame.cancel(true);
      cutscenes.cancel();
      replay.cancelAll();
      commentary.stopAll(true);
      resizeObserver.disconnect();
      if (renderer3d && typeof renderer3d.dispose === 'function') renderer3d.dispose();
    }
  };
}

if (typeof window !== 'undefined') {
  window.HockeySimulatorWidget = { mountHockeySimulatorWidget, registerTeamLogoOverrides };
}
