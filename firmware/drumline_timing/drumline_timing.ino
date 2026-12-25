// Drumline timing hub for an Arduino Uno R3 (ATmega328P, 16 MHz).
// For now it prints the raw sensor values, to check the wiring.

const uint8_t PADS = 5;                    // 2, 5 or 6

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
  DIDR0 = 0x3F;                            // turn off unused digital inputs on A0 to A5
  // Converter clock = 16 MHz / 32. Faster than Arduino's default, and still accurate
  // enough here because we need timing, not precise voltage.
  ADCSRA = _BV(ADEN) | _BV(ADPS2) | _BV(ADPS0);
  Serial.print(F("# ready pads="));
  Serial.println(PADS);
}

void loop() {
  Serial.print('#');
  for (uint8_t i = 0; i < PADS; i++) { Serial.print(' '); Serial.print(readPad(i)); }
  Serial.println();
  delay(100);
}
