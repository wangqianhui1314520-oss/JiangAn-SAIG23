'use strict';
// Deterministic synthetic WGS84 fixes, not a field test. No DOM or network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
const centres = vm.runInNewContext(read('map.js') + ';CENTRES');
const detector = vm.runInNewContext(read('proximity.js') + ';createProximity')(centres);
const ids = require('../data.json').buildings.map(b => b.id);
assert.equal(ids.length, 10);
assert.deepEqual(Object.keys(centres).sort(), [...ids].sort());
const fix = (point, timestamp, accuracy = 8) => {
  const [longitude, latitude] = typeof point === 'string' ? centres[point] : point;
  return {longitude, latitude, timestamp, accuracy};
};
let count = 0;
function check(sample, now, status, trigger = null, id) {
  const result = detector.update(sample, now);
  const msg = JSON.stringify({sample, now, result});
  assert.equal(result.status, status, msg);
  assert.equal(result.trigger, trigger, msg);
  if (id !== undefined) assert.equal(result.id, id, msg);
  count++;
  return result;
}

// The complete route includes long jumps: a new site needs two readings, not a
// time-based lockout. Arrival emits only once, even for a stationary device.
for (const [i, id] of ids.entries()) {
  const t = 5000 * i;
  const r = check(fix(id, t), t, 'near', null, id);
  assert.equal(r.distance, 0);
  check(fix(id, t + 1000), t + 1000, 'ready', id, id);
  check(fix(id, t + 2000), t + 2000, 'ready', null, id);
}

// Closely spaced neighbours: focus must not bounce on the bisector. Walking
// directly from one to the other must still work within the old exit radius.
detector.reset();
const between = k => centres.bagong.map((v, j) => v + k * (centres.august[j] - v));
check(fix('bagong', 0), 0, 'near');
check(fix('bagong', 1000), 1000, 'ready', 'bagong');
check(fix(between(.48), 2000, 4), 2000, 'ambiguous', null, 'bagong');
check(fix(between(.52), 3000, 4), 3000, 'ambiguous', null, 'august');
check(fix('august', 4000, 31), 4000, 'ambiguous');
check(fix('august', 5000), 5000, 'near');
check(fix('bagong', 6000), 6000, 'ready');
check(fix('august', 7000), 7000, 'near');
check(fix('august', 8000), 8000, 'ready', 'august');

// Non-overlapping buffer at the isolated rail station; north offsets in metres.
detector.reset();
const north = m => [centres.dazhi[0], centres.dazhi[1] + m / 6371008.8 * 180 / Math.PI];
const station = (m, t, status, trigger = null, accuracy = 8) =>
  check(fix(north(m), t, accuracy), t, status, trigger, 'dazhi');
assert.ok(Math.abs(station(50.1, 0, 'far').distance - 50.1) < .00001);
station(49.9, 1000, 'near');
station(49.5, 2000, 'ready', 'dazhi');
station(58, 3000, 'far');
station(48, 4000, 'ready');
station(90, 5000, 'weak', null, 51);
station(46, 6000, 'ready');
station(66, 7000, 'far');
station(40, 8000, 'near');
station(-35, 9000, 'near'); // Large GPS jump within one building's radius.
station(-36, 10000, 'ready', 'dazhi');

// Timer replay must neither count as another observation nor renew the fix.
detector.reset();
const still = fix('dazhi', 12000, 20);
check(still, 12000, 'near');
check(still, 15999, 'near');
check(still, 16000, 'ready', 'dazhi');
check(still, 26000, 'ready');
check(still, 27001, 'stale');
detector.reset();
const poor = fix('dazhi', 1000, 50);
check(poor, 1000, 'near');
check(poor, 6000, 'near');
check(fix('dazhi', 7000, 50), 7000, 'ready', 'dazhi');

// Bad quality, stale, reordered or incomplete readings cannot cause playback.
detector.reset();
check(fix('citi', 0), 15001, 'stale');
check(fix('citi', 20000), 16000, 'stale');
check(fix('citi', 17000), 17000, 'near');
check(fix('citi', 15000), 18000, 'stale');
check(fix('citi', 19000), 19000, 'near');
for (const accuracy of [51, -1, NaN, Infinity, null]) {
  check(fix('citi', 20000, accuracy), 20000, 'weak');
}
check(fix([181, 30], 21000), 21000, 'weak', null, '');
check(fix([114, NaN], 22000), 22000, 'weak', null, '');
check(null, 23000, 'weak');
check(fix('citi', undefined), 24000, 'stale');
check(fix('citi', 25000), 25000, 'near');
check(fix('citi', 26000), 26000, 'ready', 'citi');
detector.reset();
check(fix('citi', 27000), 27000, 'near');
check(fix([0, 0], 28000), 28000, 'far');
console.log('PROXIMITY=OK PLACES=' + ids.length + ' FIXES=' + count +
  ' NEIGHBOURS=OK HYSTERESIS=OK DWELL=OK QUALITY=OK RESET=OK');
