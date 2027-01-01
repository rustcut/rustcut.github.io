// node test.mjs
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const { system, files } = new Function(readFileSync(new URL('site.js', import.meta.url)) + '; return { system, files }')();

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
execFileSync('python3', ['make.py', '--check'], { cwd: new URL('.', import.meta.url) }); // the pages are those of the sources
console.log('ok');
