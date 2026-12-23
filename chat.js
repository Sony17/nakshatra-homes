/* Nakshatra Homes: lead capture + chatbot with WhatsApp hand-off */
(() => {
const LEAD_API = 'https://script.google.com/macros/s/AKfycbx3CwRDgCuE_XXLVgIWmCIouHTAisR68kPe14FwgBJYtnbMt8coiZ9fvYQKEJkqfAq5/exec';
const WA = '919910725986';
const page = location.pathname + location.hash;
if (!document.querySelector('link[href="extra.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="extra.css">');
if (!window.nhBrochure) { const s = document.createElement('script'); s.src = 'brochure.js'; document.head.appendChild(s); }
for (const n of ['gallery.js', 'hero.js']) if (!document.querySelector(`script[src="${n}"]`)) { const g = document.createElement('script'); g.src = n; document.head.appendChild(g); }
const broBtn = () => document.querySelector('[data-t="Send me the brochure"]');
const bro = () => setTimeout(() => window.nhBrochure && window.nhBrochure(), 250);
const sendLead = d => {
  d = Object.assign({ page, time: new Date().toISOString() }, d);
  try { const q = JSON.parse(localStorage.getItem('nh_leads') || '[]'); q.push(d); localStorage.setItem('nh_leads', JSON.stringify(q.slice(-20))); } catch (e) {}
  if (!LEAD_API) return Promise.resolve(false);
  return fetch(LEAD_API, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(() => true, () => false);
};
const waLink = t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
// Indian mobile: accepts 98xxxxxxxx, +91 98xxx xxxxx, 098xxxxxxxx, 91-98xxxxxxxx. Returns '+91 XXXXXXXXXX' or ''.
const normPhone = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); else if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return /^[6-9]\d{9}$/.test(d) ? '+91 ' + d : ''; };
const PHONE = '+91 99107 25986', TEL = 'tel:+919910725986';
const fallback = () => `<a href="${TEL}">call ${PHONE}</a> or <a href="${waLink("Hi, I'm interested in Nakshatra Homes.")}" target="_blank" rel="noopener">WhatsApp us</a>`;
const setErr = (inp, msg) => {
  const host = inp.closest('.field, .consent') || inp; let el = host.nextElementSibling;
  if (!el || !el.classList.contains('ferr')) { el = document.createElement('div'); el.className = 'ferr'; el.id = 'e' + Math.random().toString(36).slice(2, 8); el.setAttribute('aria-live', 'polite'); host.after(el); }
  el.textContent = msg || ''; el.hidden = !msg;
  if (msg) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', el.id); } else { inp.removeAttribute('aria-invalid'); }
  return !msg;
};
const validate = f => {
  const [nm, ph] = f.querySelectorAll('input:not([type=checkbox]):not([type=email]):not(.hp)');
  const em = f.querySelector('input[type=email]'), ck = f.querySelector('input[type=checkbox]');
  const checks = [
    setErr(nm, nm.value.trim().replace(/[^\p{L}]/gu, '').length >= 2 ? '' : 'Please enter your name.'),
    setErr(ph, normPhone(ph.value) ? '' : 'Please enter a valid 10-digit mobile number.'),
    em ? setErr(em, !em.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()) ? '' : 'Please enter a valid email, or leave it blank.') : true,
    setErr(ck, ck.checked ? '' : 'Please tick the box so we can contact you.')
  ];
  const firstBad = [nm, ph, em, ck][checks.indexOf(false)];
  if (firstBad) firstBad.focus();
  return checks.every(Boolean) && { name: nm.value.trim(), phone: normPhone(ph.value), email: em ? em.value.trim() : '' };
};
document.querySelectorAll('#enq, #mform').forEach(f => {
  f.noValidate = true;
  f.querySelectorAll('input[pattern]').forEach(i => i.removeAttribute('pattern'));
  if (!f.querySelector('.hp')) f.insertAdjacentHTML('beforeend', '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">');
  f.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) setErr(e.target, ''); });
  f.addEventListener('change', e => { if (e.target.type === 'checkbox' && e.target.checked) setErr(e.target, ''); });
});
document.addEventListener('submit', async e => {
  const f = e.target; if (f.id !== 'enq' && f.id !== 'mform') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const ok = f.querySelector('.ok'), btn = f.querySelector('button[type=submit]');
  if (f.dataset.busy) return;
  const v = validate(f); if (!v) { ok.style.display = 'none'; return; }
  const topic = f.id === 'mform' ? (document.getElementById('mtopic').textContent || '').replace(/^Request: /, '') : '';
  const lead = f.id === 'enq'
    ? { name: v.name, phone: v.phone, email: v.email, source: 'Website: hero form', interest: 'Call back' }
    : { name: v.name, phone: v.phone, email: v.email, source: 'Website: enquiry popup', interest: /Share your details/.test(topic) ? 'General enquiry' : topic };
  const label = btn.innerHTML; f.dataset.busy = 1; btn.disabled = true; btn.textContent = 'Sending…';
  const bot = f.querySelector('.hp').value ? true : await sendLead(lead);
  delete f.dataset.busy; btn.disabled = false; btn.innerHTML = label;
  ok.setAttribute('role', 'status'); ok.style.display = 'block';
  if (bot) {
    const first = esc(v.name.split(' ')[0]);
    ok.className = 'ok';
    ok.innerHTML = `Thanks, ${first}! We'll call you on <b>${esc(v.phone)}</b> shortly. Need a quicker reply? <a href="${waLink(`Hi, I'm ${v.name}. I just enquired about Nakshatra Homes${lead.interest && lead.interest !== 'Call back' ? ': ' + lead.interest : ''}. My number: ${v.phone}.`)}" target="_blank" rel="noopener">WhatsApp us</a>.`;
    if (!f.querySelector('.hp').value && window.nhTrack) nhTrack('generate_lead', { form: f.id === 'enq' ? 'hero' : 'popup', interest: lead.interest || '' });
    f.reset(); f.querySelector('.hp').value = '';
    if (f.id === 'mform') { if (/brochure/i.test(topic)) bro(); setTimeout(() => { const m = document.getElementById('modal'); if (m && m.classList.contains('on')) document.getElementById('mx').click(); ok.style.display = 'none'; }, 4000); }
  } else {
    ok.className = 'ok err';
    ok.innerHTML = `Sorry, we couldn't send your details. Please try again, ${fallback()}.`;
  }
}, true);
const logo = '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#house"/></svg>';
document.body.insertAdjacentHTML('beforeend', `
<button class="nbot-fab" id="nbotFab" aria-label="Chat with Nakshatra Homes" aria-expanded="false">${logo}<span class="nbot-dot"></span></button>
<div class="nbot-tip" id="nbotTip" role="status">Hi! Looking for a 3 BHK? Ask me anything.</div>
<section class="nbot" id="nbot" role="dialog" aria-label="Nakshatra Homes chat" hidden>
 <header class="nbot-h"><span class="nbot-lg">${logo}</span><div><b>Nakshatra Homes</b><small><i></i>Online · replies instantly</small></div><button class="nbot-x" id="nbotX" aria-label="Close chat">×</button></header>
 <div class="nbot-b" id="nbotB" aria-live="polite"></div>
 <div class="nbot-chips" id="nbotC"></div>
 <form class="nbot-f" id="nbotF" autocomplete="on"><input id="nbotI" aria-label="Type a message" placeholder="Type a message…" maxlength="300"><button aria-label="Send">➤</button></form>
 <a class="nbot-wa" id="nbotWA" target="_blank" rel="noopener">Chat on WhatsApp instead</a>
</section>`);
const $ = id => document.getElementById(id);
const box = $('nbot'), B = $('nbotB'), C = $('nbotC'), F = $('nbotF'), I = $('nbotI'), fab = $('nbotFab'), tip = $('nbotTip');
$('nbotWA').href = waLink("Hi, I'm interested in Nakshatra Homes.");
let lead = {}, step = null, started = false;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const say = (html, who = 'bot') => { const d = document.createElement('div'); d.className = 'nbot-m ' + who; d.innerHTML = html; B.appendChild(d); B.scrollTop = B.scrollHeight; };
const bot = (html, chips, delay = 450) => {
  C.innerHTML = ''; const t = document.createElement('div'); t.className = 'nbot-m bot typing'; t.innerHTML = '<i></i><i></i><i></i>'; B.appendChild(t); B.scrollTop = B.scrollHeight;
  setTimeout(() => { t.remove(); say(html); if (chips) chips.forEach(([label, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { say(esc(label), 'me'); fn(); }; C.appendChild(b); }); }, delay);
};
const go = id => { const el = document.getElementById(id); if (el) { close(); el.scrollIntoView({ behavior: 'smooth' }); } };
const menu = () => [
  ['💰 Price & availability', () => ask('Price & availability')],
  ['📐 Floor plan', plan],
  ['🏠 Book a site visit', () => ask('Site visit')],
  ['🔄 360° home tour', tour],
  ['📍 Location', loc],
  ['📄 Brochure', () => ask('Brochure')],
  ['💬 WhatsApp us', wa]
];
const more = () => bot('Anything else I can help with?', menu(), 350);
function plan() { bot('Each floor has <b>two 3 BHK homes</b> in a mirror layout: 3 bedrooms with wardrobes, 3 bathrooms, a drawing-cum-dining room, kitchen with utility, and a front balcony on the 60 ft road.', [['See the floor plan', () => go('plans')], ['Send me the PDF', () => ask('Floor plan PDF')], ['Back to menu', more]]); }
function tour() { bot('You can walk through the home in 360° right on this page: drag to look around, tap arrows to move room to room.', [['Open the 360° tour', () => go('tour')], ['Book a real site visit', () => ask('Site visit')], ['Back to menu', more]]); }
function loc() { bot('📍 <b>Nakshatra Homes</b><br>Plot No. 2, Khasra No. 857, Mandi, Delhi–Gurugram Road<br>Directly opposite Lingaya’s Lalita Devi Institute of Management &amp; Sciences.<br><br><b>Nearby</b><br>• Chhattarpur Metro: 5 km<br>• IGI Airport: 14 km<br>• Golf Course Road, Gurugram: 14 km<br>• Right on Mandi–Gurugram Road<br><br>📌 Exact pin: <a href="https://maps.google.com/?q=28.443653,77.144516" target="_blank" rel="noopener">maps.google.com/?q=28.443653,77.144516</a>', [['📍 Open in Google Maps', () => { window.open('https://maps.google.com/?q=28.443653,77.144516', '_blank', 'noopener'); bot('Opening the site pin in Google Maps… If it didn’t open, <a href="https://maps.google.com/?q=28.443653,77.144516" target="_blank" rel="noopener">tap here</a>.', [['Get location on WhatsApp', () => ask('Location & directions')], ['Back to menu', more]]); }], ['Get location on WhatsApp', () => ask('Location & directions')], ['Book a site visit', () => ask('Site visit')], ['Back to menu', more]]); }
function wa() { window.open(waLink("Hi, I'm interested in Nakshatra Homes. Please share details."), '_blank', 'noopener'); bot('Opening WhatsApp… If it didn\'t open, <a href="' + waLink("Hi, I'm interested in Nakshatra Homes.") + '" target="_blank" rel="noopener">tap here</a>.', [['Back to menu', more]]); }
function ask(interest) {
  lead = { interest, source: 'Chatbot' };
  step = 'name'; I.type = 'text'; I.inputMode = 'text'; I.placeholder = 'Your name'; I.autocomplete = 'name';
  bot(interest === 'Site visit' ? 'Lovely! Let\'s book your visit. May I have your <b>name</b>?' : 'Sure, I\'ll get our team to share the <b>' + esc(interest.toLowerCase()) + '</b>. What\'s your <b>name</b>?');
  setTimeout(() => I.focus(), 500);
}
function finish() {
  step = null; I.placeholder = 'Type a message…'; I.type = 'text';
  const msg = `Hi, I'm ${lead.name}. I'm interested in Nakshatra Homes: ${lead.interest}${lead.when ? ' (preferred: ' + lead.when + ')' : ''}. My number: ${lead.phone}.`;
  if (lead.interest === 'Brochure') bro();
  const w = lead.interest === 'Brochure' ? 1 : window.open(waLink(msg), '_blank', 'noopener');
  sendLead({ name: lead.name, phone: lead.phone, source: 'Chatbot', interest: lead.interest, message: lead.when ? 'Preferred time: ' + lead.when : '' }).then(ok => { if (ok && window.nhTrack) nhTrack('generate_lead', { form: 'chatbot', interest: lead.interest || '' }); if (!ok) setTimeout(() => bot(`Our server didn't respond, so your request may not have reached us. Please tap <b>Continue on WhatsApp</b> above, or <a href="${TEL}">call ${PHONE}</a>.`), 900); });
  bot(`Thank you, ${esc(lead.name.split(' ')[0])}! 🙏 ${lead.interest === 'Brochure' ? 'Your brochure is downloading now. ' : ''}Your request is saved and our team will call you on <b>${esc(lead.phone)}</b> shortly.<br><a class="nbot-go" href="${waLink(msg)}" target="_blank" rel="noopener">Continue on WhatsApp →</a>${w ? '' : '<br><small>Tap the button to open WhatsApp.</small>'}`, [['Back to menu', more]], 500);
}
F.addEventListener('submit', e => {
  e.preventDefault(); const v = I.value.trim(); if (!v) return; I.value = ''; say(esc(v), 'me');
  if (step === 'name') {
    if (v.length < 2) return bot('Could you share your full name?');
    lead.name = v; step = 'phone'; I.type = 'tel'; I.inputMode = 'tel'; I.placeholder = '10-digit mobile number'; I.autocomplete = 'tel';
    return bot(`Thanks ${esc(v.split(' ')[0])}! Your <b>mobile number</b>? We'll only use it to share details (<a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>).`);
  }
  if (step === 'phone') {
    const np = normPhone(v);
    if (!np) return bot('That doesn\'t look like a valid number. Please enter a 10-digit mobile number.');
    lead.phone = np;
    if (lead.interest === 'Site visit') { step = 'when'; I.type = 'text'; I.inputMode = 'text'; I.placeholder = 'e.g. Saturday 11 am'; return bot('When would you like to visit?', [['This weekend', () => { lead.when = 'This weekend'; finish(); }], ['Weekday', () => { lead.when = 'Weekday'; finish(); }], ['Call me to fix a time', () => { lead.when = 'Call to fix'; finish(); }]]); }
    return finish();
  }
  if (step === 'when') { lead.when = v; return finish(); }
  const t = v.toLowerCase();
  if (/price|cost|rate|budget|kitna|daam/.test(t)) return ask('Price & availability');
  if (/where|location|locat|address|addr|map|kahan|kaha|kidhar|pata|direction|reach|route|landmark|nearby|metro|airport|distance/.test(t)) return loc();
  if (/plan|layout|size|area|bhk|sq/.test(t)) return plan();
  if (/visit|see|dekh|site/.test(t)) return ask('Site visit');
  if (/360|tour|virtual|walk/.test(t)) return tour();
  if (/brochure|pdf|catalog/.test(t)) return ask('Brochure');
  if (/whats|chat|talk|call|agent|baat/.test(t)) return wa();
  if (/loan|emi|bank/.test(t)) return bot('Our team can guide you on home loan options. Leave your number and we will call you.', [['Get loan help', () => ask('Home loan help')], ['Back to menu', more]]);
  if (/^(hi|hello|hey|namaste)/.test(t)) return bot('Hello! 😊 What would you like to know?', menu());
  bot('Good question! Let me connect you with our team for that.', [['Request a call back', () => ask(v.slice(0, 80))], ['WhatsApp us', wa], ['Back to menu', more]]);
});
function open() {
  box.hidden = false; requestAnimationFrame(() => box.classList.add('on')); fab.setAttribute('aria-expanded', 'true'); fab.classList.add('open'); tip.classList.remove('on');
  if (!started) { started = true; bot('Namaste! 👋 Welcome to <b>Nakshatra Homes</b>. I can help with prices, floor plans, site visits and more.', menu(), 300); }
  setTimeout(() => I.focus({ preventScroll: true }), 350);
}
function close() { box.classList.remove('on'); fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('open'); setTimeout(() => { if (!box.classList.contains('on')) box.hidden = true; }, 250); }
fab.onclick = () => (box.classList.contains('on') ? close() : open());
$('nbotX').onclick = close;
const sc = document.querySelector('.sticky .schat');
if (sc) { sc.onclick = () => (box.classList.contains('on') ? close() : open()); new MutationObserver(() => sc.setAttribute('aria-expanded', fab.getAttribute('aria-expanded'))).observe(fab, { attributes: true, attributeFilter: ['aria-expanded'] }); }
tip.onclick = open;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
setTimeout(() => { if (!started) tip.classList.add('on'); setTimeout(() => tip.classList.remove('on'), 7000); }, 9000);

/* iPhone keyboard: keep the chat inside the visible area while typing */
if (window.visualViewport) {
  const vv = window.visualViewport, mq = matchMedia('(max-width:600px)');
  const fit = () => {
    const kb = mq.matches && !box.hidden && innerHeight - vv.height > 120;
    if (kb) {
      box.style.setProperty('top', (vv.offsetTop + 6) + 'px', 'important');
      box.style.setProperty('height', (vv.height - 12) + 'px', 'important');
      box.style.setProperty('bottom', 'auto', 'important');
      B.scrollTop = B.scrollHeight;
    } else ['top', 'height', 'bottom'].forEach(p => box.style.removeProperty(p));
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
  I.addEventListener('focus', () => setTimeout(fit, 300));
}
})();
