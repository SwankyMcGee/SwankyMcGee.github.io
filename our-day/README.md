# Our Day

A calm daily class schedule for autistic classrooms, part of **The Learning Toolshed**.
Live at <https://swankymcgee.github.io/our-day/>.

Teachers build the week on the **Setup** page once; the **Today** board then follows
it day by day — what's happening now, what's next, a gentle countdown, and a quiet
reminder before every switch (subject, room, lunch). Each block can be checked off
as the day goes on.

## How to run

No installation, no admin rights. Internet is needed only to load the shared
toolshed library from swankymcgee.github.io (no CDNs, fonts, or telemetry).

1. Double-click **`index.html`** (the Today board) or **`setup.html`** (the builder).
2. It opens in the browser (Edge/Chrome/Firefox).
3. On **Setup**, click a day column to add blocks — subject, start/end time, color,
   where, and an optional note. **Load a sample day** fills Mon–Fri with an example
   week to edit from.

## What's on the two pages

| Page | What it does |
| --- | --- |
| **Today** (`index.html`) | The date, a big **Now** card (subject, room, time left, a calm progress bar), a dashed **Next** card, and the full list with a big check circle on every block. Checked blocks dim gently and stay in place — never removed, never marked wrong. |
| **Setup** (`setup.html`) | A Homebase-style week: one column per day, each block a colored card you click to edit. Turn days on/off, copy a day to another, then set reminders and the palette below. |

### Reminders

- **Lead time**: off, at the time, or 1/2/3/5/10 minutes before a block starts.
- The reminder is a soft banner at the top of the board ("In 2 minutes: Art — Craft
  room") and an optional two-note chime. A small **in-site notice** also slides into
  the top-right corner of whichever Toolshed page is open (site, Work Cycle Timer,
  Morning Work, Math Playground, Our Day) — deliberately styled unlike the timer's
  centered banner so the two are easy to tell apart. It never asks the browser for
  notification permission, and it stays quiet until a schedule has been built.
- Nothing flashes, vibrates or counts down loudly. The banner fades in and can be
  dismissed; at start time it quietly changes to "It's time for …".

### Things a teacher can customize

- Every block's start and end times (nothing has to be evenly divided), name, color
  (16 calm swatches or any custom color), room/location, and a note shown on the
  Now card.
- Which days are school days.
- Reminder lead time, chime on/off (also a hold button in the header), showing the
  Next card, auto-checking finished blocks.
- The shared 11-palette color theme (same as every other Toolshed tool).

## Rules this tool keeps

- Check-offs are gentle: a done block dims and keeps a check — no scores, no streaks,
  nothing that can be "failed".
- The right-click menu is disabled on the page (holding a hold button on some
  touchscreens is read as a long-press).
- Hold buttons (Sound, Settings, Home in the header) need a deliberate 1–3 second
  hold, so a stray tap never navigates away.

## School / IT notes

- Pure static HTML/CSS/JS — no installer, no executable, no admin rights.
- The only network requests are the shared toolshed-common library and Our Day's
  own `ourday-notify.js` from swankymcgee.github.io (no CDNs, no fonts, no
  telemetry). Morning Work and Math Playground load that notice script only when
  they are served from the hub — opened from disk they stay fully offline.
- The schedule, checks and settings live in the browser's `localStorage` on that
  machine only — use **Export schedule** on Setup to back it up or move it to
  another computer.
- If your IT browser blocks `localStorage`, the app still runs — settings just
  won't remember between launches.
