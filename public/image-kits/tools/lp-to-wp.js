// Copies a built PPC landing page (Worker /lp/{slug}/) into WordPress as a draft child of the private "lp" page.
// Runs in the logged-in staging admin tab: window.__lp2wp.run(slug) -> {id, link, preview}.
(() => {
const W = 'https://motortrade-accountants.justin-b8f.workers.dev';
const SERVICES = [["Accounts & tax returns", "Your numbers, in good order.", "Clear accounts and timely returns, shaped around your motor trade business. We help turn the paperwork into a financial picture you can understand.", ["Year-end accounts", "Tax return support", "Clear explanations"], "section-accounts.webp", "Accounts paperwork and a calculator on an organised desk"], ["VAT & margin scheme", "Get the detail right.", "Used vehicle stock brings its own VAT considerations. Get specialist support with your reporting, records and the treatment of eligible vehicles.", ["VAT reporting", "Margin scheme guidance", "Stock record reviews"], "section-vat.webp", "Car keys and a sales invoice beside a calculator"], ["Stock & stocking finance", "See beyond the forecourt.", "Understand how your stock, funding and cash flow fit together, so you can make better-informed buying and selling decisions.", ["Stock visibility", "Funding commitments", "Cash flow insight"], "section-stock.webp", "Used car stock on a forecourt"], ["Payroll", "Look after the people behind you.", "Help keeping your team’s pay and payroll obligations in order, leaving you more time to manage the workshop or dealership.", ["Payroll support", "Pay information", "Ongoing guidance"], "section-payroll.webp", "Garage team talking at a workbench"], ["Management accounts", "Know where you stand.", "Regular financial information helps you understand performance, spot changes and make decisions before year-end arrives.", ["Regular reporting", "Performance insight", "Practical conversations"], "section-management.webp", "Garage owner reviewing management accounts on a laptop"], ["Tax planning", "Fewer surprises. More forward thinking.", "Plan ahead for tax with specialist support that considers your business and individual circumstances.", ["Forward planning", "Tax position reviews", "Specialist advice"], "section-tax.webp", "Tax planning paperwork on a desk"], ["Business development", "Make room for what’s next.", "Practical guidance as your business grows and changes, from understanding your current performance to considering your next move.", ["Growth conversations", "Business performance", "Informed decisions"], "section-growth.webp", "A new workshop bay being fitted out"], ["Business protection", "Think beyond today.", "Consider risk, safeguard assets and plan for the future with advice focused on the long-term stability of your motor trade business.", ["Risk considerations", "Asset protection planning", "Long-term support"], "section-protection.webp", "Vehicle keys being locked in a key cabinet"]];
const MOTION = "// Shared by the landing pages and location pages: fade-up on scroll, and FAQs that slide open.\nfunction mtaMotion(targets){\n  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;\n  if(!reduce&&'IntersectionObserver' in window){\n    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('mta-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:0.08});\n    targets.forEach(function(el,i){\n      var r=el.getBoundingClientRect();\n      if(r.top<innerHeight&&r.bottom>0)return; // already on screen: leave as is\n      var sib=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):0;\n      el.classList.add('mta-rv');el.style.transitionDelay=Math.min(sib,4)*70+'ms';io.observe(el);\n    });\n    // Fallback so nothing can stay hidden: anything scrolled into view is shown.\n    var sweep=function(){document.querySelectorAll('.mta-rv:not(.mta-in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight*0.97&&r.bottom>0)el.classList.add('mta-in')})};\n    addEventListener('scroll',sweep,{passive:true});addEventListener('resize',sweep);setTimeout(sweep,800);\n  }\n  // FAQs: the answer itself slides open (height, margin and opacity), so it works even when the card is\n  // already stretched to its row's height in a grid.\n  document.querySelectorAll('.entry-content details').forEach(function(d){\n    var s=d.querySelector('summary');if(!s||d.dataset.mtaSlide)return;d.dataset.mtaSlide='1';\n    s.addEventListener('click',function(e){\n      if(reduce||!d.animate)return;\n      e.preventDefault();\n      if(d._busy)return;\n      var opening=!d.open;\n      if(opening)d.open=true;\n      var body=[].slice.call(d.children).filter(function(c){return c!==s&&c.offsetParent!==null||c!==s&&opening});\n      if(!body.length){if(!opening)d.open=false;return}\n      d._busy=true;var left=body.length;\n      body.forEach(function(c){\n        var cs=getComputedStyle(c),h=c.offsetHeight,mt=cs.marginTop,mb=cs.marginBottom,pt=cs.paddingTop,pb=cs.paddingBottom;\n        var shut={height:'0px',marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0};\n        var full={height:h+'px',marginTop:mt,marginBottom:mb,paddingTop:pt,paddingBottom:pb,opacity:1};\n        c.style.overflow='hidden';\n        var a=c.animate(opening?[shut,full]:[full,shut],{duration:opening?420:320,easing:'cubic-bezier(.2,.7,.2,1)'});\n        var done=false,end=function(){if(done)return;done=true;c.style.overflow='';if(--left===0){d._busy=false;if(!opening)d.open=false}};\n        a.onfinish=a.oncancel=end;setTimeout(end,(opening?420:320)+120);\n      });\n    });\n  });\n}\n";
const CRM = { url: 'https://dipjypzrfigkzuarlsov.supabase.co/functions/v1/inbound-webform-email', key: 'd4b7e1a9-2c3f-4e58-9a61-0b7c5d2e8f34' };
let nonce;
const api = async (path, opt = {}) => {
  nonce = nonce || await fetch('/wp-admin/admin-ajax.php?action=rest-nonce').then(r => r.text());
  const r = await fetch('/wp-json/wp/v2/' + path, { ...opt, headers: { 'X-WP-Nonce': nonce, ...(opt.body && !(opt.body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}), ...(opt.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(path + ' ' + r.status + ' ' + (j.message || ''));
  return j;
};

// ---- images: one WordPress media item per /assets/ file, reused across pages ----
const media = {};
async function upload(path, alt) {
  if (media[path]) return media[path];
  const name = path.split('/').pop();
  const base = name.replace(/\.[a-z0-9]+$/i, '');
  const found = (await api('media?per_page=20&search=' + encodeURIComponent(base))).find(m => m.source_url.split('/').pop() === name || m.source_url.split('/').pop().replace(/-\d+(\.[a-z]+)$/, '$1') === name && m.slug === base.toLowerCase());
  if (found) return (media[path] = { id: found.id, url: found.source_url });
  const blob = await fetch(W + path).then(r => { if (!r.ok) throw new Error('asset ' + path + ' ' + r.status); return r.blob(); });
  const m = await api('media', { method: 'POST', body: blob, headers: { 'Content-Disposition': 'attachment; filename="' + name + '"', 'Content-Type': blob.type || 'image/webp' } });
  if (alt) await api('media/' + m.id, { method: 'POST', body: JSON.stringify({ alt_text: alt }) });
  return (media[path] = { id: m.id, url: m.source_url });
}

// ---- styles: scope the page's CSS to .mta-lp so it never touches the theme ----
function scopeSel(sel, pageClass) {
  return splitTop(sel).map(s => {
    s = s.trim();
    if (!s) return s;
    if (/^(html|body|:root)$/.test(s)) return '.mta-lp';
    if (s === '*') return '.mta-lp,.mta-lp *';
    if (/^(html|body)[\s>]/.test(s)) s = s.replace(/^(html|body)\s*>?\s*/, '');
    if (/^\.(location-page|margin-page)/.test(s)) return '.mta-lp' + s;
    if (/^(footer|\.footer-|dialog|\.close\b|\.mta-site-footer)/.test(s)) return null;
    if (/^::?backdrop/.test(s)) return null;
    return '.mta-lp ' + s;
  }).filter(Boolean).join(',');
}
// Split a selector list on top-level commas only (not inside :is(), :not() etc.).
function splitTop(sel) {
  const out = []; let depth = 0, cur = '';
  for (const ch of sel) { if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--; if (ch === ',' && !depth) { out.push(cur); cur = ''; } else cur += ch; }
  out.push(cur); return out;
}
// Find the index of the brace that closes the block opened at i (s[i] === '{'), skipping strings and comments.
function closeOf(css, i) {
  let depth = 0;
  for (let j = i; j < css.length; j++) {
    const c = css[j];
    if (c === '"' || c === "'") { j = css.indexOf(c, j + 1); if (j < 0) return css.length; continue; }
    if (c === '/' && css[j + 1] === '*') { j = css.indexOf('*/', j + 2) + 1; continue; }
    if (c === '{') depth++; else if (c === '}' && !--depth) return j;
  }
  return css.length;
}
// Scope stylesheet text, keeping every declaration exactly as written (the CSSOM drops border values that use var()).
function scopeCss(css, pageClass, mapUrl) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '', i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const at = css.slice(i).match(/^\s*@(import|charset|namespace)(?:[^;"'{]|"[^"]*"|'[^']*')*;/);
    if (at) { i += at[0].length; continue; }
    const prelude = css.slice(i, open).trim(), close = closeOf(css, open), body = css.slice(open + 1, close);
    if (/^@(media|supports|container|layer)/.test(prelude)) { const inner = scopeCss(body, pageClass, mapUrl); if (inner) out += prelude + '{' + inner + '}'; }
    else if (prelude.startsWith('@')) out += prelude + '{' + mapUrl(body) + '}';
    else { const sel = scopeSel(prelude, pageClass); if (sel) out += sel + '{' + mapUrl(body) + '}'; }
    i = close + 1;
  }
  return out;
}

// ---- the script each WordPress page carries (forms to the CRM, self-check, calculator, services, mobile bar) ----
function pageScript(cfg) {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const track = ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const q = new URLSearchParams(location.search);
  $$('[data-lead-form]').forEach(f => track.forEach(k => { if (f.elements[k] && q.get(k)) f.elements[k].value = q.get(k); }));

  // Self-check: progress, message and the score sent with the form.
  const self = document.getElementById('self-form');
  function selfUpdate() {
    if (!self) return;
    const answers = [0, 1, 2, 3, 4].map(i => (self.querySelector('input[name="answer-' + i + '"]:checked') || {}).value || null);
    const answered = answers.filter(Boolean).length, score = answers.filter(a => a && a !== 'yes').length;
    const msg = answered === 0 ? 'Two or more “No” or “Not sure”? Book a free check.' : answered < 5 ? 'Keep going to see where a specialist check could help.' : score >= 2 ? score + ' answers to take a closer look at. Let’s check your margin scheme.' : score === 1 ? 'One point worth a closer look. A free check can help.' : 'Your answers look encouraging. A review of your records can help confirm the detail.';
    const p = document.getElementById('check-progress'), r = document.getElementById('check-result');
    if (p) p.textContent = answered + ' OF 5 ANSWERED';
    if (r) r.textContent = msg;
    const box = self.querySelector('.check-result'); if (box) box.classList.toggle('engaged', answered >= 3);
    $$('[data-lead-form]').forEach(f => { if (f.elements.self_check_score) { f.elements.self_check_score.value = answered ? score : ''; f.elements.self_check_answered.value = answered; } });
  }
  if (self) { self.addEventListener('change', selfUpdate); self.addEventListener('submit', e => e.preventDefault()); }

  // Margin scheme calculator.
  const calc = document.querySelector('.calc');
  if (calc) {
    const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 });
    const money = n => gbp.format(Math.round(n * 100) / 100);
    const parse = v => { const n = parseFloat(String(v).replace(/[£,\s]/g, '')); return Number.isFinite(n) && n >= 0 ? n : 0; };
    const inp = id => document.getElementById(id);
    let tracked = false;
    const draw = () => {
      const purchase = parse(inp('calc-bought').value), selling = parse(inp('calc-sold').value), costs = parse(inp('calc-prep').value);
      const margin = selling - purchase, vat = margin > 0 ? margin / 6 : 0, kept = margin - vat;
      const wm = selling - (purchase + costs), wv = wm > 0 ? wm / 6 : 0, under = vat - wv;
      const res = calc.querySelector('.calc-results');
      const rows = res.querySelectorAll('.calc-row strong');
      rows[0].textContent = money(Math.max(margin, 0)); rows[1].textContent = money(vat); rows[2].textContent = money(Math.max(kept, 0));
      res.querySelectorAll('.calc-note,.calc-warning').forEach(e => e.remove());
      const btn = res.querySelector('.button');
      if (margin <= 0 && selling > 0) { const n = document.createElement('p'); n.className = 'calc-note'; n.textContent = 'Sold at a loss or break-even: no VAT is due on this car. Under the standard margin scheme, the loss can’t be set against other sales.'; res.insertBefore(n, btn); }
      if (costs > 0 && under > 0.004) { const w = document.createElement('div'); w.className = 'calc-warning'; w.innerHTML = '<strong>Watch out:</strong> adding the ' + money(costs) + ' of repairs and prep to the purchase price would cut the VAT to ' + money(wv) + ', under-declaring <b>' + money(under) + '</b> on this one car. HMRC excludes these costs from the margin; their VAT is reclaimed separately under normal rules.'; res.insertBefore(w, btn); }
    };
    calc.addEventListener('input', () => { draw(); if (!tracked) { tracked = true; window.mtaTrack && mtaTrack('calculator_use', { form_name: 'margin_scheme_calculator' }); } });
  }

  // Services explorer.
  const menu = document.querySelector('.service-menu');
  if (menu && cfg.services) {
    const tabs = $$('.service-tab', menu), panel = document.getElementById('service-panel');
    const pick = (i, focus) => {
      const [title, heading, copy, tags, img, alt] = cfg.services[i];
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'service-tab-' + i);
      const im = panel.querySelector('.service-photo img'); im.src = img; im.alt = alt;
      panel.querySelector('.service-counter').textContent = String(i + 1).padStart(2, '0') + ' / 0' + cfg.services.length;
      panel.querySelector('.service-detail .eyebrow').textContent = title;
      panel.querySelector('.service-detail h3').textContent = heading;
      panel.querySelector('.service-detail > p:not(.eyebrow)').textContent = copy;
      const ul = panel.querySelector('.service-detail ul'); ul.innerHTML = ''; tags.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const n = tabs.length, k = e.key;
        const next = k === 'ArrowDown' || k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowUp' || k === 'ArrowLeft' ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if (next < 0) return; e.preventDefault(); pick(next, true);
      });
    });
  }

  // Mobile swipe rows: dots show the card in view and jump to a card when tapped.
  $$('.mta-lp .swipe-dots').forEach(dots => {
    const row = dots.previousElementSibling, btns = $$('button', dots);
    if (!row) return;
    const step = () => row.children[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0);
    const mark = () => { const a = Math.min(btns.length - 1, Math.round(row.scrollLeft / step())); btns.forEach((b, i) => i === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
    row.addEventListener('scroll', mark, { passive: true });
    btns.forEach((b, i) => b.addEventListener('click', () => row.scrollTo({ left: row.children[i].offsetLeft - row.children[0].offsetLeft, behavior: 'smooth' })));
    mark();
  });

  // Mobile bar hides while a form is on screen.
  const bar = document.querySelector('.mta-lp .mobile-bar');
  if (bar && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); bar.classList.toggle('hidden', seen.size > 0); });
    $$('[data-lead-form]').forEach(f => io.observe(f));
  }

  // Lead forms: straight into the CRM's PPC landing pages channel.
  const LABELS = [['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['business', 'Business type'], ['turnover', 'Annual turnover'], ['cars_sold', 'Cars sold per month'], ['vat_registered', 'VAT registered'], ['self_check_score', 'Self-check score'], ['self_check_answered', 'Self-check questions answered'], ['newsletter', 'Newsletter'], ['city', 'Landing page area'], ['kw', 'Landing page wording']];
  const clean = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 500);
  $$('[data-lead-form]').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault();
    let msg = form.querySelector('.form-message');
    const say = t => { if (!msg) { msg = document.createElement('p'); msg.className = 'form-message'; msg.setAttribute('role', 'status'); form.appendChild(msg); } msg.textContent = t; };
    const f = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, clean(v)]));
    const digits = (f.phone || '').replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) { say('Please enter a valid phone number with 10–15 digits.'); form.elements.phone.focus(); return; }
    if ((f.name || '').length < 2) { say('Please enter your name.'); return; }
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) { say('Please enter a valid email address.'); return; }
    const page = new URL(location.href);
    track.forEach(k => { if (f[k] && !page.searchParams.has(k)) page.searchParams.set(k, f[k]); });
    const where = f.page === 'margin-scheme' ? 'VAT margin scheme' : f.city === 'UK' || !f.city ? 'UK' : f.city;
    const lines = LABELS.filter(([k]) => f[k]).map(([k, l]) => l + ': ' + (k === 'newsletter' ? (f[k] === 'yes' ? 'Yes, opted in' : f[k]) : f[k]));
    lines.push('Form: ' + (f.page === 'margin-scheme' ? 'Free margin scheme check' : 'Free discovery call') + ' (' + page.pathname + ')');
    const btn = form.querySelector('button[type=submit]'), label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch(cfg.crm.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form_key: cfg.crm.key, subject: 'PPC landing page: ' + where, details: lines.join('\n'), email: (f.email || '').toLowerCase(), name: f.name, page_url: page.toString() }) });
      if (!r.ok) throw new Error(r.status);
      window.mtaTrack && mtaTrack('generate_lead', { form_name: (f.page === 'margin-scheme' ? 'lp_margin_check' : 'lp_discovery_call') + (form.classList.contains('quick') ? '_quick' : ''), lead_source: 'landing_page', self_check_score: f.self_check_score || undefined });
      form.reset(); selfUpdate();
      say('Your request was submitted. Thank you — we’ll be in touch within 1 working day.');
    } catch (err) { say('We couldn’t send your request. Please try again or call 01603 904131.'); }
    finally { btn.disabled = false; btn.innerHTML = label; }
  }));
}

// ---- build one page ----
async function build(slug, opts = {}) {
  const html = await fetch(W + '/lp/' + slug + '/').then(r => r.text());
  const d = new DOMParser().parseFromString(html, 'text/html');
  const root = d.querySelector('.location-page, .margin-page');
  const pageClass = root.classList.contains('margin-page') ? 'margin-page' : 'location-page';
  const title = d.title, desc = d.querySelector('meta[name=description]')?.content || '';
  const ogPath = new URL(d.querySelector('meta[property="og:image"]')?.content || W + '/assets/lp/og-uk-motor-trade.jpg').pathname;

  // Images used by the page, its CSS and the services explorer.
  const cssHref = [...d.querySelectorAll('link[rel=stylesheet]')].map(l => l.getAttribute('href'));
  let css = '';
  for (const h of cssHref) css += await fetch(W + h).then(r => r.text());
  // Font imports become <link> tags (WordPress would turn the & in an @import URL into &#038; inside <style>).
  const fontUrls = [...css.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s]+)["']?\s*\)?[^;]*;/g)].map(m => m[1]);
  const imports = fontUrls.map(u => '<link rel="stylesheet" href="' + u + '">').join('');
  const paths = new Set();
  const alts = {};
  root.querySelectorAll('img[src^="/assets/"]').forEach(i => { paths.add(i.getAttribute('src')); alts[i.getAttribute('src')] = i.alt; });
  root.querySelectorAll('[style*="/assets/"]').forEach(e => (e.getAttribute('style').match(/\/assets\/[^)'"\s]+/g) || []).forEach(p => paths.add(p)));
  (css.match(/\/assets\/[^)'"\s]+/g) || []).forEach(p => paths.add(p));
  SERVICES.forEach(s => { paths.add('/assets/' + s[4]); alts['/assets/' + s[4]] = s[5]; });
  paths.add(ogPath);
  const map = {};
  for (const p of paths) {
    try { map[p] = (await upload(p, alts[p] || '')).url; } catch (e) { console.warn(e.message); }
  }
  const mapUrl = s => s.replace(/\/assets\/[^)'"\s]+/g, p => map[p] || W + p).replace(/url\((["']?)\/_next\//g, 'url($1' + W + '/_next/');

  const scoped = scopeCss(css, pageClass, mapUrl)
    + '.mta-lp{margin-top:0!important;margin-bottom:0!important;position:relative}'
    // The landing page's own header (logo, phone, book button) replaces the theme header, as on the original pages.
    + 'body:has(.mta-lp.lp-head) .wp-site-blocks>header.wp-block-template-part{display:none!important}'
    + 'body:has(.mta-lp.lp-head) .wp-site-blocks>main{margin-top:0!important}'
    + '.mta-lp.lp-head{position:sticky!important;top:var(--wp-admin--admin-bar--height,0px);z-index:60}'
    + '.mta-lp.lp-head header{position:relative;top:auto}.mta-lp .head img{display:block}'
    + '@media (prefers-reduced-motion:no-preference){.mta-rv{opacity:0;transform:translateY(28px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1)}.mta-rv.mta-in{opacity:1;transform:none}}'
    + '.mta-lp .mobile-bar.hidden{display:none!important}.mta-lp .form-message{margin-top:12px;font-weight:600}';

  // Page content: each section in its own block, links made relative to the site.
  const head = root.querySelector('header');
  if (head) { const img = head.querySelector('img[src^="/assets/"]'); if (img) { paths.add(img.getAttribute('src')); if (!map[img.getAttribute('src')]) map[img.getAttribute('src')] = (await upload(img.getAttribute('src'), img.alt)).url; } }
  const sections = [...root.querySelectorAll(':scope > main > *, :scope > .mobile-bar')];
  const fix = el => {
    el.querySelectorAll('dialog').forEach(x => x.remove());
    if (opts.thanks) el.querySelectorAll('script[type="application/ld+json"]').forEach(x => x.remove());
    el.querySelectorAll('img[src^="/assets/"]').forEach(i => { i.src = map[i.getAttribute('src')] || i.src; });
    [el, ...el.querySelectorAll('[style]')].forEach(e => { const st = e.getAttribute('style'); if (st && st.includes('/assets/')) e.setAttribute('style', mapUrl(st)); });
    el.querySelectorAll('a[href^="https://themotortradeaccountants.co.uk/"]').forEach(a => a.setAttribute('href', a.getAttribute('href').replace('https://themotortradeaccountants.co.uk', '')));
    return el.outerHTML;
  };
  const ld = [...d.querySelectorAll('script[type="application/ld+json"]')].map(s => '<script type="application/ld+json">' + mapUrl(s.textContent).replace(/</g, '\\u003c') + '</script>').join('');
  const services = SERVICES.map(s => [s[0], s[1], s[2], s[3], map['/assets/' + s[4]] || W + '/assets/' + s[4], s[5]]);
  // Base64 so WordPress's content filters (which turn & into &#038;) can't alter the code.
  const code = MOTION + '\n(' + pageScript.toString() + ')(' + JSON.stringify({ services, crm: CRM }) + ');'
    + "\nmtaMotion([].concat.apply([], [].map.call(document.querySelectorAll('.mta-lp:not(.lp-head) > section'), function (sec, i) { if (sec.matches('.hero,.margin-hero')) return []; var w = sec.querySelector(':scope > .wrap'); return w ? [].slice.call(w.children) : [sec]; })));";
  const script = '<script>Function(decodeURIComponent(escape(atob("' + btoa(unescape(encodeURIComponent(code))) + '"))))()</script>';
  const block = (h) => '<!-- wp:html -->\n' + h + '\n<!-- /wp:html -->';
  const blocks = sections.map((s, i) => block('<div class="mta-lp alignfull ' + pageClass + '">' + fix(s) + '</div>' + (i === sections.length - 1 ? script : '')));
  blocks.unshift(block(imports + '<style>' + scoped + '</style>' + (opts.thanks ? '' : ld) + (head ? '<div class="mta-lp alignfull lp-head ' + pageClass + '">' + fix(head) + '</div>' : '')));
  // The Jotform discovery call form replaces the built-in main form (the quick forms stay as they are).
  const jot = await fetch(W + '/image-kits/tools/' + (opts.thanks ? 'mta-thanks.js' : 'lp-jotform.js'), { cache: 'no-store' }).then(r => r.text());
  const thanksCss = opts.thanks ? await fetch(W + '/image-kits/tools/mta-thanks.css', { cache: 'no-store' }).then(r => r.text()) : '';
  blocks.push(block('<!-- mta-lp-jotform --><style id="mta-lp-jotform">@media(min-width:701px){.mta-lp .hero-grid,.mta-lp .margin-hero-grid{grid-template-columns:minmax(0,1fr) minmax(360px,min(646px,49%))!important;gap:4%!important}}.mta-lp .mta-jot-card{padding:22px 8px 16px!important}.mta-lp .mta-jot-card>p,.mta-lp .mta-jot-card>h2,.mta-lp .mta-jot-card>h3{padding-inline:14px}@media(min-width:1100px){.mta-lp .mta-jot-card>p,.mta-lp .mta-jot-card>h2,.mta-lp .mta-jot-card>h3{padding-inline:28px}}.mta-lp .mta-jot-card .mta-jotform-embed{margin:10px 0 0;background:#fff;overflow:hidden}.mta-lp .mta-jot-card .mta-jot-note{font-size:13px;color:#56615C;text-align:center;margin:3px 0 0;padding-inline:14px;line-height:1.3}' + thanksCss.replace(/\s*\n\s*/g, '') + '</style><script>Function(decodeURIComponent(escape(atob("' + btoa(unescape(encodeURIComponent(jot))) + '"))))()</script><!-- /mta-lp-jotform -->'));
  return { title, desc, content: blocks.join('\n\n'), og: map[ogPath] ? (media[ogPath] || {}).id : 0, h1: root.querySelector('h1')?.textContent };
}

async function parent() {
  const ex = await api('pages?slug=lp&status=publish,private,draft&context=edit');
  if (ex.length) return ex[0].id;
  return (await api('pages', { method: 'POST', body: JSON.stringify({ title: 'Landing pages', slug: 'lp', status: 'private', content: '' }) })).id;
}

async function run(slug, opts = {}) {
  let pid = await parent();
  const p = await build(slug, opts);
  if (opts.thanks) {
    // Thank-you page: a child of the landing page, /lp/{slug}/thank-you/, never indexed.
    const lpPage = (await api('pages?slug=' + slug + '&parent=' + pid + '&status=publish,private,draft&context=edit'))[0];
    if (!lpPage) throw new Error('landing page not found: ' + slug);
    pid = lpPage.id; slug = 'thank-you';
    p.title = p.title.replace(' | ', ' – Thank you | '); p.desc = '';
  }
  const existing = (await api('pages?slug=' + slug + '&parent=' + pid + '&status=publish,private,draft,pending&context=edit'))[0];
  const body = {
    title: p.title.split(' | ')[0], slug, parent: pid, content: p.content, featured_media: p.og || 0,
    meta: { jetpack_seo_html_title: p.title, advanced_seo_description: p.desc, jetpack_seo_noindex: true },
  };
  if (!existing) body.status = 'draft';
  const saved = await api('pages' + (existing ? '/' + existing.id : ''), { method: 'POST', body: JSON.stringify(body) });
  return { id: saved.id, status: saved.status, link: saved.link, bytes: p.content.length };
}
window.__lp2wp = { run, build, media };
})();
