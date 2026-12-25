// Drumline timing hub for an Arduino Uno R3 (ATmega328P, 16 MHz).
// Sends one line per hit: pad,time_in_microseconds,peak
// Commands from the website, each ending in a newline:
//   T60    set the trigger threshold for all pads (20 to 1000)
//   T3:80  set the threshold for pad 3 only
//   R      report the measured scan rate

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
uint32_t scans = 0, rateFrom = 0;
char command[12];
uint8_t commandLength = 0;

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
  rateFrom = micros();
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

void runCommand() {
  command[commandLength] = 0;
  if (command[0] == 'R') {
    uint32_t elapsed = micros() - rateFrom;
    Serial.print(F("# scan_us=")); Serial.print(scans ? elapsed / scans : 0);
    Serial.print(F(" dropped=")); Serial.println(dropped);
    scans = 0; rateFrom = micros();
  } else if (command[0] == 'T') {
    char *colon = strchr(command, ':');
    uint16_t value = constrain(atoi(colon ? colon + 1 : command + 1), 20, 1000);
    int only = colon ? atoi(command + 1) : 0;
    for (uint8_t i = 0; i < PADS; i++) if (!only || only == i + 1) pads[i].threshold = value;
    Serial.print(F("# threshold=")); Serial.println(value);
  }
  commandLength = 0;
}

void loop() {
  for (uint8_t i = 0; i < PADS; i++) scanPad(i);
  scans++;
  sendOne();
  if (Serial.available()) {
    char c = Serial.read();
    if (c == '\n') runCommand();
    else if (c != '\r' && commandLength < sizeof(command) - 1) command[commandLength++] = c;
  }
}
