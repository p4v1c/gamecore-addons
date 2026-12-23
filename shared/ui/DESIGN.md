# Addon look

These pages are what a phone or a PC on the network sees of GameCore. One idea
carries them: **the console's box**. A game box says which console it is for
with a band of colour, so each page does too.

Files here are copied into each addon's `web/` by its `install.sh`, so an
addon stays self-contained and still looks like the others.

| File | What |
|---|---|
| `gamecore-ui.css` | tokens and shared components |
| `gamecore-icons.js` | `gcIcon(name, cls)`, `gcBand(color)`, `gcHead({title, meta, actions, logo, pick})`, `gcLogo(src, cls)` |
| `fonts/` | Source Sans 3, variable, OFL |

## The band

`gcBand()` takes the colour the console's pack gives it (the TV tile's), and
sets `--sys` and the ink that reads on it, `--sys-ink`: white or near-black,
whichever contrasts more, never at half strength. `gcHead()` draws the band:
the console's name as large as it fits, one line of facts, the actions, its
picture, cut out like a sticker with an edge in `--sys-ink` so it shows on a
band of its own colour (the red Switch). The chosen row of the list has the same
colour and runs into it.

It is the only coloured surface of a page. A page with no console (sign in,
adding BIOS files) uses GameCore's ember; a console without a colour is
graphite, as on the TV. The core's sign-in page (`backend/templates/login.html`)
follows the same rules, written out in its one file.

## Shelf

ROMs stand on a shelf: each box at its own ratio, bottoms aligned. A game
without a cover is a blank box, band on top, title typed on it; the same box
stands there while a cover loads. Actions sit under a box, never on it. Names
are never cut; two games with one title (discs) show their file names.

## Type

Source Sans 3, self-hosted (the box may be offline). Names 900, tight, 72px on
a PC and 36px on a phone, 40px and 28px past 18 letters. Section titles 24px at
800. Text 16 to 18px, secondary 15px, nothing under 14px. Sentence case.
Numbers are tabular so sizes and counts line up.

## Palette

Everything outside the band is black, white and flat. The main action is a
white button. Status colours only carry meaning: green in place, amber for a
warning, red for what deletes or is missing.

Contrast (WCAG), lowest of the four surfaces `--bg`, `--surface`, `--raised`,
`--hover`, checked by `addons/rom-manager/tests/test_web.py`: every ink is at
4.5:1 or more; `--ink-3` is the floor for any text.

## Shape and depth

Corners 4px, 2px on boxes. No shadow but under toasts, no card inside a card,
no dashed frame: a list is rows between hairlines, a drop area is a solid block
that takes the band's colour while a file is over it.

## Layout

The list of consoles or games on the left, the page beside it. Under 760px the
band comes first and is the picker: a tap on the name unfolds the list under
it. Controls are 44px or more. The shared nav bar sits on top (56px); on a phone
its brand shrinks to the mark, a d-pad with the logo's hexagon.

## States

Loading is the d-pad lighting its arms, under a band that is already there.
Empty and failed pages say it in a bold line, then what to do, with a
"Try again" button after a failure. Messages are solid: white, or red when
something failed.

## Motion

The loading mark, the switch, nothing else; both stop under
`prefers-reduced-motion`.

## Icons

Drawn SVG, 24px grid, 1.75 stroke, `currentColor`. Never emoji. Add a
missing one to `gamecore-icons.js` rather than inlining a one-off.

## Copy

Say what happens, in plain words: "Install an update or DLC", "Use global
settings", "Couldn't read the saves". No em dashes or middle dots in
UI strings, no exclamation marks, no marketing adjectives. Errors name what
failed and pass the server's reason through. A gesture only a mouse has
("drop files here") goes in a `for-mouse` span.
