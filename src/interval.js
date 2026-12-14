const t0 = new Date, t1 = new Date;
const maxTime = 8640000000000000;

export function timeInterval(floori, offseti, count, field) {

  function interval(date) {
    return floori(date = arguments.length === 0 ? new Date : new Date(+date)), date;
  }

  interval.floor = (date) => {
    return floori(date = new Date(+date)), date;
  };

  function firstBoundary(date, time) {
    let lower = +new Date(time), upper = lower;
    for (let step = 1;; step *= 2) {
      upper = Math.min(upper + step, maxTime);
      date.setTime(upper);
      floori(date);
      if (date >= time && date <= upper) break;
      if (upper === maxTime) return new Date(NaN);
      lower = upper;
    }
    while (upper - lower > 1) {
      const middle = lower + Math.floor((upper - lower) / 2);
      date.setTime(middle);
      floori(date);
      if (date >= time && date <= middle) upper = middle;
      else lower = middle;
    }
    date.setTime(upper);
    floori(date);
    return date;
  }

  interval.ceil = (value) => {
    const time = +value, date = new Date(time - 1);
    floori(date);
    if (isFinite(date)) return offseti(date, 1), floori(date), date;
    date.setTime(time);
    if (!isFinite(date)) return date;
    floori(date);
    return date >= time ? date : firstBoundary(date, time);
  };

  interval.round = (date) => {
    const d0 = interval(date), d1 = interval.ceil(date);
    return isFinite(d0) && (!isFinite(d1) || date - d0 < d1 - date) ? d0 : d1;
  };

  interval.offset = (date, step) => {
    return offseti(date = new Date(+date), step == null ? 1 : Math.floor(step)), date;
  };

  interval.range = (start, stop, step) => {
    const range = [];
    start = interval.ceil(start);
    step = step == null ? 1 : Math.floor(step);
    if (!(start < stop) || !(step > 0)) return range; // also handles Invalid Date
    let previous;
    do range.push(previous = new Date(+start)), offseti(start, step), floori(start);
    while (previous < start && start < stop);
    return range;
  };

  interval.filter = (test) => {
    const filtered = timeInterval((date) => {
      if (isFinite(date)) {
        floori(date);
        while (isFinite(date) && !test(date)) {
          date.setTime(date - 1);
          floori(date);
        }
      }
    }, (date, step) => {
      if (!isFinite(date) || !(step < 0 || step > 0)) return;
      const direction = Math.sign(step);
      const aligned = +interval.floor(date) === +date;
      while (step) {
        offseti(date, direction);
        if (aligned) floori(date);
        if (!isFinite(date)) return;
        if (test(date)) step -= direction;
      }
    });
    filtered.ceil = (value) => {
      const date = interval.ceil(value);
      while (isFinite(date) && !test(date)) {
        offseti(date, 1);
        floori(date);
      }
      return date;
    };
    return filtered;
  };

  if (count) {
    interval.count = (start, end) => {
      t0.setTime(+start), t1.setTime(+end);
      floori(t0), floori(t1);
      return Math.floor(count(t0, t1));
    };

    interval.every = (step) => {
      step = Math.floor(step);
      return !isFinite(step) || !(step > 0) ? null
          : !(step > 1) ? interval
          : interval.filter(field
              ? (d) => field(d) % step === 0
              : (d) => interval.count(0, d) % step === 0);
    };
  }

  return interval;
}
