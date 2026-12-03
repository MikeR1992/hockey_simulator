#!/usr/bin/env node
// ============================================================================
// scripts/sim_game_cli.mjs — Headless Game Simulator CLI for MEHL Integration
// ============================================================================
// Allows external repos (Python, Node, shell, CI) to simulate a full 3-period +
// sudden-death OT game using the exact same physics & Utility AI as the 3D app.
//
// Usage:
//   node scripts/sim_game_cli.mjs --demo
//   node scripts/sim_game_cli.mjs matchup_input.json [game_result.json]
//   cat matchup_input.json | node scripts/sim_game_cli.mjs > game_result.json

import fs from 'node:fs';
import { simulateGameHeadless, SAMPLE_MEHL_MATCHUPS } from '../mehl_bridge.js';

const args = process.argv.slice(2);

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  let rawInput;
  let outPath = null;

  if (args.includes('--demo')) {
    rawInput = SAMPLE_MEHL_MATCHUPS.bounders_at_arrows;
  } else if (args.length >= 1 && !args[0].startsWith('-')) {
    rawInput = JSON.parse(fs.readFileSync(args[0], 'utf8'));
    if (args[1]) outPath = args[1];
  } else if (!process.stdin.isTTY) {
    const stdinStr = await readStdin();
    rawInput = stdinStr.trim() ? JSON.parse(stdinStr) : SAMPLE_MEHL_MATCHUPS.bounders_at_arrows;
  } else {
    rawInput = SAMPLE_MEHL_MATCHUPS.bounders_at_arrows;
  }

  const result = simulateGameHeadless(rawInput);
  const jsonOut = JSON.stringify(result, null, 2);

  if (outPath) {
    fs.writeFileSync(outPath, jsonOut + '\n', 'utf8');
  } else {
    process.stdout.write(jsonOut + '\n');
  }
}

main().catch(err => {
  console.error('MEHL headless simulation failed:', err);
  process.exit(1);
});
