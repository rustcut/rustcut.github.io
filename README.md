# The website of rustcut

https://rustcut.github.io, plain files. The program itself is at https://github.com/rustcut/rustcut.

**Change something:** edit it in `pages/` or `facts.toml`, run `python3 make.py`, look at it with `python3 -m http.server` and http://localhost:8000, run `node test.mjs`, commit everything. The `index.html` files are written by `make.py`, what is changed there by hand gets lost.

- `facts.toml` has what gets old with a new version of rustcut, and the words that stand on every page. A line `x_multicam` takes the place of `x` once `multicam = true`.
- **The roadmap** is in `facts.toml` too: the three numbers from the table at the top of `ROADMAP.md`, the day they were counted, and the lists. So is what rustcut can't do yet, for the first page and the features.
- `pages/CODE` are the texts, one file for each page. English comes first, the Russian ones have their own sentences. The other nine were translated by a machine from the English and say so at the foot, `machine` in `facts.toml`. Who has read and corrected one sets that to `false`.
- A change to the structure goes into all of them. `node test.mjs de` says what one language lacks: a page, a word, a link, and English that was forgotten.
- **Another language** is a folder in `pages/`, a section in `facts.toml`, and pictures in `lessons/`. The switch, the addresses for search engines and `sitemap.xml` follow by themselves. Nobody is sent to another language, there is only a line when the browser prefers one.
- **The guide** names buttons as the program does, `lang/CODE.po` there has them. When a button gets another name, change it here too. Its pictures are `lessons/LESSON-CODE.webp`, 1360 x 850 and under 80 KB, made with `tools/shot.sh` of the program.
- `pages/frame.html` is what is around all of them. The order of the menu is `MENU` in `make.py`.
- `site.js` finds out the system and asks api.github.com for the newest release, `versions.js` for all of them. Nothing has to be changed here for a release.
- What to click after the download, what rustcut connects to and how a file is checked come from `docs/INSTALL.md` and `SECURITY.md` of the program, the folders from its code. When those change, change it here too.

The pages are GPL-3.0-only like rustcut. The films in the pictures are [Sintel](https://durian.blender.org), [Big Buck Bunny](https://peach.blender.org) and [Caminandes 2: Gran Dillama](https://studio.blender.org/projects/caminandes-2/), © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Ferris the crab is by [Karen Rustad Tölva](https://rustacean.net), CC0. The font is Fira Sans under the OFL, cut down to Latin and Russian letters. Hindi, Chinese and Japanese use the fonts of the system.
