'use strict';

// One detector per walk. Coordinates are WGS84 [longitude, latitude], times in ms.
// Keeps only the current candidate and arrival latch, never a location history.
function createProximity(centres) {
  const ENTER = 50, EXIT = 65, MAX_ERROR = 50;
  const FRESH_MS = 15000, DWELL_MS = 4000;
  const rad = Math.PI / 180;
  const points = Object.entries(centres);
  const valid = (lon, lat) => Number.isFinite(lon) && Math.abs(lon) <= 180 &&
    Number.isFinite(lat) && Math.abs(lat) <= 90;
  if (!points.length || points.some(([, p]) => !Array.isArray(p) || !valid(p[0], p[1]))) {
    throw new TypeError('Expected WGS84 building centres');
  }

  function metres(lon, lat, x, y) {
    const a = Math.sin((y - lat) * rad / 2) ** 2 +
      Math.cos(lat * rad) * Math.cos(y * rad) * Math.sin((x - lon) * rad / 2) ** 2;
    return 12742017.6 * Math.asin(Math.sqrt(Math.min(1, a)));
  }

  let pending, arrived, latest;
  function reset() {
    pending = arrived = null;
    latest = -Infinity;
  }
  reset();

  function update(fix, now = Date.now()) {
    const {longitude, latitude, accuracy, timestamp} = fix || {};
    let id = '', distance = Infinity, second = Infinity, fromArrival = Infinity;
    const result = (status, trigger = null) => ({status, id, distance, trigger});
    function pause(status) {
      pending = null;
      return result(status);
    }

    if (!valid(longitude, latitude)) return pause('weak');
    for (const [key, [lon, lat]] of points) {
      const d = metres(longitude, latitude, lon, lat);
      if (key === arrived) fromArrival = d;
      if (d < distance) {
        second = distance;
        distance = d;
        id = key;
      } else if (d < second) second = d;
    }
    if (!Number.isFinite(timestamp) || !Number.isFinite(now) || timestamp < latest ||
        now - timestamp > FRESH_MS || timestamp - now > 1000) return pause('stale');
    latest = timestamp;
    if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > MAX_ERROR) return pause('weak');
    // A weak fix must not release a visit lock. Leaving the 50–65 m band does.
    if (fromArrival > EXIT) arrived = null;
    if (distance > ENTER) return pause('far');
    // Two buildings can be only 34 m apart. Do not guess at the midpoint.
    if (second - distance <= Math.max(6, 1.25 * accuracy)) return pause('ambiguous');
    if (id === arrived) return pause('ready');

    // A new nearest building needs confirmation even if the previous one is
    // still within EXIT. This permits walking directly between adjacent sites.
    const same = pending && pending.id === id && now - pending.firstSeen <= FRESH_MS;
    const consistent = same && metres(longitude, latitude, pending.lon, pending.lat) <=
      Math.max(25, accuracy + pending.accuracy);
    const freshPair = consistent && timestamp > pending.timestamp;
    // Stationary phones may not emit a second watchPosition callback. A timer
    // may recheck the *unchanged* recent fix; never advance its timestamp.
    const dwell = consistent && timestamp === pending.timestamp && accuracy <= 20 &&
      longitude === pending.lon && latitude === pending.lat && accuracy === pending.accuracy &&
      now - pending.firstSeen >= DWELL_MS;
    if (freshPair || dwell) {
      arrived = id;
      pending = null;
      return result('ready', id);
    }
    if (!consistent || pending.lon !== longitude || pending.lat !== latitude || pending.accuracy !== accuracy) {
      pending = {id, lon: longitude, lat: latitude, accuracy, timestamp, firstSeen: now};
    }
    return result('near');
  }

  return {update, reset};
}
