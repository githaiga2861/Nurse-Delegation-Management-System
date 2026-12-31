/* Golden Years — automatic holiday greetings (Washington State legal holidays + Christmas Eve and New Year's Eve).
   Dates are worked out every year in Pacific time; nothing needs updating.
   On a holiday: a thin accent line along the top of the screen, a small ornament beside the logo, and a greeting
   card that shows once per device (closes by itself after 14 s or with ×).
   Preview any date with ?holiday=YYYY-MM-DD in the address. */
(function () {
  'use strict';
  if (window.__gyHoliday) return; window.__gyHoliday = true;

  // ── today in Pacific time ──
  function pacificToday() {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).reduce((a, x) => (a[x.type] = x.value, a), {});
    return { y: +p.year, m: +p.month, d: +p.day };
  }
  function override() {
    try {
      const v = new URLSearchParams(location.search).get('holiday');
      const m = v && /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
    } catch (e) { return null; }
  }
  // n-th weekday (0=Sun) of a month; n = -1 for the last one
  function nthDow(y, m, dow, n) {
    if (n > 0) { const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return 1 + ((dow - first + 7) % 7) + (n - 1) * 7; }
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate(), last = new Date(Date.UTC(y, m - 1, lastDay)).getUTCDay();
    return lastDay - ((last - dow + 7) % 7);
  }

  // ── ornaments (thin-line SVG) ──
  const ICON = {
    sparkle: '<path d="M12 2.5l1.6 6.1 6.1 1.6-6.1 1.6L12 17.9l-1.6-6.1-6.1-1.6 6.1-1.6z"/><path d="M18.5 15.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    tree: '<path d="M12 2.8l1 2.1 2.3.3-1.7 1.6.4 2.3L12 8l-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/><path d="M12 10l-5 6h3.2L7 20.5h10L13.8 16H17z"/><path d="M12 20.5v1.7"/>',
    leaf: '<path d="M5 19c0-8 5.5-13.5 14-14-.5 8.5-6 14-14 14z"/><path d="M5 19L13 11"/>',
    laurel: '<path d="M12 21v-3"/><path d="M12 18c-4.5 0-7-3.5-7-8"/><path d="M12 18c4.5 0 7-3.5 7-8"/><path d="M6.2 13.2c-1.6-.2-2.6-1.2-2.8-2.8 1.6.2 2.6 1.2 2.8 2.8zM7.8 16c-1.6.3-2.9-.3-3.6-1.7 1.6-.3 2.9.3 3.6 1.7zM5.4 10c-1.2-1-1.6-2.3-1.1-3.8 1.2 1 1.6 2.3 1.1 3.8zM17.8 13.2c1.6-.2 2.6-1.2 2.8-2.8-1.6.2-2.6 1.2-2.8 2.8zM16.2 16c1.6.3 2.9-.3 3.6-1.7-1.6-.3-2.9.3-3.6 1.7zM18.6 10c1.2-1 1.6-2.3 1.1-3.8-1.2 1-1.6 2.3-1.1 3.8z"/>',
    ring: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/>'
  };
  const PAL = {
    gold:     ['#a67420', '#f0c46a', '#d9a441'],
    newyear:  ['#a67420', '#fff1c9', '#d9a441', '#c9c9d6'],
    xmas:     ['#1f5e43', '#d9a441', '#8e2a2a', '#d9a441'],
    flag:     ['#3a4f8f', '#c9c9d6', '#9e3434', '#c9c9d6'],
    juneteen: ['#9e3434', '#d9a441', '#2c6b46'],
    autumn:   ['#8a4b1f', '#d9a441', '#b8742f'],
    heritage: ['#7a4a2a', '#d9a441', '#2f6b6b']
  };

  function holidaysFor(y) {
    const H = [];
    const add = (m, d, id, title, sub, icon, pal) => H.push({ y, m, d, id, title, sub, icon, pal });
    const thanks = nthDow(y, 11, 4, 4);
    add(1, 1, 'newyear', 'Happy New Year', 'Wishing you a healthy and prosperous ' + y + '.', 'sparkle', 'newyear');
    add(1, nthDow(y, 1, 1, 3), 'mlk', 'Martin Luther King Jr. Day', 'Honoring a legacy of service, equality and justice.', 'laurel', 'gold');
    add(2, nthDow(y, 2, 1, 3), 'presidents', "Happy Presidents' Day", 'Wishing you a restful and meaningful day.', 'star', 'flag');
    add(5, nthDow(y, 5, 1, -1), 'memorial', 'Memorial Day', 'Remembering and honoring those who gave their lives in service.', 'laurel', 'flag');
    add(6, 19, 'juneteenth', 'Juneteenth', 'Celebrating freedom and reflecting on our shared history.', 'star', 'juneteen');
    add(7, 4, 'july4', 'Happy Fourth of July', 'Wishing you a safe and joyful Independence Day.', 'star', 'flag');
    add(9, nthDow(y, 9, 1, 1), 'labor', 'Happy Labor Day', 'Thank you to every nurse and caregiver for the care you give.', 'ring', 'gold');
    add(11, 11, 'veterans', 'Veterans Day', 'With gratitude to all who have served.', 'laurel', 'flag');
    add(11, thanks, 'thanksgiving', 'Happy Thanksgiving', 'Grateful for you and the care you give every day.', 'leaf', 'autumn');
    add(11, thanks + 1, 'nativeheritage', 'Native American Heritage Day', 'Honoring the cultures, history and contributions of Native peoples.', 'leaf', 'heritage');
    add(12, 24, 'xmaseve', 'Merry Christmas Eve', 'Wishing you a peaceful evening with the people you love.', 'tree', 'xmas');
    add(12, 25, 'xmas', 'Merry Christmas', 'Wishing you peace and joy this season.', 'tree', 'xmas');
    add(12, 31, 'nye', "Happy New Year's Eve", 'Wishing you a safe and joyful close to ' + y + '.', 'sparkle', 'newyear');
    return H;
  }

  const t = override() || pacificToday();
  const h = holidaysFor(t.y).find(x => x.m === t.m && x.d === t.d);
  if (!h) return;

  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cols = PAL[h.pal] || PAL.gold;
  const grad = 'linear-gradient(90deg,' + cols.concat(cols[0]).join(',') + ')';
  const dateTxt = new Date(Date.UTC(h.y, h.m - 1, h.d)).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
  const svg = (cls) => '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[h.icon] + '</svg>';
  const script = document.currentScript;
  const pos = (script && script.dataset.pos) || 'top';
  const key = 'gyHoliday:' + h.y + '-' + h.m + '-' + h.d + ':' + h.id;
  let seen = false; try { seen = localStorage.getItem(key) === '1'; } catch (e) {}

  const css = `
.gyh-line{position:fixed;top:0;left:0;right:0;height:2px;z-index:2147483000;pointer-events:none;background:${grad};background-size:200% 100%;opacity:.85;${reduce ? '' : 'animation:gyhFlow 14s linear infinite;'}}
@keyframes gyhFlow{to{background-position:200% 0}}
.gyh-chip{display:inline-flex;width:15px;height:15px;color:${cols[1] === '#c9c9d6' ? cols[2] : cols[1]};opacity:.9;margin-left:6px;vertical-align:-2px;flex-shrink:0}
.gyh-chip svg{width:100%;height:100%}
.gyh-card{position:fixed;left:50%;${pos === 'bottom' ? 'bottom:22px' : 'top:78px'};transform:translate(-50%,${pos === 'bottom' ? '12px' : '-12px'});z-index:2147483001;
  display:flex;align-items:center;gap:14px;width:min(420px,calc(100vw - 28px));padding:14px 16px 14px 14px;border-radius:16px;
  background:linear-gradient(180deg,rgba(24,28,40,.92),rgba(13,17,23,.94));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);
  border:1px solid rgba(217,164,65,.28);box-shadow:0 18px 48px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.05);
  color:#e8eaf2;font-family:'Sora',system-ui,-apple-system,'Segoe UI',sans-serif;opacity:0;transition:opacity .5s ease,transform .5s cubic-bezier(.2,.8,.2,1)}
.gyh-card.on{opacity:1;transform:translate(-50%,0)}
.gyh-card::before{content:"";position:absolute;inset:0;border-radius:16px;padding:1px;background:${grad};background-size:200% 100%;opacity:.55;
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;${reduce ? '' : 'animation:gyhFlow 14s linear infinite;'}}
.gyh-orn{position:relative;flex-shrink:0;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#f0c46a;
  background:radial-gradient(circle at 30% 25%,rgba(240,196,106,.22),rgba(217,164,65,.06) 70%);border:1px solid rgba(217,164,65,.22)}
.gyh-orn svg{width:22px;height:22px}
.gyh-tw{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff3cf;opacity:0;${reduce ? 'display:none;' : 'animation:gyhTw 2.8s ease-in-out infinite;'}}
@keyframes gyhTw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:.95;transform:scale(1)}}
.gyh-txt{min-width:0;flex:1}
.gyh-eye{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#a9915a;font-weight:600}
.gyh-title{font-size:15px;font-weight:600;letter-spacing:-.01em;line-height:1.3;margin-top:2px;
  background:linear-gradient(90deg,#fff1c9,#d9a441);-webkit-background-clip:text;background-clip:text;color:transparent}
.gyh-sub{font-size:12px;color:#a3abc2;line-height:1.45;margin-top:2px}
.gyh-x{flex-shrink:0;align-self:flex-start;width:26px;height:26px;border-radius:8px;border:none;background:transparent;color:#6f7790;font-size:16px;line-height:1;cursor:pointer}
.gyh-x:hover{background:rgba(255,255,255,.06);color:#e8eaf2}
@media print{.gyh-line,.gyh-card,.gyh-chip{display:none!important}}`;

  function mount() {
    if (!document.body) return setTimeout(mount, 50);
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const line = document.createElement('div'); line.className = 'gyh-line'; document.body.appendChild(line);

    // small ornament beside the brand (main app sidebar / chat header)
    const brand = document.querySelector('.sidebar-logo > div:last-child, .side-logo b');
    if (brand && !brand.querySelector('.gyh-chip')) {
      const c = document.createElement('span'); c.className = 'gyh-chip'; c.title = h.title; c.innerHTML = svg(''); brand.appendChild(c);
    }

    if (seen) return;
    const card = document.createElement('div');
    card.className = 'gyh-card'; card.setAttribute('role', 'status'); card.setAttribute('aria-live', 'polite');
    const tw = h.icon === 'sparkle' || h.icon === 'tree'
      ? [[6, 7, 0], [33, 9, .7], [10, 32, 1.4], [31, 30, 2.1]].map(p => '<i class="gyh-tw" style="left:' + p[0] + 'px;top:' + p[1] + 'px;animation-delay:' + p[2] + 's"></i>').join('') : '';
    card.innerHTML = '<div class="gyh-orn">' + svg('') + tw + '</div>' +
      '<div class="gyh-txt"><div class="gyh-eye">Golden Years · ' + dateTxt + '</div><div class="gyh-title"></div><div class="gyh-sub"></div></div>' +
      '<button class="gyh-x" type="button" aria-label="Close greeting">×</button>';
    card.querySelector('.gyh-title').textContent = h.title;
    card.querySelector('.gyh-sub').textContent = h.sub;
    document.body.appendChild(card);
    const close = () => {
      try { localStorage.setItem(key, '1'); } catch (e) {}
      card.classList.remove('on'); setTimeout(() => card.remove(), 600);
    };
    card.querySelector('.gyh-x').addEventListener('click', close);
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('on')));
    setTimeout(close, 14000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
