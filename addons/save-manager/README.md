# Save Manager

Web addon (port **8772**) to browse, download, restore and delete the saves of
every emulator on the box — grouped **by game**, with box art. It also solves
the "I played on my PC, how do I get my saves onto the box?" problem: a
per-emulator transfer guide in the UI and a standalone PC export tool.

## What it does

- **Per game**: every save file/folder/state a game is made of, one click to
  download it all as a zip, restore it, or delete it (a timestamped backup is
  always taken first; the 3 most recent backups are kept per file).
- **Backups section**: everything a destructive action set aside is listed in
  the UI with an ↩ Restore button — restoring first backs up the current
  version (without pruning), so every operation stays reversible.
- **Inside PS1 / PS2 / GameCube memory cards** (`memcard.py`): the games on a
  card are listed individually — export one save as `.mcs` / `.psu` / `.gci`,
  inject one into a card, or delete one from a card. Cards are never modified
  in place: a patched copy is re-parsed and verified before the original is
  overwritten (ECC PS2 cards are read-only). DuckStation's default
  per-game-title cards are attributed to their game automatically.
- **Ryujinx save identity** (`ryujinx.py`): `bis/user/save/0000000000000005`
  says nothing about the game — the addon reads each save's `ExtraData0`
  (falling back to the `imkvdb.arc` indexer) to show the real title.
- **Full backup / full restore**: one zip per emulator (or per game) that can
  be restored on *any* install — see "normalized formats" below.
- **Transfer from PC**: each system shows where its saves live on a Windows /
  Linux / macOS PC, what to copy, and serves
  [`tools/gamecore-save-export.py`](tools/gamecore-save-export.py) which does
  it automatically.

## GameCore profiles

On a box with profiles (GameCore v1.3.7+), the page shows one chip per
profile above the systems. Each profile sees its own saves; the primary keeps
the emulators' usual folders, the others live under
`<DATA>/emu/profile-saves/<profile id>/<system>/`, laid out per emulator as
the core's packs declare (`profiles.py`). A box without profiles (the first
profile still unnamed), or a core that doesn't answer, shows the page exactly
as before.

- **Copy a game's saves to another profile**: open the game, pick a profile
  under "Copy this game's saves to". What it replaces is backed up first and
  listed under that profile's backups; the source is only read. A game inside
  a PS1/PS2/GameCube memory card goes into the other profile's own card (it
  must have one: play a game of that system as that profile once).
- **Eden (before Ryujinx)**: the saves Eden kept before GameCore went back to
  Ryujinx, the primary's and each profile's. Read only: browse and download
  (`switch-title/…` zips, restorable into Ryujinx); upload, delete, restore
  and copy answer 403. GameCore copies them into Ryujinx itself.
- **Shared saves** stay shared: Xbox 360, and the save states of Dolphin,
  RPCS3 and Azahar, are on the primary's page for everyone.
- **While a profile plays.** For Switch (Ryujinx), PS3, PSP, Wii U and PS4,
  GameCore swaps the emulator's save folder for the profile's during
  a game (the owner's waits as `<name>.gamecore-primary`). Until the game
  closes, the addon lists the owner's saves from there, never the profile's,
  and refuses every change on that system: "Sam is playing Nintendo Switch:
  close the game first." Downloads still work. A crash can leave the swap in
  place: start and quit one game of that system to end it.
- **Full backup**: the primary's "Back up everything" also holds every other
  profile's saves, under `profiles/<name>-<id>/`; restoring the zip puts each
  back in its profile. A profile's own backup uses the usual names and can be
  restored into any profile.

## Where each emulator keeps its saves

On the box (as configured by the GameCore installer — first existing path wins):

| System | Emulator | Native saves | Save states |
|---|---|---|---|
| GB / GBC / GBA | mGBA | `emu/<gb|gbc|gba>/<rom>.sav` (next to the ROM); `emu/mgba/` on a box not yet split | `<rom>.ss0`–`.ss9` |
| DS | melonDS | `emu/melonds/<rom>.sav`; players 2-4 of local multiplayer `<rom>.sav.2`–`.sav.4` | `<rom>.ml1`–`.ml8`, `.mln` |
| N64 | gopher64 | `…/gopher64/saves/<name>-<sha256>.{eep,sra,fla,mpk}` | `…/gopher64/states/` |
| PS1 | DuckStation | `~/.local/share/duckstation/memcards/*.mcd` (1 card per game by default) | `savestates/<serial>_<slot>.sav` |
| PS2 | PCSX2 | `~/.config/PCSX2/memcards/Mcd001.ps2` (shared card) | `sstates/*.p2s` |
| GC/Wii | Dolphin | `…/dolphin-emu/GC/**.gci` + `.raw` cards; `Wii/title/<hi>/<lo>/data/` | `StateSaves/<gameid>.sNN` |
| PS3 | RPCS3 | `~/.config/rpcs3/dev_hdd0/home/00000001/savedata/<SERIAL-…>/` + `trophy/` | `savestates/` |
| PSP | PPSSPP | `…/ppsspp/PSP/SAVEDATA/<GAMEID…>/` | `PSP/PPSSPP_STATE/` |
| Wii U | Cemu | `…/Cemu/mlc01/usr/save/00050000/<tid-lo>/` | — (none in Cemu) |
| 3DS | Azahar | `…/azahar-emu/sdmc/Nintendo 3DS/<id0>/<id1>/title/00040000/<tid-lo>/data/00000001/` (+ `extdata`) | `states/<tid>.<slot>.cst` |
| Switch | Ryujinx (`switch`) | `…/Ryujinx/bis/user/save/<install-specific id>/{0,1}/` | — |
| Switch | Eden (`eden`, read only) | `…/eden/nand/user/save/0000000000000000/<user>/<titleid>/` (device saves: user `000…0`) | — |
| X360 | Xenia Canary | `lib/xenia/content/<XUID>/<TitleID>/00000001/` (+ `Headers/`) | — |
| PS4 | shadPS4 | `…/shadPS4/home/1/savedata/<CUSA…>/` (≤0.15: `savedata/1/<CUSA…>/`) | — |

The in-UI guide ("Transfer saves from a PC") documents the same locations for
desktop installs (Windows `Documents\…`/`%AppData%\…`, portable modes, Linux),
including version changes (DuckStation 2026-01, Cemu 2.1, shadPS4 0.16…).

## Normalized zip formats

Native saves are portable, but three systems hide them behind
**install-specific ids** — copying the raw folders to another machine breaks:

| Prefix in the zip | System | Why raw paths don't transfer |
|---|---|---|
| `switch-title/<titleid>/<type>/…` | Switch (Ryujinx, Eden) | Ryujinx numbers save dirs per install (`bis/user/save/…05`); Eden (yuzu layout) uses per-install user dirs. Type `3` is a device save |
| `x360-title/<TitleID>/…` | Xbox 360 | Xenia saves live under the profile's XUID |
| `ps4-title/<CUSA…>/<savedir>/…` | PS4 | shadPS4 moved its savedata dir in v0.16 |

Downloads from this addon ("⬇ all", "Full backup") already use these prefixes;
`POST /api/saves/<emu>/upload-full` maps them back onto the local install (for
Switch, the game must have been launched once on the box so its save container
exists). Everything else uses plain base-relative paths (`memcards/…`,
`dev_hdd0/…`) that restore as-is.

## The PC export tool

Served at `http://<box>:8772/tools/gamecore-save-export.py` (also in
[`tools/`](tools/)). Runs on the player's PC, Python 3.8+, stdlib only:

```
python gamecore-save-export.py                        # scan: what's on this PC?
python gamecore-save-export.py --pack -o out/         # one upload-ready zip per emulator
python gamecore-save-export.py --push http://BOX:8772 # pack + upload in one go
python gamecore-save-export.py --path mgba="D:\roms\gba" --push http://BOX:8772
python gamecore-save-export.py --n64-rom Zelda.z64 --n64-save old.sra
```

A `--push` of mGBA saves lands in `emu/mgba/`. On a box already split with
GameCore's `scripts/split-systems.py`, upload the zip from the web UI to the
Game Boy, Color or Advance entry instead, so each save sits next to its ROM.

It knows the default save locations of all 13 systems (including portable
modes), reads Ryujinx's save index on the PC to emit `switch-title/…` paths,
and converts foreign N64 saves (Project64/mupen64plus word order + gopher64's
`<name>-<sha256>` naming) with `--n64-rom`.

## API

Every endpoint takes `&profile=<id>` to act on that profile's saves (the
primary's id, or none, is the primary).

| Endpoint | |
|---|---|
| `GET /api/profiles` | the box's profiles, `[]` when it has none |
| `GET /api/emulators` | systems + availability + game counts + colour |
| `GET /api/games/{emu}` | games (entries, icons), shared files, collections, PC guide |
| `GET /api/games/{emu}/icon?key=` | game icon (savedata ICON0, Wii U TGA, cover) |
| `GET /api/games/{emu}/download?key=` | one game, one zip |
| `GET /api/saves/{emu}/download?id=` (`&save=`) | one entry / one in-card save |
| `GET /api/saves/{emu}/download-all` | full backup zip |
| `POST /api/saves/{emu}/upload?collection=` (`&card=`) | restore one file/zip / inject into a card |
| `POST /api/saves/{emu}/upload-full` | restore a full-backup / normalized zip |
| `DELETE /api/saves/{emu}?id=` (`&save=`) | delete an entry / one in-card save |
| `POST /api/games/{emu}/copy?key=&source=&target=` | copy one game's saves between two profiles |
| `GET /api/backups/{emu}` | list the automatic backups |
| `POST /api/backups/{emu}/restore?id=` | put a backup back in place |
| `DELETE /api/backups/{emu}?id=` | delete a backup |

## Tests

No fixtures needed — synthetic memory cards and a synthetic save tree are
built in a temp dir:

```
python tests/test_memcard.py     # PS1/PS2/GC card engine (stdlib only)
python tests/test_api.py         # full API round-trips (needs fastapi + httpx)
python tests/test_profiles.py    # profiles: layout vs the core's packs, swap guard, copies
```

`GAMECORE_SRC=<GamecoreRenew checkout> python tests/test_profiles.py` also
checks the layout against that checkout's `catalog/*/pack.json`. Refresh
`tests/fixtures/core_profile_saves.json` from it when a pack changes.
