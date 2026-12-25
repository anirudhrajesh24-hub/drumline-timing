// Drumline timing hub for an Arduino Uno R3 (ATmega328P, 16 MHz).
// Sends one line per hit: pad,time_in_microseconds,peak

const uint8_t PADS = 5;                    // 2, 5 or 6
const uint16_t PEAK_US = 3000;             // look for the peak this long
const uint32_t IGNORE_US = 45000;          // then ignore this pad (rebound and ringing)
const uint8_t QUEUE = 16;                  // must be a power of 2

struct Pad { uint16_t threshold; uint16_t peak; uint32_t hitAt; uint8_t state; };
struct Hit { uint8_t pad; uint32_t at; uint16_t peak; };
enum { WAITING, FINDING_PEAK, IGNORING };

Pad pads[PADS];
Hit queue[QUEUE];
uint8_t head = 0, tail = 0;
uint16_t dropped = 0;

uint16_t convertOnce() {
  ADCSRA |= _BV(ADSC);
  while (ADCSRA & _BV(ADSC)) {}
  return ADC;
}

uint16_t readPad(uint8_t channel) {
  ADMUX = _BV(REFS0) | channel;            // 5 V reference
  convertOnce();                           // throw away: may still hold the last pad's voltage
  return convertOnce();
}

void setup() {
  Serial.begin(115200);
  for (uint8_t i = 0; i < PADS; i++) pads[i] = { 60, 0, 0, WAITING };
  DIDR0 = 0x3F;                            // turn off unused digital inputs on A0 to A5
  // Converter clock = 16 MHz / 32. Faster than Arduino's default, and still accurate
  // enough here because we need timing, not precise voltage.
  ADCSRA = _BV(ADEN) | _BV(ADPS2) | _BV(ADPS0);
  Serial.print(F("# ready pads="));
  Serial.println(PADS);
}

void scanPad(uint8_t i) {
  Pad &p = pads[i];
  uint16_t v = readPad(i);
  uint32_t now = micros();
  if (p.state == WAITING) {
    if (v >= p.threshold) { p.hitAt = now; p.peak = v; p.state = FINDING_PEAK; }
  } else if (p.state == FINDING_PEAK) {
    if (v > p.peak) p.peak = v;
    if (now - p.hitAt >= PEAK_US) {
      uint8_t next = (head + 1) & (QUEUE - 1);
      if (next == tail) dropped++;
      else { queue[head] = { (uint8_t)(i + 1), p.hitAt, p.peak }; head = next; }
      p.state = IGNORING;
    }
  } else if (now - p.hitAt >= IGNORE_US && v < p.threshold) {
    p.state = WAITING;
  }
}

// Only print when the whole line fits in the serial buffer. Otherwise printing would
// pause the loop and make other pads' times late when a whole section hits together.
void sendOne() {
  if (head == tail || Serial.availableForWrite() < 20) return;
  Hit &h = queue[tail];
  Serial.print(h.pad); Serial.print(',');
  Serial.print(h.at); Serial.print(',');
  Serial.println(h.peak);
  tail = (tail + 1) & (QUEUE - 1);
}

void loop() {
  for (uint8_t i = 0; i < PADS; i++) scanPad(i);
  sendOne();
}
