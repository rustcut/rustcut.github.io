// node test.mjs
import assert from 'node:assert';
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
console.log('ok');
