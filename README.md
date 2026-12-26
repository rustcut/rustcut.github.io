# The website of rustcut

https://rustcut.github.io, plain files. The program itself is at https://github.com/rustcut/rustcut.

**Change something:** edit it in `pages/` or `facts.toml`, run `python3 make.py`, look at it with `python3 -m http.server` and http://localhost:8000, run `node test.mjs`, commit everything. The `index.html` files are written by `make.py`, what is changed there by hand gets lost.

- `facts.toml` has what gets old with a new version of rustcut, and the words that stand on every page. A line `x_multicam` takes the place of `x` once `multicam = true`.
- **The roadmap** is in `facts.toml` too: the three numbers from the table at the top of `ROADMAP.md`, the day they were counted, and the lists. So is what rustcut can't do yet, for the first page and the features.
- `pages/en` and `pages/ru` are the texts, one file for each page. The Russian ones have their own sentences, they are no translations. A change to the structure goes into both.
- `pages/frame.html` is what is around all of them. The order of the menu is `MENU` in `make.py`.
- `site.js` finds out the system and asks api.github.com for the newest release, `versions.js` for all of them. Nothing has to be changed here for a release.
- What to click after the download, what rustcut connects to and how a file is checked come from `docs/INSTALL.md` and `SECURITY.md` of the program, the folders from its code. When those change, change it here too.

The pages are GPL-3.0-only like rustcut. The film in the pictures is [Sintel](https://durian.blender.org), © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Ferris the crab is by [Karen Rustad Tölva](https://rustacean.net), CC0. The font is Fira Sans under the OFL, cut down to Latin and Russian letters.
