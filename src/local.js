import {durationDay, durationHour, durationMinute, durationSecond} from "./duration.js";

export const minTime = -8640000000000000;
export const maxTime = -minTime;

export function fixedLocalZone() {
  const {timeZone} = new Intl.DateTimeFormat().resolvedOptions();
  return timeZone === "UTC" || /^Etc\/(?:UTC|GMT(?:[+-]\d+)?)$/.test(timeZone);
}

export function findOffsetChange(start, stop, offsetAt, offset = offsetAt(start)) {
  if (offsetAt(stop) === offset) return;
  while (Math.abs(stop - start) > 1) {
    const middle = start + Math.trunc((stop - start) / 2);
    if (offsetAt(middle) === offset) start = middle;
    else stop = middle;
  }
  return stop;
}

function localDateNumber(date) {
  const clock = date.getHours() * durationHour + date.getMinutes() * durationMinute
    + date.getSeconds() * durationSecond + date.getMilliseconds();
  return Math.round((+date - date.getTimezoneOffset() * durationMinute - clock) / durationDay);
}

function timezoneOffset(time) {
  return new Date(time).getTimezoneOffset();
}

function skippedDates(start, stop, first, last, stride) {
  const lower = Math.min(first, last), upper = Math.max(first, last);
  if (lower === upper || (stop - start > 31 * durationDay && fixedLocalZone())) return 0;
  let skipped = 0;
  // Probe daily so seasonal transitions cannot cancel between samples.
  while (start < stop) {
    const end = Math.min(start + durationDay, stop);
    const change = findOffsetChange(start, end, timezoneOffset);
    if (change === undefined) {
      start = end;
    } else {
      const before = localDateNumber(new Date(change - 1));
      const after = localDateNumber(new Date(change));
      for (let day = Math.max(lower, before + 1); day <= Math.min(upper, after - 1); ++day) {
        if ((day - first) % stride === 0) ++skipped;
      }
      start = change;
    }
  }
  return skipped;
}

export function offsetLocalDate(date, step, stride) {
  const day = date.getDate();
  if (step === 0) return date.setDate(day);
  const time = +date, first = localDateNumber(date);
  const direction = Math.sign(step);
  let skipped = 0;
  while (true) {
    const days = (step + direction * skipped) * stride;
    date.setTime(time);
    const target = date.setDate(day + days);
    if (!isFinite(target)) return;
    const start = Math.max(minTime, Math.min(time, target) - durationDay);
    const stop = Math.min(maxTime, Math.max(time, target) + durationDay);
    const missing = skippedDates(start, stop, first, first + days, stride);
    if (missing === skipped) return;
    skipped = missing;
  }
}

export function countLocalDates(start, end, stride) {
  if (!(isFinite(start) && isFinite(end))) return NaN;
  if (end < start) return -countLocalDates(end, start, stride);
  const first = localDateNumber(start), last = localDateNumber(end);
  const count = (end - start - (end.getTimezoneOffset() - start.getTimezoneOffset()) * durationMinute) / (stride * durationDay);
  return count - skippedDates(+start, +end, first, last, stride);
}
