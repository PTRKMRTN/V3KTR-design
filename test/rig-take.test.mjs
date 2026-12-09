// node --test test/rig-take.test.mjs   (Node 18+, no dependencies)
// Two guards on export()/import() that test/rig.test.mjs (the motion session's file) does not make fail:
//  1. a take made with an edited profile object is refused by the profile hash, not only by the profile name;
//  2. the rig keeps its own copy of an imported take (editing or transferring take.data afterwards changes nothing).
// Each check runs on the real rig.js and on a mutant copy of it that must fail it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SRC = fs.readFileSync(new URL('../motion/rig.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const load = src => import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
function sub(a, b) { if (!SRC.includes(a)) throw new Error('mutation changed nothing: ' + a.slice(0, 60)); return SRC.replace(a, () => b); }
const L = 6, SUBJ = [0, 1.3, 0];
const orbit = t => { const a = 2 * Math.PI * t / L; return { p: [-Math.sin(a) * 5, 1.6, -Math.cos(a) * 5], target: SUBJ, fov: 40 }; };

// returns the list of things that went wrong (empty = the guards hold)
function checks({ createRig, RIGS }) {
  const bad = [];
  // 1. two profile objects with the same name and one number different
  const A = { ...RIGS.gimbal }, B = { ...RIGS.gimbal, aim: RIGS.gimbal.aim + 0.25 }, A2 = { ...RIGS.gimbal };
  const o = p => ({ profile: p, seed: 3, loop: L });
  const take = createRig(o(A)).bake(orbit).export();
  try { createRig({ ...o(B), take }); bad.push('a take made with an edited profile object (same name, one value different) was accepted'); }
  catch (e) { if (!/take was made with/.test(e.message)) bad.push('the edited-profile refusal has the wrong message: ' + e.message); }
  try { createRig({ ...o(A2), take }); } catch (e) { bad.push('an identical profile object (a copy, same values) was refused: ' + e.message); }
  // 2. the rig keeps its own copy
  const t2 = createRig(o(A)).bake(orbit).export();
  const r = createRig({ ...o(A), take: t2 });
  const before = [0.7, 2.2, 4.9].map(t => JSON.stringify(r.sample(t)));
  t2.data.fill(123);
  const after = [0.7, 2.2, 4.9].map(t => JSON.stringify(r.sample(t)));
  if (before.join() !== after.join()) bad.push('editing take.data after import changed the rig (it keeps a view, not a copy)');
  const t3 = createRig(o(A)).bake(orbit).export(), r3 = createRig({ ...o(A), take: t3 });
  const s0 = JSON.stringify(r3.sample(2.2));
  structuredClone(t3, { transfer: [t3.data.buffer] }); // the take's buffer moves away
  if (JSON.stringify(r3.sample(2.2)) !== s0) bad.push('transferring take.data after import changed the rig');
  return bad;
}

test('the real rig.js passes both guards', async () => { assert.deepEqual(checks(await load(SRC)), []); });

const MUTANTS = [
  ['the profile hash left out of the take identity', sub('profileHash: hashStr(JSON.stringify(P)), ', ''), /edited profile object/],
  ['import keeps views of the take (subarray for slice)', sub("const det = {}, sto = {}; CH.forEach((c, j) => { det[c] = d.slice(j * n, (j + 1) * n); sto[c] = d.slice((7 + j) * n, (8 + j) * n); });",
    "const det = {}, sto = {}; CH.forEach((c, j) => { det[c] = d.subarray(j * n, (j + 1) * n); sto[c] = d.subarray((7 + j) * n, (8 + j) * n); });").replace('const Bp = d.slice(14 * n)', 'const Bp = d.subarray(14 * n)'), /keeps a view|transferring/],
];
for (const [name, src, expect] of MUTANTS) test('negative control: ' + name + ' fails a guard', async () => {
  const bad = checks(await load(src));
  assert.ok(bad.length > 0 && bad.some(b => expect.test(b)), `the guard must be able to fail (got: ${bad.join(' | ') || 'nothing'})`);
});
