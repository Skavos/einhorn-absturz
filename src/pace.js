// Evens out the time between two pictures. Browsers round it to a whole millisecond (8 or 9 instead of 8.3), at full speed that shows as a fine tremble.
export class Pace {
  constructor() { this.even = 1 / 60; this.odd = 0; }
  next(raw) { // raw = seconds since the last picture
    if (Math.abs(raw - this.even) < 0.0016) { this.odd = 0; return this.even += (raw - this.even) * 0.06; } // on the long run it is exactly the real time
    if (++this.odd > 4) { this.even = raw; this.odd = 0; } return raw; // a picture came late, or the screen has changed its rhythm
  }
}
