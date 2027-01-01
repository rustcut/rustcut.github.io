'use strict';
// Without this file the page works too: three links to the newest release, and the steps for each system.

const RELEASES = 'https://github.com/rustcut/rustcut/releases';
// the best first, a version that has no installer gives the other one
const ENDS = { windows: ['-windows-setup.exe', '-windows.zip'], linux: ['-linux.tar.gz'], mac: ['-macos.dmg', '-macos.tar.gz'] };

function system({ userAgent: ua, maxTouchPoints }) {
  // an iPad says that it is a Mac, but no Mac has a touch screen
  if (/Android|iPhone|iPad|Mobile/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 0)) return 'phone';
  if (/Windows NT 1\d/.test(ua)) return 'windows';
  if (/Macintosh/.test(ua)) return 'mac';
  if (/Linux x86_64/.test(ua)) return 'linux';
  return 'none';
}

// Every Mac calls itself Intel in its user agent. Safari tells nothing at all, there the line about the chip has to do.
async function intelMac() {
  const hints = await navigator.userAgentData?.getHighEntropyValues?.(['architecture']);
  if (hints?.architecture) return hints.architecture === 'x86';
  const gl = document.createElement('canvas').getContext('webgl');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  return /Intel|AMD|Radeon|NVIDIA/i.test(gl?.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
}

// The file of each system in an answer of api.github.com. One that is still being uploaded is left out.
function files(release) {
  const found = {};
  for (const os in ENDS) {
    const a = ENDS[os].map(end => release.assets.find(a => a.name.endsWith(end) && a.state === 'uploaded')).find(Boolean);
    if (a?.browser_download_url.startsWith(RELEASES + '/download/')) found[os] = { url: a.browser_download_url, name: a.name, mb: Math.round(a.size / 1048576) };
  }
  return found;
}

// "1 January 2027" the way the language of the page writes it
function day(iso, lang = document.documentElement.lang) {
  return new Date(iso).toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '').replace(' ', '\u00a0');
}

function page() {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const track = document.querySelector('.track');
  const crab = document.querySelector('.crab');
  const words = track.dataset;
  root.classList.add('js');

  const snip = () => crab.classList.add('snip');
  crab.addEventListener('animationend', () => crab.classList.remove('snip'));

  let main;
  function choose(os) {
    main?.classList.remove('main');
    main = $(os);
    $('phone').hidden = os !== 'phone';
    $('intel').hidden = os !== 'intel';
    track.classList.toggle('has-main', !!main);
    track.classList.toggle('four', os === 'phone' || os === 'intel');
    // moved and not only painted first, so that Tab goes the same way
    track.append(...Object.keys(ENDS).map($));
    if (main) { main.classList.add('main'); track.prepend(main); }
    for (const p of document.querySelectorAll('.lane p')) p.hidden = p.dataset.for !== os;
  }
  const os = system(navigator);
  choose(os);
  if (os === 'mac') intelMac().then(yes => yes && choose('intel')).catch(() => {});
  setTimeout(snip, 700);

  for (const id in ENDS) {
    $(id).addEventListener('mouseenter', snip);
    $(id).addEventListener('click', () => {
      snip();
      for (const s of document.querySelectorAll('.steps')) s.classList.toggle('open', s.id === 'steps-' + id);
      $('steps-' + id).focus({ preventScroll: true });
      $('steps-' + id).scrollIntoView({ block: 'nearest' });
    });
  }

  $('phone').addEventListener('click', async () => {
    snip();
    const url = location.href.split('#')[0];
    if (navigator.share) return navigator.share({ title: document.title, url }).catch(() => {});
    const say = await navigator.clipboard?.writeText(url).then(() => 'copied', () => {}) ?? 'type';
    $('phone').querySelector('small').textContent = words[say];
  });

  fetch('https://api.github.com/repos/rustcut/rustcut/releases/latest')
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(release => {
      const found = files(release);
      const version = release.tag_name.replace(/^v/, '');
      const date = day(release.published_at);
      for (const id in ENDS) {
        const a = $(id), f = found[id];
        const [long, short] = a.querySelectorAll('small span');
        if (!f) {
          // the list has the versions before this one, the newest alone would be a page without the file
          a.href = RELEASES;
          long.textContent = short.textContent = words.later;
          continue;
        }
        a.href = f.url;
        a.removeAttribute('target');
        a.querySelector('.name .long').textContent = f.name;
        long.textContent = words.about.replace('{version}', version).replace('{mb}', f.mb).replace('{date}', date);
        short.textContent = words.size.replace('{mb}', f.mb);
        $('steps-' + id).querySelector('.github').hidden = true;
      }
    })
    .catch(() => {}); // the links still lead to the newest release
}

// Everything under the film button. The film is a picture that moves, it stops by showing its last frame instead.
function film() {
  const img = document.querySelector('figure img'), button = document.querySelector('figure button');
  let plays = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => button.textContent = plays ? button.dataset.stop : button.dataset.play;
  button.hidden = false;
  label();
  button.addEventListener('click', () => {
    plays = !plays;
    document.querySelector('figure source')?.remove();
    img.src = img.src.replace(/\w+\.webp$/, plays ? 'moving.webp' : 'still.webp');
    label();
  });
}

// The page about installing: the own system first and open, the others closed. On a phone all are.
function own(all) {
  const mine = all.querySelector('#on-' + system(navigator));
  for (const d of all.children) d.open = d === mine;
  if (mine) all.prepend(mine);
}

if (typeof document !== 'undefined') {
  if (document.querySelector('.track')) {
    page();
    document.addEventListener('DOMContentLoaded', film);
  }
  const systems = document.querySelector('.systems');
  if (systems) own(systems);
}
