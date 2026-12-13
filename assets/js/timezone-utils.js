/* Shared IANA timezone conversion. Display locale and default zone are Turkish. */
(function () {
  'use strict';
  function parts(date, zone) {
    const values = {};
    for (const part of new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(date))
      if (part.type !== 'literal') values[part.type] = Number(part.value);
    return values;
  }
  function toInputValue(date, zone) {
    const p = parts(date, zone),
      pad = (v) => String(v).padStart(2, '0');
    return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
  }
  function wallTimeToDate(value, zone) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
    if (!match) return null;
    const [, y, m, d, h, min, sec = '0'] = match;
    const target = Date.UTC(+y, +m - 1, +d, +h, +min, +sec);
    let candidate = target;
    for (let i = 0; i < 4; i++) {
      const p = parts(new Date(candidate), zone);
      const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - candidate;
      const next = target - offset;
      if (next === candidate) break;
      candidate = next;
    }
    const result = new Date(candidate),
      p = parts(result, zone);
    return p.year === +y && p.month === +m && p.day === +d && p.hour === +h && p.minute === +min
      ? result
      : null;
  }
  window.VeridostuTime = { toInputValue, wallTimeToDate };
})();
