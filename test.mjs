// node test.mjs
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
const { system, files, day } = new Function(readFileSync(new URL('site.js', import.meta.url)) + '; return { system, files, day }')();

const is = (want, userAgent, maxTouchPoints = 0) => assert.equal(system({ userAgent, maxTouchPoints }), want, userAgent);
is('windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36', 10);
is('none', 'Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:115.0) Gecko/20100101 Firefox/115.0');
is('linux', 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0');
is('none', 'Mozilla/5.0 (X11; Linux aarch64; rv:140.0) Gecko/20100101 Firefox/140.0');
is('none', 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36');
is('mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15');
is('phone', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15', 5);
is('phone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1', 5);
is('phone', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36', 5);

const at = 'https://github.com/rustcut/rustcut/releases/download/v1/';
const asset = (name, state = 'uploaded', url = at) => ({ name, state, size: 49552598, browser_download_url: url + name });
const found = files({ assets: [
  asset('rustcut-1-windows.zip.minisig'), asset('rustcut-1-windows.zip'),
  asset('rustcut-1-macos.tar.gz', 'starter'), asset('rustcut-1-linux.tar.gz', 'uploaded', 'https://example.com/'),
] });
assert.deepEqual(found, { windows: { url: at + 'rustcut-1-windows.zip', name: 'rustcut-1-windows.zip', mb: 47 } });
const both = files({ assets: [asset('rustcut-1-windows.zip'), asset('rustcut-1-windows-setup.exe.minisig'), asset('rustcut-1-windows-setup.exe'), asset('rustcut-1-macos.tar.gz'), asset('rustcut-1-macos.dmg')] });
assert.deepEqual([both.windows.name, both.mac.name], ['rustcut-1-windows-setup.exe', 'rustcut-1-macos.dmg']);

const { notes } = new Function(readFileSync(new URL('versions.js', import.meta.url)) + '; return { notes }')();
const plain = text => ({ kind: '', text });
assert.deepEqual(notes('Required: this\n\n**New**\n- One `x`\n  goes on\n- [b](https://a.b/c) and **d**\r\n\nEnd'), [
  { kind: 'p', parts: [plain('Required: this')] },
  { kind: 'h3', parts: [plain('New')] },
  { kind: 'li', parts: [plain('One '), { kind: 'code', text: 'x' }, plain(' goes on')] },
  { kind: 'li', parts: [{ kind: 'a', text: 'b', href: 'https://a.b/c' }, plain(' and '), { kind: 'b', text: 'd' }] },
  { kind: 'p', parts: [plain('End')] },
]);
// neither HTML nor another kind of address becomes anything but text
assert.deepEqual(notes('<img src=x onerror=alert(1)> [a](javascript:alert(1))')[0].parts.map(p => p.kind), ['', '', '']);
assert.deepEqual(['en', 'ru', 'zh-Hans', 'pt-BR', 'de'].map(l => day('2027-01-01T12:00:00Z', l).replace('\u00a0', ' ')), ['1 January 2027', '1 января 2027', '2027年1月1日', '1 de janeiro de 2027', '1. Januar 2027']);

// Every language has all pages and words, its links lead somewhere and stay in it, and nothing of the English was forgotten.
const here = new URL('.', import.meta.url).pathname;
const words = JSON.parse(execFileSync('python3', ['-c', 'import json, tomllib; print(json.dumps({k: v for k, v in tomllib.load(open("facts.toml", "rb")).items() if isinstance(v, dict)}))'], { cwd: here }));
const read = (lang, name) => readFileSync(here + words[lang].root.slice(1) + (name === 'index' ? '' : name + '/') + 'index.html', 'utf8');
const all = (text, pattern) => [...text.matchAll(pattern)].map(m => m[1]);
const ids = text => all(text, / id="([^"]+)"/g);
const body = text => text.replace(/<head>.*<\/head>|<details class="langs">.*?<\/details>|<script.*?<\/script>|<p class="machine">.*?<\/p>|<(pre|dt)>.*?<\/\1>/gs, '');
// the sentences one reads, hears or sees in a search
const said = text => [...body(text).split(/<(?!\/?(?:b|a|span)\b)[^>]*>/).map(t => t.replace(/<[^>]*>/g, '')), ...all(body(text), / (?:alt|aria-label|data-[a-z]+)="([^"]+)"/g), ...all(text, /(?:<title>|name="description" content=")([^"<]+)/g)]
  .map(t => t.replace(/\s+/g, ' ').trim()).filter(t => /[a-z]{2,} [a-z]{2,}/.test(t));
// what has to be there as often as in English
const bones = (lang, text) => [...all(body(text), / (?:href|src)="([^"]+)"/g).map(h => h.replace(words[lang].root, '/').replace(new RegExp(`-${lang}\\.webp`), '-en.webp')), ...ids(text), ...all(text, / (data-[a-z]+)=/g), ...all(body(text), /<(h\d|li|button|dd)\b/g)].sort();
const names = readdirSync(here + 'pages/en').sort();
// node test.mjs de looks at one language only
for (const lang of process.argv[2] ? [process.argv[2]] : Object.keys(words)) {
  assert.deepEqual(readdirSync(here + 'pages/' + lang).sort(), names, lang);
  assert.deepEqual(Object.keys(words[lang]), Object.keys(words.en), lang);
  for (const k of ['works', 'building', 'gaps', 'later']) assert.equal(words[lang][k].length, words.en[k].length, `${lang} ${k}`);
  for (const name of names.map(n => n.replace('.html', ''))) {
    const text = read(lang, name), at = `${lang} ${name}`;
    assert.equal(all(text, /<link rel="alternate" hreflang="([^"]+)"/g).join(), [...Object.keys(words), 'x-default'].join(), at);
    for (const h of all(text, / (?:href|src|srcset)="(\/[^"]*|#[^"]*)"/g)) {
      const [path, id] = h.split('#'), file = here + path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
      assert(!path || existsSync(file), `${at}: ${h} leads nowhere`);
      if (id) assert(ids(path ? readFileSync(file, 'utf8') : text).includes(id), `${at}: ${h} leads nowhere`);
    }
    if (lang === 'en') continue;
    for (const h of all(body(text), / href="(\/[^"]*\/)"/g)) assert(h.startsWith(words[lang].root), `${at}: ${h} leaves the language`);
    assert.deepEqual(bones(lang, text), bones('en', read('en', name)), `${at} is built like the English page`);
    const english = new Set(said(read('en', name)));
    assert.deepEqual(said(text).filter(t => english.has(t)), [], `${at} has English in it`);
  }
}
execFileSync('python3', ['make.py', '--check'], { cwd: new URL('.', import.meta.url) }); // the pages are those of the sources
console.log('ok');
