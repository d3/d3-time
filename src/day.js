import {timeInterval} from "./interval.js";
import {durationDay} from "./duration.js";
import {countLocalDates, offsetLocalDate} from "./local.js";

export function floorLocalDay(date) {
  const time = +date, midnight = date.setHours(0, 0, 0, 0);
  if (time - midnight >= durationDay && !(date.setHours(24, 0, 0, 0) <= time)) {
    date.setTime(midnight);
  }
}

export const timeDay = timeInterval(
  floorLocalDay,
  (date, step) => offsetLocalDate(date, step, 1),
  (start, end) => countLocalDates(start, end, 1),
  date => date.getDate() - 1
);

export const timeDays = timeDay.range;

export const utcDay = timeInterval((date) => {
  date.setUTCHours(0, 0, 0, 0);
}, (date, step) => {
  date.setUTCDate(date.getUTCDate() + step);
}, (start, end) => {
  return (end - start) / durationDay;
}, (date) => {
  return date.getUTCDate() - 1;
});

export const utcDays = utcDay.range;

export const unixDay = timeInterval((date) => {
  date.setUTCHours(0, 0, 0, 0);
}, (date, step) => {
  date.setUTCDate(date.getUTCDate() + step);
}, (start, end) => {
  return (end - start) / durationDay;
}, (date) => {
  return Math.floor(date / durationDay);
});

export const unixDays = unixDay.range;
