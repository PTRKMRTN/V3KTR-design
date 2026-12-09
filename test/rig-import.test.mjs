// node --test test/rig-import.test.mjs   (Node 18+, no dependencies)
// rig.import() uses no field of a take it has not checked (v0.41.229, rig.js 0.3.0, take format 2). Warm, n and m come from loop and duration
// (one shared helper with bake()); periodic is re-derived from the take's own ends and base track (bake's own seam test, shared) and must match the claim.
//  1. a take from export() round-trips bit for bit on all 8 rigs, looped and one-shot, at 24 probe times;
//  2. six planted faults in a take (and a warm written as a string) each make import() throw;
//  3. each guard, taken out of a copy of rig.js, lets its faults through (a guard that cannot fail proves nothing).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SRC = fs.readFileSync(new URL('../motion/rig.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const load = src => import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
function drop(re) { const n = SRC.split('\n').filter(l => re.test(l)).length; if (n !== 1) throw new Error(`mutation matched ${n} lines: ${re}`); return SRC.split('\n').filter(l => !re.test(l)).join('\n'); }
const L = 6, SUBJ = [0, 1.3, 0];
const orbit = t => { const a = 2 * Math.PI * t / L; return { p: [-Math.sin(a) * 5, 1.6, -Math.cos(a) * 5], target: SUBJ, fov: 40 }; };
const dolly = t => ({ p: [0, 1.6, -6 + t], target: SUBJ, fov: 40 });
const flat = o => [...o.dp, o.dyaw, o.dpitch, o.droll, o.fovScale, o.dfocus];
const PROBES = Array.from({ length: 24 }, (_, i) => i / 23 * L);

// returns the list of things that went wrong (empty = every guard holds)
function checks({ createRig, RIG_IDS }) {
  const bad = [];
  // 1. the round trip is exact, on every rig
  for (const id of RIG_IDS) for (const [name, mv, extra] of [['looped orbit', orbit, {}], ['one-shot dolly', dolly, { loop: null, duration: L }]]) {
    const opts = { profile: id, seed: 5, key: 'cam1', loop: L, unitsPerMetre: 10, ...extra };
    const a = createRig(opts).bake(mv);
    let b; try { b = createRig({ ...opts, take: structuredClone(a.export()) }); } catch (e) { bad.push(`round trip: ${id} ${name} was refused: ${e.message}`); continue; }
    if (b.periodic !== a.periodic) bad.push(`round trip: ${id} ${name} periodic ${b.periodic} != ${a.periodic}`);
    for (const t of PROBES) { try { assert.deepEqual(flat(b.sample(t, { amount: 1.3 })), flat(a.sample(t, { amount: 1.3 }))); } catch (e) { bad.push(`round trip: ${id} ${name} differs at t = ${t}`); break; } }
  }
  // 2. six planted faults (the n fault twice: padded data is also caught by the size check, so only the unpadded one proves the n guard)
  const gOpts = { profile: 'gimbal', seed: 1, loop: L }, sOpts = { profile: 'gimbal', seed: 1, loop: null, duration: L };
  const loopTake = createRig(gOpts).bake(orbit).export(), shotTake = createRig(sOpts).bake(dolly).export();
  if (loopTake.periodic !== true || shotTake.periodic !== false) bad.push('setup: the looped orbit take must be periodic and the one-shot take must not be');
  const ends = loopTake.ends.slice(); ends[0] += 0.001; // 1 mm
  const padded = new Float64Array(14 * (loopTake.n + 1) + 3 * (loopTake.m + 1)); padded.set(loopTake.data);
  const FAULTS = [
    ['warm + 1', gOpts, { ...loopTake, warm: loopTake.warm + 1 }, /warm/],
    ['n + 1 with data padded to match', gOpts, { ...loopTake, n: loopTake.n + 1, data: padded }, /n =|wrong size/],
    ['n + 1, data unchanged', gOpts, { ...loopTake, n: loopTake.n + 1 }, /n =/],
    ['periodic flipped on a looped gimbal orbit take', gOpts, { ...loopTake, periodic: !loopTake.periodic }, /periodic/],
    ['periodic: true on a one-shot take', sOpts, { ...shotTake, periodic: true }, /periodic/],
    ['one ends value moved by 1 mm on a periodic take', gOpts, { ...loopTake, ends }, /periodic/],
    ['v: 1', gOpts, { ...loopTake, v: 1 }, /take format/],
    ['warm as the string "12" (the message must show it is a string)', gOpts, { ...loopTake, warm: String(loopTake.warm) }, /warm = "12"/],
  ];
  for (const [name, o, take, why] of FAULTS) {
    try { createRig({ ...o, take }); bad.push(`planted fault accepted: ${name}`); }
    catch (e) { if (!why.test(e.message)) bad.push(`planted fault "${name}" threw the wrong message: ${e.message}`); }
  }
  // the untouched takes still import (a guard that refuses everything would pass the faults)
  for (const [o, take] of [[gOpts, loopTake], [sOpts, shotTake]]) { try { createRig({ ...o, take }); } catch (e) { bad.push('an untouched take was refused: ' + e.message); } }
  return bad;
}

test('the real rig.js: exact round trip on 8 rigs and all six planted faults refused', async () => { assert.deepEqual(checks(await load(SRC)), []); });

const MUTANTS = [
  ['the format check taken out', SRC.replace('if (!k || k.v !== TAKE_V) throw', 'if (!k) throw'), /planted fault accepted: v: 1/],
  ['the warm check taken out', drop(/^\s*if \(k\.warm !== sh\.warm\)/), /planted fault accepted: warm \+ 1/],
  ['the n check taken out', drop(/^\s*if \(k\.n !== n\) throw/), /planted fault accepted: n \+ 1/],
  ['the periodic check taken out (flipped looped take)', drop(/^\s*if \(k\.periodic !== periodic\) throw/), /planted fault accepted: periodic flipped/],
  ['the periodic check taken out (periodic on a one-shot take)', drop(/^\s*if \(k\.periodic !== periodic\) throw/), /planted fault accepted: periodic: true on a one-shot/],
  ['the periodic check taken out (an end moved by 1 mm)', drop(/^\s*if \(k\.periodic !== periodic\) throw/), /planted fault accepted: one ends value/],
];
for (const [name, src, expect] of MUTANTS) test('negative control: ' + name + ' goes red', async () => {
  const bad = checks(await load(src));
  assert.ok(bad.some(b => expect.test(b)), `the check must be able to fail (got: ${bad.join(' | ') || 'nothing'})`);
});
