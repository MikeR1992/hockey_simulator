#!/usr/bin/env python3
"""
Hockey Simulator — built-in neural commentary voices (Piper TTS sidecar).

Started automatically by scripts/game_server.mjs when the MEHL server is not
running, so the playable game always gets the same two neural announcers the
MEHL broadcast booth uses:

  - pbp   (Halbarad — Play-by-Play):        en_US-ryan-medium
  - color (Bilbo    — Color & Lore Analyst): en_GB-alan-medium

Voice settings and pronunciation respellings mirror MEHL/webapp/tts_engine.py.
Voice models are shared with MEHL (~/.cache/mehl_piper_voices) and downloaded
once from Hugging Face if missing.

Endpoints (127.0.0.1 only):
  GET  /api/tts/status
  POST /api/tts            {"speaker": "pbp"|"color", "text": "..."}  -> audio/wav
  GET  /api/tts?speaker=..&text=..                                    -> audio/wav

Usage: python scripts/tts_sidecar.py [--port 0]
Prints "TTS_PORT <n>" once listening and "TTS_READY" once the voices are warm.
"""

from __future__ import annotations

import argparse
import io
import json
import os
import re
import sys
import threading
import urllib.parse
import urllib.request
import wave
from collections import OrderedDict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Dict, Optional, Tuple

VOICE_CACHE_DIR = os.path.expanduser(
    os.environ.get("MEHL_PIPER_VOICES_DIR", "~/.cache/mehl_piper_voices")
)
HF_BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main"

SPEAKER_CONFIGS = {
    "pbp": {
        "voice_name": "en_US-ryan-medium",
        "hf_path": "en/en_US/ryan/medium",
        "display_name": "Halbarad",
        "role": "Play-by-Play",
        "length_scale": 0.84,
        "noise_scale": 0.667,
        "noise_w_scale": 0.80,
    },
    "color": {
        "voice_name": "en_GB-alan-medium",
        "hf_path": "en/en_GB/alan/medium",
        "display_name": "Bilbo",
        "role": "Color & Lore Analyst",
        "length_scale": 0.95,
        "noise_scale": 0.667,
        "noise_w_scale": 0.80,
    },
}

# Same phonetic respellings as MEHL/webapp/tts_engine.py
_PRONUNCIATION_RULES: Tuple[Tuple[re.Pattern, str], ...] = tuple(
    (re.compile(pat, re.IGNORECASE), repl)
    for pat, repl in [
        (r"\bMEHL\b", "M. E. H. L."),
        (r"\b[ÉE]owyn\b", "Ay-oh-win"),
        (r"\b[ÉE]omer\b", "Ay-oh-mair"),
        (r"\bTh[ée]oden\b", "Thay-oh-den"),
        (r"\bOsgiliath\b", "Oz-gilly-ath"),
        (r"\bMinas\s+Tirith\b", "Minnas Teerith"),
        (r"\bLothl[óo]rien\b", "Loth-lorien"),
        (r"\bC[íi]rdan\b", "Keer-dahn"),
        (r"\bD[áa]in\b", "Dah-in"),
        (r"\bSm[ée]agol\b", "Smee-gull"),
        (r"\bD[ée]agol\b", "Day-gull"),
        (r"\bGl[óo]in\b", "Glow-in"),
        (r"\b[ÓO]in\b", "Oh-in"),
        (r"\bCeleborn\b", "Kell-eh-born"),
        (r"\bR[úu]mil\b", "Roo-mill"),
        (r"\bUgl[úu]k\b", "Oog-look"),
        (r"\bGrishn[áa]kh\b", "Grish-nahk"),
        (r"\b Beregrond\b", " Bair-eh-gond"),
        (r"\bBeregond\b", "Bair-eh-gond"),
        (r"\bHalbarad\b", "Hal-bah-rad"),
        (r"\b Caras\s+Galadhon\b", " Kah-ras Gah-lah-don"),
        (r"\b2OT\b", "double overtime"),
        (r"\b3OT\b", "triple overtime"),
        (r"\bSOG\b", "shots on goal"),
        (r"\bSV%\b", "save percentage"),
        (r"\bGAA\b", "goals against average"),
    ]
)


def normalize_spoken_text(raw: str) -> str:
    txt = (raw or "").strip()
    if not txt:
        return ""
    txt = txt.replace("—", ", ").replace("–", " to ").replace("•", ",")
    for regex, repl in _PRONUNCIATION_RULES:
        txt = regex.sub(repl, txt)
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt[:340]


def _import_piper():
    try:
        from piper_tts import PiperVoice, SynthesisConfig  # piper-tts >= 1.4
    except ImportError:
        from piper import PiperVoice, SynthesisConfig  # older piper-tts 1.3
    return PiperVoice, SynthesisConfig


def _download(url: str, dest: str) -> None:
    tmp = dest + ".part"
    req = urllib.request.Request(url, headers={"User-Agent": "hockey-simulator-tts"})
    with urllib.request.urlopen(req, timeout=60) as resp, open(tmp, "wb") as out:
        while True:
            chunk = resp.read(1 << 16)
            if not chunk:
                break
            out.write(chunk)
    os.replace(tmp, dest)


class Engine:
    def __init__(self) -> None:
        self.voices: Dict[str, object] = {}
        self.cfgs: Dict[str, object] = {}
        self.locks = {k: threading.Lock() for k in SPEAKER_CONFIGS}
        self.cache_lock = threading.Lock()
        self.cache: "OrderedDict[Tuple[str, str], bytes]" = OrderedDict()
        self.ready = False
        self.loading = True
        self.stage = "starting"
        self.error: Optional[str] = None
        self.ready_event = threading.Event()

    def status(self) -> Dict[str, object]:
        return {
            "available": self.ready or self.loading,
            "ready": self.ready,
            "loading": self.loading,
            "stage": self.stage,
            "error": self.error,
            "engine": "piper-tts (built-in game server voices)",
            "speakers": {
                k: {"name": v["display_name"], "role": v["role"], "voice": v["voice_name"]}
                for k, v in SPEAKER_CONFIGS.items()
            },
        }

    def load(self) -> None:
        try:
            PiperVoice, SynthesisConfig = _import_piper()
            os.makedirs(VOICE_CACHE_DIR, exist_ok=True)
            for cfg in SPEAKER_CONFIGS.values():
                vname = cfg["voice_name"]
                for ext in (".onnx.json", ".onnx"):
                    dest = os.path.join(VOICE_CACHE_DIR, vname + ext)
                    if not os.path.exists(dest):
                        self.stage = f"downloading {vname}{ext}"
                        print(f"[tts] downloading {vname}{ext} …", flush=True)
                        _download(f"{HF_BASE}/{cfg['hf_path']}/{vname}{ext}?download=true", dest)
            for key, cfg in SPEAKER_CONFIGS.items():
                self.stage = f"loading {cfg['voice_name']}"
                voice = PiperVoice.load(os.path.join(VOICE_CACHE_DIR, cfg["voice_name"] + ".onnx"))
                syn = SynthesisConfig(
                    length_scale=float(cfg["length_scale"]),
                    noise_scale=float(cfg["noise_scale"]),
                    noise_w_scale=float(cfg["noise_w_scale"]),
                )
                buf = io.BytesIO()
                with wave.open(buf, "wb") as wf:
                    voice.synthesize_wav("Game on.", wf, syn)
                self.voices[key] = voice
                self.cfgs[key] = syn
            self.ready = True
            self.stage = "ready"
            print("TTS_READY", flush=True)
        except Exception as exc:  # noqa: BLE001
            self.error = f"{type(exc).__name__}: {exc}"
            self.stage = "failed"
            print(f"TTS_FAILED {self.error}", flush=True)
        finally:
            self.loading = False
            self.ready_event.set()

    def synthesize(self, speaker: str, text: str) -> bytes:
        spk = "color" if str(speaker).lower().strip() == "color" else "pbp"
        spoken = normalize_spoken_text(text)
        if not spoken:
            raise ValueError("Empty commentary text.")
        key = (spk, spoken)
        with self.cache_lock:
            hit = self.cache.get(key)
            if hit is not None:
                self.cache.move_to_end(key)
                return hit
        if not self.ready:
            raise RuntimeError(self.error or f"voices not ready ({self.stage})")
        with self.locks[spk]:
            buf = io.BytesIO()
            with wave.open(buf, "wb") as wf:
                self.voices[spk].synthesize_wav(spoken, wf, self.cfgs[spk])  # type: ignore[attr-defined]
            data = buf.getvalue()
        with self.cache_lock:
            self.cache[key] = data
            if len(self.cache) > 384:
                self.cache.popitem(last=False)
        return data


ENGINE = Engine()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *_args) -> None:  # keep the game console quiet
        pass

    def _send(self, status: int, body: bytes, ctype: str) -> None:
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, status: int, obj) -> None:
        self._send(status, json.dumps(obj).encode("utf-8"), "application/json")

    def _speak(self, speaker: str, text: str) -> None:
        try:
            wav = ENGINE.synthesize(speaker, text)
        except ValueError as exc:
            return self._json(400, {"detail": str(exc)})
        except Exception as exc:  # noqa: BLE001
            return self._json(503, {"detail": str(exc), "stage": ENGINE.stage})
        self._send(200, wav, "audio/wav")

    def do_GET(self) -> None:  # noqa: N802
        url = urllib.parse.urlsplit(self.path)
        if url.path.rstrip("/") == "/api/tts/status":
            return self._json(200, ENGINE.status())
        if url.path.rstrip("/") == "/api/tts":
            q = urllib.parse.parse_qs(url.query)
            return self._speak((q.get("speaker") or ["pbp"])[0], (q.get("text") or [""])[0])
        self._json(404, {"detail": "not found"})

    do_HEAD = do_GET

    def do_POST(self) -> None:  # noqa: N802
        url = urllib.parse.urlsplit(self.path)
        if url.path.rstrip("/") != "/api/tts":
            return self._json(404, {"detail": "not found"})
        try:
            n = int(self.headers.get("Content-Length") or 0)
            payload = json.loads(self.rfile.read(min(n, 65536)) or b"{}")
        except Exception:  # noqa: BLE001
            return self._json(400, {"detail": "invalid JSON"})
        self._speak(str(payload.get("speaker") or "pbp"), str(payload.get("text") or ""))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=0)
    ap.add_argument("--check", action="store_true", help="exit 0 if piper-tts is importable")
    args = ap.parse_args()
    if args.check:
        _import_piper()
        print("piper-tts OK")
        return
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    server.daemon_threads = True
    print(f"TTS_PORT {server.server_address[1]}", flush=True)
    threading.Thread(target=ENGINE.load, daemon=True, name="piper-load").start()

    # Exit when the parent game server goes away (stdin closes).
    def _watch_parent() -> None:
        try:
            while sys.stdin.read(1):
                pass
        except Exception:  # noqa: BLE001
            pass
        os._exit(0)

    if not sys.stdin.isatty():
        threading.Thread(target=_watch_parent, daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
