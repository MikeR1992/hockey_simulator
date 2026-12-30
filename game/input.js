// ============================================================================
// game/input.js — Xbox / standard gamepad + keyboard input manager
// ----------------------------------------------------------------------------
// Every physical device (each gamepad, plus the keyboard) becomes an "input
// device" with a compact, network-serializable intent snapshot:
//   { mx, my, rx, ry, lt, rt, btn }   (sticks in [-1, 1], triggers in [0, 1])
// `btn` is a bitmask using the BTN constants below. Remote (networked) devices
// use exactly the same shape, so menus and on-ice control treat local and
// remote controllers identically.
// ============================================================================

export const BTN = {
  A: 1 << 0,
  B: 1 << 1,
  X: 1 << 2,
  Y: 1 << 3,
  LB: 1 << 4,
  RB: 1 << 5,
  LT: 1 << 6,
  RT: 1 << 7,
  BACK: 1 << 8,
  START: 1 << 9,
  L3: 1 << 10,
  R3: 1 << 11,
  UP: 1 << 12,
  DOWN: 1 << 13,
  LEFT: 1 << 14,
  RIGHT: 1 << 15,
  KB: 1 << 16 // flag: intent comes from a keyboard (no right stick)
};

// Standard-mapping gamepad button index -> BTN bit
const PAD_BUTTON_BITS = [
  BTN.A, BTN.B, BTN.X, BTN.Y, BTN.LB, BTN.RB, BTN.LT, BTN.RT,
  BTN.BACK, BTN.START, BTN.L3, BTN.R3, BTN.UP, BTN.DOWN, BTN.LEFT, BTN.RIGHT
];

export const EMPTY_INTENT = Object.freeze({ mx: 0, my: 0, rx: 0, ry: 0, lt: 0, rt: 0, btn: 0 });

export const KEYBOARD_HELP = [
  ['WASD / Arrows', 'Skate & carve fast punch-turns (menus: navigate)'],
  ['Shift', 'Hustle'],
  ['Q / E', 'Wide left / right deke & lateral juke (alternate Q↔E for toe-drag)'],
  ['R / Z', 'Spin-o-Rama 360° finesse move (with puck)'],
  ['Space', 'Shoot (tap wrist, hold slapshot) • D: poke check'],
  ['F', 'Pass (tap normal, hold ~1s for hard fast pass) • D: switch player'],
  ['V', 'Wrist shot • D: body check'],
  ['C', 'Protect puck (double-tap: Spin-o-Rama) • D: stick lift'],
  ['Enter / Esc', 'Confirm / Back • Pause'],
  ['Tab', 'Menus: toggle locked player (X)']
];

export const PAD_HELP = [
  ['LS', 'Skate & carve fast punch-turns (Up = toward attacking net)'],
  ['L3 / hold LT', 'Hustle'],
  ['RS ↑ (push forward)', 'Wrist / snap shot (or one-timer off-puck)'],
  ['RS ↓ then ↑ (pull back → forward)', 'Slapshot windup & fire (release to center to fake)'],
  ['RS ← / →', 'Wide deke & lateral juke (flick left↔right for toe-drag)'],
  ['Y', 'Spin-o-Rama 360° finesse move (with puck)'],
  ['RS (no puck)', 'Directional body check toward opponent'],
  ['RS (faceoff)', 'Flick on puck drop to win draw (↓ back, ←/→/↑ push)'],
  ['RT', 'Pass (tap normal, hold ~1s for hard fast pass) • D: switch player'],
  ['A', 'With puck: protect (double-tap: Spin-o-Rama) • Teammate has puck: call for pass • D: stick lift'],
  ['RB (defense)', 'Poke check (with puck: RB + RS ↑ shoots it up ice; RB alone does nothing)'],
  ['B (defense)', 'Switch player'],
  ['Start', 'Pause menu'],
  ['Menus', 'LS/D-pad move • A select • B back • X toggle locked player']
];

function radialDeadzone(x, y, dz = 0.18) {
  const mag = Math.hypot(x, y);
  if (mag < dz) return [0, 0];
  const scaled = Math.min(1, (mag - dz) / (1 - dz));
  return [(x / mag) * scaled, (y / mag) * scaled];
}

const round3 = v => Math.round(v * 1000) / 1000;

export function intentsEqual(a, b) {
  if (!a || !b) return false;
  return a.btn === b.btn && a.mx === b.mx && a.my === b.my && a.rx === b.rx && a.ry === b.ry && a.lt === b.lt && a.rt === b.rt;
}

export class InputManager {
  constructor(target = window) {
    this.devices = new Map(); // id -> { id, kind, name, index, cur, prev, lastActive }
    this.keys = new Set();
    this.enabled = true;
    this.keyboardCaptured = false; // when true, game keys call preventDefault
    this._kbActivated = false;
    this._listeners = new Set();
    this._onKeyDown = e => {
      if (this._isTypingTarget(e.target)) return;
      this.keys.add(e.code);
      this._kbActivated = true;
      if (this.keyboardCaptured && /^(Space|Tab|Arrow|KeyW|KeyA|KeyS|KeyD)/.test(e.code)) e.preventDefault();
    };
    this._onKeyUp = e => {
      this.keys.delete(e.code);
    };
    this._onBlur = () => this.keys.clear();
    target.addEventListener('keydown', this._onKeyDown);
    target.addEventListener('keyup', this._onKeyUp);
    target.addEventListener('blur', this._onBlur);
    window.addEventListener('gamepadconnected', e => this._emit('connected', e.gamepad));
    window.addEventListener('gamepaddisconnected', e => {
      this.devices.delete(`pad${e.gamepad.index}`);
      this._emit('disconnected', e.gamepad);
    });
  }

  on(fn) { this._listeners.add(fn); return () => this._listeners.delete(fn); }
  _emit(type, payload) { for (const fn of this._listeners) { try { fn(type, payload); } catch (_) { /* ignore */ } } }

  _isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  _readKeyboard() {
    const k = c => this.keys.has(c);
    let mx = 0, my = 0, btn = 0;
    if (k('KeyA') || k('ArrowLeft')) { mx -= 1; }
    if (k('KeyD') || k('ArrowRight')) { mx += 1; }
    if (k('KeyW') || k('ArrowUp')) { my -= 1; }
    if (k('KeyS') || k('ArrowDown')) { my += 1; }
    if (k('ArrowLeft') || k('KeyA')) btn |= BTN.LEFT;
    if (k('ArrowRight') || k('KeyD')) btn |= BTN.RIGHT;
    if (k('ArrowUp') || k('KeyW')) btn |= BTN.UP;
    if (k('ArrowDown') || k('KeyS')) btn |= BTN.DOWN;
    const mag = Math.hypot(mx, my);
    if (mag > 1) { mx /= mag; my /= mag; }
    let rx = 0;
    if (k('KeyQ')) rx -= 1;
    if (k('KeyE')) rx += 1;
    if (k('ShiftLeft') || k('ShiftRight')) btn |= BTN.L3;
    if (k('Space')) btn |= BTN.RB;
    if (k('KeyF')) btn |= BTN.RT;
    if (k('KeyV')) btn |= BTN.X;
    if (k('KeyC')) btn |= BTN.A;
    if (k('KeyR') || k('KeyZ')) btn |= BTN.Y;
    if (k('Enter') || k('NumpadEnter')) btn |= BTN.A | BTN.START;
    if (k('Escape') || k('Backspace')) btn |= BTN.B | BTN.BACK;
    if (k('Tab')) btn |= BTN.X;
    return { mx, my, rx, ry: 0, lt: 0, rt: (btn & BTN.RT) ? 1 : 0, btn };
  }

  _readPad(gp) {
    const ax = gp.axes || [];
    const [mx, my] = radialDeadzone(ax[0] || 0, ax[1] || 0);
    const [rx, ry] = radialDeadzone(ax[2] || 0, ax[3] || 0, 0.22);
    let btn = 0;
    const b = gp.buttons || [];
    for (let i = 0; i < PAD_BUTTON_BITS.length && i < b.length; i++) {
      const pressed = typeof b[i] === 'object' ? (b[i].pressed || b[i].value > 0.5) : b[i] > 0.5;
      if (pressed) btn |= PAD_BUTTON_BITS[i];
    }
    const lt = b[6] ? (typeof b[6] === 'object' ? b[6].value : b[6]) : 0;
    const rt = b[7] ? (typeof b[7] === 'object' ? b[7].value : b[7]) : 0;
    // Treat strong LS deflection as D-pad for menus (bits are separate from stick values)
    if (mx < -0.6) btn |= BTN.LEFT;
    if (mx > 0.6) btn |= BTN.RIGHT;
    if (my < -0.6) btn |= BTN.UP;
    if (my > 0.6) btn |= BTN.DOWN;
    return { mx: round3(mx), my: round3(my), rx: round3(rx), ry: round3(ry), lt: round3(lt), rt: round3(rt), btn };
  }

  /** Poll all devices; call once per animation frame. */
  poll() {
    const now = performance.now();
    if (this._kbActivated || this.devices.has('kb')) {
      let d = this.devices.get('kb');
      if (!d) {
        d = { id: 'kb', kind: 'keyboard', name: 'Keyboard', index: -1, cur: { ...EMPTY_INTENT }, prev: { ...EMPTY_INTENT }, lastActive: now };
        this.devices.set('kb', d);
        this._emit('added', d);
      }
      d.prev = d.cur;
      d.cur = this.enabled ? this._readKeyboard() : { ...EMPTY_INTENT };
      if (d.cur.btn || d.cur.mx || d.cur.my) d.lastActive = now;
    }
    const pads = (navigator.getGamepads && navigator.getGamepads()) || [];
    const seenPadIds = new Set();
    for (let idx = 0; idx < pads.length; idx++) {
      const gp = pads[idx];
      if (!gp || !gp.connected) continue;
      const padIndex = typeof gp.index === 'number' ? gp.index : idx;
      const id = `pad${padIndex}`;
      seenPadIds.add(id);
      let d = this.devices.get(id);
      if (!d) {
        const nm = String(gp.id || 'Gamepad').replace(/\(.*?\)/g, '').trim() || 'Gamepad';
        d = {
          id,
          kind: 'gamepad',
          name: /xbox|xinput/i.test(gp.id) ? 'Xbox Controller' : nm.slice(0, 28),
          index: padIndex,
          cur: { ...EMPTY_INTENT },
          prev: { ...EMPTY_INTENT },
          lastActive: now,
          pad: gp
        };
        this.devices.set(id, d);
        this._emit('added', d);
      }
      d.pad = gp;
      d.prev = d.cur;
      d.cur = this.enabled ? this._readPad(gp) : { ...EMPTY_INTENT };
      if (d.cur.btn || Math.abs(d.cur.mx) > 0.2 || Math.abs(d.cur.my) > 0.2 || Math.abs(d.cur.rx) > 0.25 || Math.abs(d.cur.ry) > 0.25) {
        d.lastActive = now;
      }
    }
    for (const [id, d] of this.devices) {
      if (d.kind === 'gamepad' && !seenPadIds.has(id)) {
        this.devices.delete(id);
        this._emit('disconnected', d.pad || { index: d.index, id: d.name });
      }
    }
    return this.devices;
  }

  list() { return Array.from(this.devices.values()); }

  rumble(id, strong = 0.6, weak = 0.4, ms = 140) {
    const d = this.devices.get(id);
    const act = d && d.pad && d.pad.vibrationActuator;
    if (act && typeof act.playEffect === 'function') {
      act.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {});
    }
  }
}

// Edge helpers usable on any {cur, prev} pair (local or remote device)
export const isDown = (d, bit) => Boolean(d && d.cur && (d.cur.btn & bit));
export const wasPressed = (d, bit) => Boolean(d && d.cur && (d.cur.btn & bit) && !((d.prev && d.prev.btn) & bit));
export const wasReleased = (d, bit) => Boolean(d && d.prev && (d.prev.btn & bit) && !((d.cur && d.cur.btn) & bit));
