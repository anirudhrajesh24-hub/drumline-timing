# Hardware

**Before you plug in USB, have an adult who knows electronics check the wiring.** A hard hit can make a piezo
disc spike above 5 volts, which can damage the Arduino. The resistor and Zener diode are there to stop that.

None of this has been tested on real pads yet.

## Parts

For the hub:

- 1 Arduino Uno R3, or an exact ATmega328P compatible. An Uno R4 or ESP32 will **not** work, because the
  program uses this chip's own registers.
- 1 USB cable that carries data. Some only charge.
- Breadboard or perfboard, plus wire

For each pad:

| Part               | Amount | What it does                                      |
| ------------------ | ------ | ------------------------------------------------- |
| 27 mm piezo disc   | 1      | Makes a small voltage when the pad is hit         |
| 1 megohm resistor  | 1      | Drains the disc, so the voltage falls after a hit |
| 10 kilohm resistor | 1      | Limits the current into the pin                   |
| 5.1 V Zener diode  | 1      | Sends anything over about 5 volts to ground       |

## Wiring

![Wiring for two pads](wiring.svg)

| From            | To                    | Through            |
| --------------- | --------------------- | ------------------ |
| Disc red wire   | Disc black wire       | 1 megohm resistor  |
| Disc red wire   | Analog pin            | 10 kilohm resistor |
| Analog pin      | Ground, stripe to pin | 5.1 V Zener diode  |
| Disc black wire | Arduino GND           | Wire               |

| Pad | 1   | 2   | 3   | 4   | 5   | 6   |
| --- | --- | --- | --- | --- | --- | --- |
| Pin | A0  | A1  | A2  | A3  | A4  | A5  |

Tape each disc firmly under the edge of its pad. A loose disc buzzes and makes extra hits.

## Load the program

1. Install the Arduino IDE from https://www.arduino.cc/en/software.
2. Open `firmware/drumline_timing/drumline_timing.ino`.
3. Set `PADS` near the top to the number of pads you wired. Empty pins pick up noise and make fake hits.
4. Pick **Arduino Uno** and its port, then hit Upload.
5. Open the Serial Monitor at 115200 baud. You should see `# ready pads=2` or however many you set.
6. Close the Serial Monitor. Only one program can use the port at a time.
7. Open the site in Chrome or Edge, go to **Connect**, and do the tap test.

## Test it

Do these on the site's **Hardware tests** screen before trusting any numbers. Every run is saved, including the
ones that fail.

| Test     | What you do                                        | Target                      |
| -------- | -------------------------------------------------- | --------------------------- |
| Same pad | Two sensors on one pad, 100 hits                   | 95% within 1 ms             |
| Bleed    | Hit one pad 100 times with another right beside it | 0 hits on the other         |
| Misses   | 100 strokes each at 100, 140 and 180 bpm           | At least 98 found each time |

## If something's wrong

- **Extra hits:** slide that pad's sensitivity left, or tape the disc down better.
- **Missed soft hits:** slide it right.
- **One pad sets off another:** move them apart, put foam under the stands, or slide the sensitivity left.
- **Hits on a pad that isn't there:** `PADS` is set too high.
- **Nothing at all:** check that the Serial Monitor is closed and the USB cable carries data.

## What we know so far

The program compiles for the Uno, and it ran on a simulated one with 5 pads. There it checked every pad about
every 0.33 ms and caught all 160 hits at 180 bpm. Average timing error was under 0.1 ms, and the worst single hit
was about 1 ms. The sensor signal was made up, so real results may be worse.
