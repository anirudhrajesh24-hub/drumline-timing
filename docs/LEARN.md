# Learn how it works

Read this until you can explain each part to a teammate without looking. The answers to the questions at the
end are in [ANSWERS.md](ANSWERS.md).

Every number below came from running this project's own code on made-up hits. None of it is from real pads.

## 1. The shared clock

If every pad had its own clock, the clocks would drift, and you couldn't tell a late player from a slow clock.
So every sensor runs to one Arduino. It checks the pads one after another, over and over, and writes down the
time when a pad's signal gets high enough. The time is in microseconds, which are millionths of a second.

It sends one line for each hit:

```
4,982000,512
```

That's pad 4, at 982,000 microseconds (982 ms), with a peak of 512 out of 1023.

The time is saved the moment the pad is hit, before the line is sent. So a slow USB cable or a busy laptop
can't change it.

**The catch:** the Arduino can only count to about 4.3 billion microseconds, which is around 71.6 minutes.
Then it goes back to 0. The website looks for that jump and keeps counting.

**In the code:** `firmware/drumline_timing/drumline_timing.ino` and `src/serial/protocol.ts`

## 2. Grouping hits into notes

The Arduino sends a list of hits. It doesn't know which ones belong to the same note, so the website works
that out from the tempo.

Sixteenths at 120 are 125 ms apart. A new note starts when either of these is true:

- The hit is more than 0.4 of the spacing after the **last hit**: 0.4 × 125 = 50 ms
- The hit is more than 0.8 of the spacing after the **first hit of this note**: 0.8 × 125 = 100 ms

**Example:** hits come in at 982, 999, 1000, 1001, 1002, then 1108 ms.

- 982 to 1002: each one is within 50 ms of the one before, so they're one note.
- 1108: that's 106 ms after 1002, which is more than 50. New note.

The first rule finds the space between notes. The second is a backup, in case messy hits form a chain that
would join two notes together.

**Section gap** is the last hit minus the first. For this note it's 1002 − 982 = **20 ms**. The big number on
Results is the median, or middle, of all the notes. One bad note can't move it much.

**In the code:** `src/notes/group.ts`

## 3. Why a pad is left out of its own comparison

There's no click track, so "early" has to mean early compared with the line. Each pad is compared with the
median of the **other** pads.

**Example:** the same note as above.

| Pad     | 1    | 2    | 3   | 4   | 5    |
| ------- | ---- | ---- | --- | --- | ---- |
| Time ms | 1000 | 1002 | 999 | 982 | 1001 |

For pad 4, the others in order are 999, 1000, 1001, 1002. The middle is 1000.5. So pad 4 is 982 − 1000.5 =
**−18.5 ms**, which is 18.5 ms early.

If pad 4 were included, the middle would be 1000 and pad 4 would look only 18 ms early. It would be pulling
the answer toward itself. With an average it would be worse: the average of all five is 996.8, which makes
pad 4 look only 14.8 ms early.

**Why this needs 3 pads:** with 2, each pad is compared only with the other. If one is 10 early, the other is
10 late, and nothing says which one is off.

**In the code:** `noteOffsets` in `src/stats/stats.ts`

## 4. Why we resample blocks

A pad averaged 6 ms early over 32 notes. Is that real, or luck? We can't have the line play it 1,000 times, so
we pretend. We build a new rep by picking notes at random from the real one, take its average, and do that
1,000 times. If the averages barely move, we can trust the number. This is called a bootstrap.

**The problem:** picking one note at a time acts like every note is separate. Real mistakes come in streaks. If
you rush one note, you probably rush the next one too. So 32 notes aren't really 32 separate pieces of proof.

**The fix:** pick 4 neighboring notes at a time, so the streaks stay together.

**Example:** a made-up pad is about 6 ms early for 8 notes, 6 late for 8, then early, then late. Its true average
is about 0. Here's where 95% of the pretend averages landed:

| How we picked | From    | To      |
| ------------- | ------- | ------- |
| 1 at a time   | −2.1 ms | +1.8 ms |
| 4 at a time   | −3.4 ms | +3.3 ms |

One at a time looks more certain than it should. Blocks admit there's more doubt.

The charts show the range where 95% land. Naming a pad takes more: it has to be at least 5 ms off, and 99% of
the averages have to be on the same side of zero.

**In the code:** `blockBootstrap` in `src/stats/stats.ts`

## 5. The habit rule

One rep isn't proof. A streak longer than 4 notes can still fool the blocks. So one rep only gets to say "In
this rep, pad 4 played about 19 ms early."

To say "consistently early," it takes the same pad, off the same way, by at least 5 ms, 3 reps in a row.

| Pad 4 in the last 3 reps | Habit? | Why                                 |
| ------------------------ | ------ | ----------------------------------- |
| −19, −17, −21            | Yes    | Early by 5 or more every time       |
| −19, −3, −21             | No     | The middle one is under 5 ms        |
| −19, +6, −21             | No     | It was late once, so it isn't habit |

**In the code:** `isHabit` in `src/stats/stats.ts`

## 6. The smallest real change

Your gap moves around from rep to rep even when nobody got better. So before saying "improved," we ask how far
the number has to drop to beat that.

**Example:** Monday's reps were 24, 21 and 26 ms. Friday's were 19, 22 and 20.

1. The averages are 23.7 and 20.3. That's a drop of **3.3 ms**. Looks good.
2. How much do reps move around inside one day? About **2.08 ms** (the standard deviation, using both days).
3. How much do we know? Each day gives its number of reps minus 1, so 2 + 2 = 4 degrees of freedom. That's not
   much, so the t table gives a big multiplier: **2.776**.
4. Both sides of the comparison have 3 reps, so multiply by √(2/3) = **0.816**.
5. 2.776 × 2.08 × 0.816 = **4.7 ms**.

The drop was 3.3 and it needed to be more than 4.7. So the site says **"within normal variation."** It might be
real, but there isn't enough proof yet. Below 10 degrees of freedom it also says "early estimate."

More reps make the number smaller. That's why the site asks for at least 3.

**In the code:** `smallestRealChange` in `src/stats/stats.ts`

## 15 questions a judge might ask

1. What does this do, in one sentence?
2. Why does everything run to one Arduino instead of a sensor with its own clock on each pad?
3. How do you know which hits belong to the same note?
4. There's no click track. So what does "early" mean?
5. Why do you leave a pad out of its own comparison?
6. Why use the middle value instead of the average for the section gap?
7. How do you know a pad was really early, and it wasn't luck?
8. Why pick notes 4 at a time?
9. Why does it take 3 reps to call something a habit?
10. How do you decide that a section improved?
11. How accurate is it?
12. Where did the 5 ms cutoff come from?
13. How do you know the number matches what an instructor hears?
14. What can't it do?
15. What happens to the players' data?
