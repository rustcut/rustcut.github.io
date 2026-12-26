# The download page of rustcut

https://rustcut.github.io, plain files, no build step. The program itself is at https://github.com/rustcut/rustcut.

- `index.html` and `ru/index.html` are the same page in two languages. The Russian one has its own sentences, it is not a translation. A change to the structure goes into both.
- `site.js` finds out the system and asks api.github.com for the newest release. Nothing has to be changed here for a release.
- What to click after the download comes from `docs/INSTALL.md` of the program. When that changes, change it here too.
- Look at it with `python3 -m http.server` and http://localhost:8000. `node test.mjs` checks how the system and the files are found.

The page is GPL-3.0-only like rustcut. The film in the pictures is [Sintel](https://durian.blender.org), © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Ferris the crab is by [Karen Rustad Tölva](https://rustacean.net), CC0. The font is Fira Sans under the OFL, cut down to Latin and Russian letters.
