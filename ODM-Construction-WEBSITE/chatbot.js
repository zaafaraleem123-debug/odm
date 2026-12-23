/* ODM Construction: a simple help chat with set answers. Nothing leaves the page until the visitor taps WhatsApp or call. */
(function () {
  'use strict';
  const S = window.SITE || {};
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:9px 18px 9px 9px;border:0;border-radius:999px;background:#14213d;color:#fff;font:600 .95rem 'Figtree',system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(11,20,38,.75);transition:transform .35s cubic-bezier(.22,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);background:#101b33}.lt-btn i{width:34px;height:34px;border-radius:50%;background:#ff6b4a;color:#14213d;display:grid;place-items:center;font-style:normal;font-size:1rem;font-weight:800;transition:transform .5s cubic-bezier(.22,.7,.2,1)}.lt-btn:hover i{transform:rotate(-14deg)}
.lt-box{position:fixed;right:18px;bottom:84px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#f2f1ee;border-radius:18px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(11,20,38,.6);transform-origin:bottom right;animation:ltIn .35s cubic-bezier(.22,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.92) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#14213d;color:#fff;box-shadow:inset 0 -4px 0 #ff6b4a}
.lt-head b{font:800 1.08rem 'Bricolage Grotesque',system-ui,sans-serif;display:block}.lt-head small{color:#ffb39f;font:500 .78rem 'Figtree',sans-serif}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:50%}.lt-head button:hover{background:rgba(255,255,255,.15)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:14px;font:.95rem/1.5 'Figtree',system-ui,sans-serif;white-space:pre-line;animation:ltIn .3s ease}
.lt-bot{background:#fff;color:#141a2b;border:1px solid #e0dfda;border-bottom-left-radius:4px;align-self:flex-start}.lt-bot a{color:#34529c;font-weight:700;text-decoration-color:#ff6b4a;text-decoration-thickness:2px}
.lt-me{background:#14213d;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1.5px solid #14213d;background:#fff;color:#14213d;border-radius:999px;padding:6px 12px;font:600 .85rem 'Figtree',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#14213d;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e0dfda;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e0dfda;border-radius:999px;padding:10px 14px;font:inherit}.lt-form input:focus{outline:0;border-color:#14213d}
.lt-form button{border:0;background:#ff6b4a;color:#14213d;border-radius:999px;padding:0 16px;font-weight:700;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#8d94a8;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:84px;right:12px;padding:8px}.lt-btn span{display:none}.lt-box{right:12px;bottom:144px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with ODM Construction'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">?</i><span>Ask about your project</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  const tel = () => `<a href="${S.phoneHref}">${S.phone}</a>`;
  const wa = (t) => `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || `Hi ${S.name}, I’d like a quote for `)}" target="_blank" rel="noopener">WhatsApp</a>`;
  const svc = (id, tab, label) => `<a href="services.html?tab=${tab}#${id}">${label}</a>`;
  const MAIN = ['Services', 'Get a quote', 'Areas', 'Contact'];
  const MAP = { 'Services': 'services', 'Get a quote': 'quote', 'Areas': 'area', 'Contact': 'contact', 'Refurbs': 'refurbishment', 'Decorating': 'decorating', 'Kitchens': 'kitchen', 'Planning': 'planning permission', 'Living there': 'stay in the house' };
  const intents = [
    { re: /leak|drip|flood|burst|water (is )?coming|emergency/i, run: () => say(`Sorry to hear that. If water is coming through, turn it off at the stopcock if you can and keep it away from lights and sockets. Then call ${tel()} to ask if we can help.`).then(() => chips(MAIN)) },
    { re: /quote|price|cost|how much|estimate|£|cheap|budget|per (square|m|room|day)/i, run: () => say(`Every job is different, so we price it once we’ve seen it. The quickest way: send photos and a line about each room on ${wa()}, or use the <a href="quote.html">quote form</a>.`).then(() => chips(['Contact', 'Services'])) },
    { re: /planning|permission|permitted|building reg|party wall|council|architect|drawings?|plans/i, run: () => say(`Most refurbishments and decorating don’t need planning permission. Extensions and lofts may, and usually need building regulations approval. Check the Planning Portal or your council, and ask us when we visit.`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /stay|live (in|there)|move out|while (you|the work)|dust|mess|clean/i, run: () => say(`Often you can stay put, depending on the work. We’ll talk through which rooms will be out of action and for how long when we visit. <a href="index.html#plan">Four things that help</a>`).then(() => chips(['Refurbs', 'Get a quote'])) },
    { re: /paint|decorat|wallpaper|colour|color|emulsion|gloss|woodwork|ceiling/i, run: () => say(`Painting and decorating inside and out: walls, ceilings, woodwork and doors, with the prep done first. Try a wall colour on the <a href="index.html#top">home page</a>. ${svc('paint', 'finish', 'Painting & decorating')}`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /plaster|skim|crack|render|patch|artex/i, run: () => say(`Skimming, patch repairs and re-plastering walls and ceilings. ${svc('plaster', 'finish', 'Plastering')}`).then(() => chips(['Decorating', 'Get a quote'])) },
    { re: /kitchen|bathroom|shower|tiling|tile|wet ?room|toilet|en.?suite/i, run: () => say(`Kitchens and bathrooms stripped out, fitted and finished, including tiling. ${svc('kitchen', 'build', 'Kitchens & bathrooms')}`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /extension|extend|side return|rear|wrap.?around/i, run: () => say(`Rear and side extensions that add a room or open up the kitchen. ${svc('ext', 'build', 'Extensions')}`).then(() => chips(['Planning', 'Get a quote'])) },
    { re: /loft|attic|dormer|velux/i, run: () => say(`Loft conversions: dormer or Velux, for a bedroom, office or bathroom. ${svc('loft', 'build', 'Loft conversions')}`).then(() => chips(['Planning', 'Get a quote'])) },
    { re: /knock|open plan|wall|steel|rsj|structural|brick|repoint/i, run: () => say(`Knock-throughs, new walls and repointing. ${svc('struct', 'build', 'Knock-throughs & brickwork')}`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /floor|laminate|lvt|vinyl|skirting/i, run: () => say(`Wood, laminate and vinyl floors laid, with skirting to finish. ${svc('floor', 'finish', 'Flooring')}`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /carpent|joiner|door|shelv|storage|wardrobe/i, run: () => say(`Doors hung, shelving and storage built, and general joinery. ${svc('carpentry', 'finish', 'Carpentry')}`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /refurb|renovat|flat|whole house|landlord|rental|do up|modernis/i, run: () => say(`Refurbishments of rooms, flats and whole houses, from strip-out to the last coat of paint. ${svc('refurb', 'build', 'Refurbishments')}`).then(() => chips(['Living there', 'Get a quote'])) },
    { re: /insur|guarantee|warrant|qualif|accredit|certif|review|how long|experience|years|timescale|start date|available/i, run: () => say(`Please ask us about that directly for your job. Call ${tel()} or message on ${wa()}.`).then(() => chips(MAIN)) },
    { re: /area|where|cover|near|local|postcode|location|based|london|deptford|greenwich|lewisham|peckham|catford|blackheath|bermondsey|rotherhithe|woolwich/i, run: () => say(`We’re based in South East London. Send your postcode on ${wa(`Hi ${S.name}, do you cover my area? My postcode is `)} and we’ll confirm.`).then(() => chips(MAIN)) },
    { re: /service|what do you do|offer|help with|do you do/i, run: () => say(`Building: refurbishments, extensions, loft conversions, kitchens and bathrooms, knock-throughs. Finishing: painting and decorating, plastering, flooring and carpentry. <a href="services.html">All services</a>`).then(() => chips(['Refurbs', 'Kitchens', 'Decorating', 'Get a quote'])) },
    { re: /contact|phone|call|number|whatsapp|text|message|hours|open/i, run: () => say(`📞 Call ${tel()}\n💬 ${wa()}\n✉️ Text the same number\nOr <a href="contact.html">see all the ways to reach us</a>.`).then(() => chips(MAIN)) },
    { re: /^(hi|hello|hey|hiya|alright|yo|good (morning|afternoon|evening))\b/i, run: () => say('Hi! What are you thinking of having done?').then(() => chips(MAIN)) },
    { re: /thank|cheers|\bta\b|great|perfect|nice/i, run: () => say('No problem. Speak soon!').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 550) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`Best to ask us directly. Message us on ${wa()} or call ${tel()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with ODM Construction');
      box.innerHTML = '<div class="lt-head"><div><b>ODM Construction</b><small>Building or decorating questions? Ask away</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label for="lt-in" style="position:absolute;left:-9999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Type a question…" maxlength="300"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hi! Welcome to <strong>ODM Construction</strong> in South East London. Ask about refurbs, extensions, kitchens, plastering, decorating, or how to get a quote.', 300).then(() => chips(MAIN)); }
  }
  function close() { if (!box) return; box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
