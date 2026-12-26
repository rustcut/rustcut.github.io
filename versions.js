'use strict';
// The list of all versions. files() and ENDS are in site.js.

// The little Markdown that our notes use, as plain data: headings, list items and paragraphs, each made of pieces of text.
// Nothing of it ever becomes HTML by itself, show() makes the elements.
function notes(text) {
  const blocks = [];
  let open = null;
  for (const line of text.split(/\r?\n/)) {
    const words = line.trim();
    let m;
    if (!words) open = null;
    else if ((m = words.match(/^#{1,6}\s+(.+)$/) || words.match(/^\*\*([^*]+)\*\*$/))) { blocks.push({ kind: 'h3', text: m[1] }); open = null; }
    else if ((m = words.match(/^[-*]\s+(.+)$/))) blocks.push(open = { kind: 'li', text: m[1] });
    else if (open) open.text += ' ' + words;
    else blocks.push(open = { kind: 'p', text: words });
  }
  return blocks.map(({ kind, text }) => ({ kind, parts: parts(text) }));
}
function parts(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^\s)]+\))/).filter(Boolean).map(t => {
    let m;
    if ((m = t.match(/^\*\*(.+)\*\*$/))) return { kind: 'b', text: m[1] };
    if ((m = t.match(/^`(.+)`$/))) return { kind: 'code', text: m[1] };
    if ((m = t.match(/^\[(.+)\]\((https:\/\/.+)\)$/))) return { kind: 'a', text: m[1], href: m[2] };
    return { kind: '', text: t };
  });
}

function make(tag, from, ...inside) {
  const e = Object.assign(document.createElement(tag), from);
  e.append(...inside);
  return e;
}

function versions(all, place) {
  const day = new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB' : 'ru', { day: 'numeric', month: 'long', year: 'numeric' });
  // "tests" and "ffmpeg-small" are releases too, but only for our own checks
  return all.filter(r => /^v\d/.test(r.tag_name) && !r.draft).map(r => {
    const body = make('div', { className: 'notes', lang: 'en' });
    for (const { kind, parts } of notes(r.body ?? '')) {
      let into = body;
      if (kind === 'li') into = body.lastChild?.tagName === 'UL' ? body.lastChild : body.appendChild(make('ul', {}));
      into.append(make(kind, {}, ...parts.map(p => p.kind ? make(p.kind, p.href ? { href: p.href } : {}, p.text) : p.text)));
    }
    const found = files(r);
    const track = make('div', { className: 'track' }, ...Object.keys(ENDS).map(os => {
      const f = found[os], name = { windows: 'Windows', linux: 'Linux', mac: 'Mac' }[os];
      const inside = [make('b', {}, name), make('small', {}, f ? place.dataset.size.replace('{mb}', f.mb) : place.dataset.none)];
      return f ? make('a', { className: 'clip', href: f.url }, ...inside) : make('div', { className: 'clip none' }, ...inside);
    }));
    const head = make('div', {}, make('h2', {}, r.tag_name.slice(1)), make('p', {}, day.format(new Date(r.published_at)).replace(' г.', '')), track);
    return make('article', { id: r.tag_name }, head, body);
  });
}

if (typeof document !== 'undefined') {
  const place = document.getElementById('versions');
  fetch('https://api.github.com/repos/rustcut/rustcut/releases?per_page=100')
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(all => {
      const list = versions(all, place);
      if (list.length) place.replaceChildren(...list);
    })
    .catch(() => {}); // the link to GitHub is still there
}
