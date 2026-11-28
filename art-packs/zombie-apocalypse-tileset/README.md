# Zombie Apocalypse Tileset (art trial)

Art by **ittaimanero**: https://ittaimanero.itch.io/zombie-apocalypse-tileset

The sprites the game uses are packed into `app/src/main/assets/js/pack_atlas.js` by `tools/build_pack_atlas.py`.
The original download (zip, PSDs) is not committed to the repo; rebuild the atlas from a local copy:

    python3 tools/build_pack_atlas.py "<path>/Zombie Apocalypse Tileset/Organized separated sprites"

In game: Modern era only, toggled with **Graphics: Pack / Classic** on the title and pause screens.
