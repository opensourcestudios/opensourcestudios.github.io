// Links in one place. An empty one stays hidden.
const LINKS = { kofi: 'https://ko-fi.com/opensourcestudios', instagram: 'https://www.instagram.com/opensrcstudios/', x: 'https://x.com/opensrcstudios' };
const CAST = [
  ['key', 'Vincent', 'Has the key, and a few questions about Tommy.'],
  ['chain', 'Freddy', 'Thinks he is in love. Also thinks nobody checks for a second needle.'],
  ['monocle', 'Eyes', 'Notices everything. Mentions most of it.'],
  ['small', 'Lucky', 'Hopes there are snacks.'],
  ['rooster', 'The King', 'No feuds, no flags, no exceptions. Not in his house.'],
  ['singer', 'Celeste', 'The queen of the Dirty Dozen. He takes his hat off for nobody else.'],
  ['boss', 'Arty', 'Sick about your boy. Sick.'],
  ['madame', 'Mama', 'Nothing gets past her. She told Tommy to write it down.'],
  ['diva', 'The boa', 'Those are somebody else\u2019s feathers.']];
const SCENES = [['s-drill', 'You know the drill'], ['s-boa', 'Somebody else\u2019s feathers'], ['s-song', 'Fly home, my love'], ['s-booth', 'The corner booth']];
const LINES = ['You think they got snacks?', 'Beaks shut. Mostly.', 'Eyes on the nail.', 'That is the end. There is no more.', 'You are still here?', 'I like you. Bring seeds.'];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
for (const a of $$('[data-kofi]')) { a.href = LINKS.kofi; a.rel = 'noopener'; }
{ const l = [['instagram', 'Instagram'], ['x', 'X']].filter(([k]) => LINKS[k]); if (l.length) { $('#social').hidden = false; $('#social').innerHTML = l.map(([k, n]) => `<a href="${LINKS[k]}" rel="noopener">${n}</a>`).join(' and '); } }

$('.track').innerHTML = CAST.map(([f, n, t]) => `<div class="bird"><div><video data-loop muted loop playsinline preload="none" poster="film/${f}.jpg" src="film/${f}.mp4" aria-hidden="true"></video></div><h3>${n}</h3><p>${t}</p></div>`).join('');
$('#scenes').innerHTML = SCENES.map((s, i) => `<button data-play="${i}">${s[1]}</button>`).join('');

// Motion: follow the computer's setting until the visitor says otherwise.
const calm = matchMedia('(prefers-reduced-motion:reduce)'); let want = null; try { want = localStorage.getItem('oss.motion'); } catch {}
const still = () => calm.matches && want !== 'on', seen = new Set();
const play = v => still() || $('#dlg').open ? v.pause() : v.play().catch(() => {});
function motion() { root.classList.toggle('still', still()); $('#motion').hidden = !calm.matches; $('#motion').textContent = still() ? 'Turn motion on' : 'Turn motion off'; seen.forEach(play); }
$('#motion').onclick = () => { want = still() ? 'on' : 'off'; try { localStorage.setItem('oss.motion', want); } catch {} motion(); };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.add(e.target); play(e.target); } else { seen.delete(e.target); e.target.pause(); } }), { threshold: .2 });
$$('video[data-loop]').forEach(v => { v.muted = true; io.observe(v); }); calm.addEventListener('change', motion); motion();
const solid = () => $('header').classList.toggle('solid', scrollY > innerHeight * .8); addEventListener('scroll', solid, { passive: true }); solid();

// Scenes, with sound
const dlg = $('#dlg'); let at = 0;
function show(i) { at = (i + SCENES.length) % SCENES.length; const [f, n] = SCENES[at]; dlg.innerHTML = `<video controls autoplay playsinline poster="film/${f}.jpg" src="film/${f}.mp4"></video><div class="ctl"><p>${n}</p><button data-next>Next scene</button><button data-shut>Close</button></div>`; if (!dlg.open) dlg.showModal(); seen.forEach(play); $('video', dlg).focus(); }
addEventListener('click', e => { const p = e.target.closest('[data-play]'); if (p) return show(+p.dataset.play); if (e.target.closest('[data-next]')) return show(at + 1); if (e.target.closest('[data-shut]') || e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { dlg.innerHTML = ''; seen.forEach(play); });

// Drag the cast along
{ const t = $('.track'); let x = null, s; t.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { x = e.clientX; s = t.scrollLeft; } }); addEventListener('pointermove', e => { if (x === null) return; t.classList.add('drag'); t.scrollLeft = s + x - e.clientX; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { x = null; t.classList.remove('drag'); }); }

// Tear the stub, then go in
for (const a of $$('.ticket')) a.addEventListener('click', e => { if (still() || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); a.classList.add('torn'); setTimeout(() => { location.href = a.href; }, 480); });
addEventListener('pageshow', () => $$('.torn').forEach(a => a.classList.remove('torn')));

// The crow at the end: pops up, watches you, answers back
const crow = $('#crow'), foot = $('#end'), says = $('#says'); let line = 0, hush;
new IntersectionObserver(([e]) => foot.classList.toggle('up', e.intersectionRatio > .45 || (e.isIntersecting && foot.classList.contains('up'))), { threshold: [0, .3, .46, .7] }).observe($('.stage'));
addEventListener('pointermove', e => { if (!foot.classList.contains('up')) return; const r = crow.getBoundingClientRect(), k = v => Math.max(-1, Math.min(1, v)), x = k((e.clientX - r.left - r.width / 2) / (innerWidth * .3)), y = k((e.clientY - r.top - r.height * .37) / (innerHeight * .4)); const c = crow.style; c.setProperty('--px', x * 15 + 'px'); c.setProperty('--py', y * 13 + 'px'); c.setProperty('--hr', x * 7 + 'deg'); c.setProperty('--hx', x * 9 + 'px'); });
crow.onclick = () => { says.textContent = LINES[line++ % LINES.length]; says.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => says.classList.remove('on'), 2600); if (still()) return; crow.classList.remove('caw'); void crow.offsetWidth; crow.classList.add('caw'); setTimeout(() => crow.classList.remove('caw'), 1150);
  for (let i = 0; i < 9; i++) { const p = document.createElement('i'); p.className = 'plume'; p.style.cssText = `left:${46 + Math.random() * 8}%;bottom:${22 + Math.random() * 16}%;--x:${(Math.random() - .5) * 620}px;--y:${-60 - Math.random() * 200 + 160 * (i % 2)}px;--r:${(Math.random() - .5) * 700}deg`; $('.stage').append(p); setTimeout(() => p.remove(), 2300); } };
