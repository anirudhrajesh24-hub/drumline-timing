# Answers

Say these in your own words. If you can't explain one without reading it, go back to [LEARN.md](LEARN.md).

**1. What does this do, in one sentence?**
It times every hit from a drumline section on one clock and tells the instructor the main thing to fix.

**2. Why does everything run to one Arduino instead of a sensor with its own clock on each pad?**
Separate clocks drift apart. We're looking for differences of a few milliseconds, so a small drift would look
like a player being late. One clock means every time can be compared directly.

**3. How do you know which hits belong to the same note?**
From the tempo. Sixteenths at 120 are 125 ms apart, so if a hit comes more than 50 ms after the last one, it's
a new note. There's a backup rule that a note can't last longer than 100 ms. Both change with the tempo.

**4. There's no click track. So what does "early" mean?**
Early compared with the rest of the line. The line can speed up together and still be tight. It measures
playing together, not staying on tempo.

**5. Why do you leave a pad out of its own comparison?**
If it's included, it pulls the middle toward itself and hides some of its own mistake. In the example, pad 4 is
18.5 ms early against the others, but looks only 14.8 early against an average of all five.

**6. Why use the middle value instead of the average for the section gap?**
One bad note can move an average a lot. The middle note barely moves, so it shows what the rep was usually like.

**7. How do you know a pad was really early, and it wasn't luck?**
We build 1,000 pretend reps by mixing up the real notes, and see how much the average moves. We only name a pad
if it's at least 5 ms off and 99% of those averages are on the same side of zero. Even then we only say "in this
rep."

**8. Why pick notes 4 at a time?**
Mistakes come in streaks. Picking single notes acts like each one is separate, which makes us too sure. Picking
neighbors keeps the streaks together. The 4 is a choice, and a longer streak can still fool it.

**9. Why does it take 3 reps to call something a habit?**
One long streak can make a single rep name the wrong pad. It's much less likely that the same pad is off the
same way by 5 ms or more 3 times in a row by luck.

**10. How do you decide that a section improved?**
We measure how much the gap moves from rep to rep anyway. The drop has to be bigger than that, or we say "within
normal variation." We only compare the same exercise, tempo and number of pads.

**11. How accurate is it?**
We don't know yet on real pads. On a simulated Arduino with made-up signals, the average error was under 0.1 ms
and the worst hit was about 1 ms. The real test is two sensors on one pad for 100 hits. The target is 95% within
1 ms. _Update this answer with the real result._

**12. Where did the 5 ms cutoff come from?**
It's a starting choice, not a proven number. It has to be bigger than the system's own error, and big enough to
be worth fixing. The ear test and real rehearsals will show whether it should change.

**13. How do you know the number matches what an instructor hears?**
We don't yet. In the ear test, an instructor scores 20 reps without seeing the numbers. Then we check whether
bigger gaps got lower scores. If they don't match, the site says so. _Update this answer with the real result._

**14. What can't it do?**
Flams, rolls and split parts. With 2 pads it can't tell which one is off. It can't hear sound quality, stick
heights or dynamics. At very fast tempos, hits can land in the wrong note.

**15. What happens to the players' data?**
It stays in the browser on that laptop. There are no accounts and no server. Players are Pad 1 to Pad 6, never
names, and they're never ranked. It only leaves the laptop if someone exports it or shares a link.
