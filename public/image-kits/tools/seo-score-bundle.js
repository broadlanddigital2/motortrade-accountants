const UA='Mozilla/5.0 (compatible; RCG-SEO-Optimiser/1.0; +https://staff.racecargraphics.uk)';
const clean=(v    ,n=500)=>String(v??'').trim().slice(0,n);
const sleep=(ms       )=>new Promise(r=>setTimeout(r,ms));
const decode=(s       )=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&#x27;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n)));
const text=(html       )=>decode(html.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
function attr(tag       ,name       ){const m=new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i').exec(tag);return m?decode(m[1]??m[2]??m[3]??''):null;}
function normPath(u    ){let p=u.pathname.replace(/\/{2,}/g,'/');if(p.length>1)p=p.replace(/\/+$/,'');return p||'/';}
function designIdFrom(html       ){
 for(const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  let j    ;try{j=JSON.parse(m[1]);}catch{continue;}
  const stack=[j];
  while(stack.length){const o=stack.pop();if(!o||typeof o!=='object')continue;if(Array.isArray(o)){stack.push(...o);continue;}
   const t=String(o['@type']||'');
   if(/Product/.test(t)){if(Array.isArray(o.hasVariant)&&o.hasVariant[0]?.productID)return String(o.hasVariant[0].productID);if(o.productID)return String(o.productID);}
   if(o['@graph'])stack.push(o['@graph']);if(o.mainEntity)stack.push(o.mainEntity);}
 }
 return null;
}
// Images placeholders and avatars don't count as a real picture of the business or page.
const PLACEHOLDER_IMG=/placeholder|default[-_]?image|no[-_]?image|gravatar|avatar|blank\.(png|gif|jpe?g)|spacer/i;
function schemaFacts(html       ){
 const types=new Set        ();let faq=false;
 // Pictures in the schema (image, primaryImageOfPage, contentUrl, thumbnailUrl), the logo, and the map details (geo,
 // hasMap) on a business / organisation entry (LocalBusiness subtypes such as AccountingService count).
 const imgs=new Set        ();let logo=false,map=false,business=false;
 const urlsOf=(v    )         =>!v?[]:typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(urlsOf):typeof v==='object'?[v.url,v.contentUrl,v['@id']].filter((x    )=>typeof x==='string'&&/^https?:|^\//.test(x)&&!/#/.test(x)):[];
 for(const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  let j    ;try{j=JSON.parse(m[1]);}catch{continue;}
  const stack=[j];let guard=0;
  while(stack.length&&guard++<500){const o=stack.pop();if(!o||typeof o!=='object')continue;if(Array.isArray(o)){stack.push(...o);continue;}
   for(const t of [].concat(o['@type']||[]))types.add(String(t));if(String(o['@type'])==='FAQPage')faq=true;
   for(const k of ['image','primaryImageOfPage','contentUrl','thumbnailUrl'])for(const u of urlsOf(o[k]))imgs.add(u);
   if([].concat(o['@type']||[]).some((t    )=>/LocalBusiness|Organization|Business|Store|AutoRepair|Shop|Dealer|AccountingService|FinancialService|ProfessionalService|LegalService|Attorney|Notary|Dentist|Physician|Agency|Contractor|Electrician|Plumber|Locksmith|Restaurant|Hotel|Gym|Salon/.test(String(t)))){business=true;if(urlsOf(o.logo).length)logo=true;if(o.geo||o.hasMap)map=true;}
   for(const v of Object.values(o))if(v&&typeof v==='object')stack.push(v);}
 }
 const all=[...imgs];
 return {schema:[...types].slice(0,30),faqSchema:faq,schemaImages:all.slice(0,10),schemaImageReal:all.some(u=>!PLACEHOLDER_IMG.test(u)),schemaBusiness:business,schemaLogo:logo,schemaMap:map};
}
async function readPage(url       ,origin       ,alias=''){
 const t0=Date.now();
 try{
  // Hosts that rate-limit (WordPress.com answers 429 to quick bursts): wait as asked (or 3s, then 8s) and try again.
  const status=200;const finalUrl=url;const html=await window.__getHtml(url);const ms=Date.now()-t0;
  if(!html)return {url,status,facts:{final:finalUrl,ms}};
  const bytes=new TextEncoder().encode(html).length;
  const head=(/<head[\s\S]*?<\/head>/i.exec(html)||[html.slice(0,20000)])[0];
  const title=text((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)||['',''])[1]);
  let description            =null,robots='',canonical='';
  for(const m of head.matchAll(/<meta\b[^>]*>/gi)){const n=(attr(m[0],'name')||'').toLowerCase();if(n==='description')description=(attr(m[0],'content')||'').trim();if(n==='robots')robots=(attr(m[0],'content')||'').toLowerCase();}
  for(const m of head.matchAll(/<link\b[^>]*>/gi))if((attr(m[0],'rel')||'').toLowerCase()==='canonical')canonical=attr(m[0],'href')||'';
  const body=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<noscript[\s\S]*?<\/noscript>/gi,' ').replace(/<svg[\s\S]*?<\/svg>/gi,' ');
  const levels         =[];const h1s         =[];
  const heads                      =[];
  for(const m of body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)){levels.push(Number(m[1]));const ht=text(m[2]).slice(0,200);if(m[1]==='1')h1s.push(ht);if(heads.length<60)heads.push({l:Number(m[1]),t:ht});}
  const skips=new Set        ();for(let i=1;i<levels.length;i++)if(levels[i]>levels[i-1]+1)skips.add('h'+levels[i-1]+' → h'+levels[i]);
  if(levels.length&&levels[0]>1&&!h1s.length)skips.add('starts at h'+levels[0]);
  const main=(/<main\b[\s\S]*?<\/main>/i.exec(body)||[body])[0];
  const mainText=text(main);
  const words=(mainText.match(/[A-Za-z0-9][\w'’-]*/g)||[]).length;
  // Main copy without the H1 block, for "keyword in the first 100 words".
  const afterH1=mainText.slice(Math.max(0,h1s[0]?mainText.indexOf(h1s[0]):0));
  const imgs      =[];const seen=new Set        ();
  for(const m of body.matchAll(/<img\b[^>]*>/gi)){const tag=m[0];const raw=attr(tag,'src')||attr(tag,'data-src')||'';if(!raw||raw.startsWith('data:'))continue;
   let src='';try{src=new URL(raw,finalUrl).href;}catch{continue;}if(seen.has(src))continue;seen.add(src);
   const alt=attr(tag,'alt');imgs.push({src,alt:alt==null?null:alt.slice(0,300),w:!!attr(tag,'width'),h:!!attr(tag,'height'),lazy:(attr(tag,'loading')||'')==='lazy'});}
  const links=new Set        ();const host=new URL(origin).host.replace(/^www\./,'');let external=0;
  for(const m of body.matchAll(/<a\b[^>]*>/gi)){const href=attr(m[0],'href');if(!href||/^(mailto:|tel:|javascript:|#|sms:|whatsapp:)/i.test(href))continue;
   try{let u=new URL(href,finalUrl);if(alias&&u.host.replace(/^www\./,'')===alias)u=new URL(u.pathname+u.search,origin);if(u.host.replace(/^www\./,'')!==host){if(/^https?:$/.test(u.protocol)&&!/facebook|instagram|twitter|x\.com|tiktok|linkedin|whatsapp|wa\.me/i.test(u.host))external++;continue;}if(/\.(pdf|zip|jpe?g|png|webp|gif|svg|mp4)$/i.test(u.pathname))continue;links.add(normPath(u));}catch{/* bad link */}}
  return {url,status,title,description,h1:h1s[0]||null,words,bytes,
   facts:{final:finalUrl,ms,robots,canonical,h1s:h1s.length,h1all:h1s.slice(0,3),skips:[...skips],imgs:imgs.slice(0,80),links:[...links].slice(0,400),design:designIdFrom(html),
    heads,text:mainText.slice(0,8000),first100:afterH1.split(' ').slice(0,110).join(' '),external,...schemaFacts(html),
    faq:/frequently asked|\bfaqs?\b/i.test(heads.map(h=>h.t).join(' '))||/<details\b/i.test(main),
    video:/<video\b|<iframe[^>]+(youtube|youtube-nocookie|vimeo|wistia|loom)\./i.test(html),
    og:/property=["']og:title["']/i.test(head)&&/property=["']og:image["']/i.test(head),viewport:/name=["']viewport["']/i.test(head),lang:/<html[^>]*\slang=/i.test(html.slice(0,2000))}};
 }catch(e    ){return {url,status:0,facts:{error:clean(e?.message||e,200),ms:Date.now()-t0}};}
}

// Page optimisation score (SEO optimiser → Page scores). Every page has a primary keyword and 2–3 similar secondary
// keywords (seo_page_keywords: set automatically, editable in the CRM). The score (0–100) measures how well the page
// is optimised for them, across everything the weekly check reads: title, description, H1, subheadings, URL, content
// (length, first paragraph, use of the keywords), images and alt text, internal and external links, schema, FAQs,
// video and technical basics. Each part keeps its points, maximum and a tip so the CRM can show what to improve.

                                                                                    
                                                         

const rawNorm = (s        ) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
// Page copy is normalised once and reused (scoring a page checks the same text many times; CPU time is limited).
const memo = new Map                (), tokMemo = new Map                     ();
const norm = (s        ) => {
  const v = String(s || '');
  if (v.length < 120) return rawNorm(v);
  let r = memo.get(v); if (r == null) { if (memo.size > 40) memo.clear(); r = rawNorm(v); memo.set(v, r); }
  return r;
};
const STOP = new Set(['and', 'the', 'for', 'a', 'an', 'of', 'in', 'to', 'with', 'on', 'uk', 'my', 'your']);
const stem = (w        ) => w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
const tokens = (s        ) => norm(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);

/** 1 = the phrase appears; 0.7 = all its words appear; otherwise a share of its words (max 0.5). */
function match(text        , kw        ) {
  const t = ' ' + norm(text) + ' ', k = norm(kw);
  if (!k) return 0;
  if (t.includes(' ' + k + ' ')) return 1;
  let words = tokMemo.get(text);
  if (!words) { if (tokMemo.size > 40) tokMemo.clear(); words = new Set(tokens(text)); tokMemo.set(text, words); }
  const want = tokens(kw);
  if (!want.length) return 0;
  const hit = want.filter((w) => words .has(w)).length / want.length;
  return hit === 1 ? 0.7 : hit * 0.5;
}
/** How many times the phrase (or, failing that, all its words in a 6-word window) appears. */
function count(text        , kw        ) {
  const t = ' ' + norm(text) + ' ', k = norm(kw);
  if (!k) return 0;
  let n = 0, i = t.indexOf(' ' + k + ' ');
  while (i >= 0) { n++; i = t.indexOf(' ' + k + ' ', i + k.length + 1); }
  return n;
}
const best = (text        , kws          ) => Math.max(0, ...kws.map((k) => match(text, k)));
const clamp = (n        , max        ) => Math.max(0, Math.min(max, Math.round(n * 10) / 10));

function scorePage(p     , kw          , ctx                                                = {}) {
  const f = p.facts || {};
  const parts         = [];
  const add = (key        , label        , score        , max        , tip        ) => parts.push({ key, label, score: clamp(score, max), max, tip: score >= max ? '' : tip });
  const primary = kw.primary || '', sec = (kw.secondary || []).filter(Boolean).slice(0, 3);
  const all = [primary, ...sec];
  const title = p.title || '', desc = p.description || '', h1 = (f.h1all || [])[0] || p.h1 || '';
  const heads                             = f.heads || [];
  const sub = heads.filter((h) => h.l >= 2 && h.l <= 3).map((h) => h.t);
  const body = f.text || '', first = f.first100 || body.split(' ').slice(0, 100).join(' ');
  let path = '/'; try { path = new URL(p.url).pathname; } catch { /* root */ }
  const imgs        = f.imgs || [];
  const words = p.words || 0;

  if (!(p.status >= 200 && p.status < 300)) {
    return { score: 0, parts: [{ key: 'status', label: 'Page loads', score: 0, max: 100, tip: `The page returned ${p.status || 'no response'}; fix it before anything else.` }] };
  }
  // Title (15)
  const tm = match(title, primary);
  add('title_kw', 'Primary keyword in the title', tm * 8, 8, `Put “${primary}” in the SEO title, word for word.`);
  const pos = norm(title).indexOf(norm(primary));
  add('title_front', 'Keyword near the start of the title', tm === 1 && pos >= 0 && pos <= 25 ? 2 : tm >= 0.7 ? 1 : 0, 2, 'Lead the title with the primary keyword; Google gives the first words most weight.');
  add('title_len', 'Title length (30–65 characters)', title.length >= 30 && title.length <= 65 ? 3 : title.length > 0 ? 1 : 0, 3, `The title is ${title.length} characters; aim for 50–60.`);
  add('title_brand', 'Brand in the title', ctx.brand && norm(title).includes(norm(ctx.brand)) || /\|\s*\w/.test(title) ? 2 : 0, 2, `End the title with “| ${ctx.brand || 'brand name'}”.`);
  // Meta description (8)
  add('desc_kw', 'Keyword in the meta description', Math.max(match(desc, primary), best(desc, sec) * 0.8) * 5, 5, `Use “${primary}” (or a secondary keyword) in the meta description; Google bolds it in results.`);
  add('desc_len', 'Description length (120–165 characters)', desc.length >= 120 && desc.length <= 165 ? 3 : desc.length >= 70 ? 1.5 : 0, 3, `The description is ${desc.length} characters; aim for 140–160.`);
  // H1 (10)
  const h1n = f.h1s ?? (h1 ? 1 : 0);
  add('h1_one', 'One H1 heading', h1n === 1 ? 4 : h1n > 1 ? 2 : 0, 4, h1n ? 'Keep exactly one H1; make the others H2.' : 'Add an H1 heading.');
  add('h1_kw', 'Primary keyword in the H1', match(h1, primary) * 6, 6, `Use “${primary}” in the H1.`);
  // Subheadings (7)
  add('h2_count', 'Subheadings break up the page', Math.min(2, sub.length), 2, 'Add H2 subheadings for each section of the page.');
  const secInSub = sec.length ? sec.filter((k) => sub.some((h) => match(h, k) >= 0.7)).length / sec.length : best(sub.join(' . '), [primary]);
  add('h2_kw', 'Secondary keywords in subheadings', secInSub * 5, 5, sec.length ? `Use the secondary keywords in H2/H3 headings: ${sec.filter((k) => !sub.some((h) => match(h, k) >= 0.7)).map((k) => '“' + k + '”').join(', ')}.` : 'Add secondary keywords for this page and use them in subheadings.');
  // URL (4)
  add('url_kw', 'Keyword in the URL', match(path.replace(/[-_/]/g, ' '), primary) * 4, 4, 'The page address should contain the primary keyword (changing a live URL needs a redirect).');
  // Content (16)
  add('words', 'Enough content (600+ words)', words >= 600 ? 6 : words >= 300 ? 3 + (words - 300) / 100 : words / 100, 6, `The page has ${words} words; useful, specific copy of 600+ words ranks better.`);
  add('first100', 'Keyword in the first 100 words', match(first, primary) * 4, 4, `Mention “${primary}” in the opening paragraph.`);
  const uses = count(body, primary), sample = Math.max(1, body.split(' ').length), density = uses * norm(primary).split(' ').length / sample * 100;
  add('density', 'Keyword used through the page', uses >= 2 && density <= 3 ? 3 : uses === 1 ? 1.5 : density > 3 ? 1 : 0, 3, uses ? (density > 3 ? 'The primary keyword is repeated too often; use synonyms and the secondary keywords.' : `“${primary}” appears once; use it 2–4 times naturally.`) : `“${primary}” isn't in the page copy.`);
  const secBody = sec.length ? sec.filter((k) => match(body, k) >= 0.7).length / sec.length : 0;
  add('sec_body', 'Secondary keywords in the copy', secBody * 3, 3, sec.length ? `Work these into the copy: ${sec.filter((k) => match(body, k) < 0.7).map((k) => '“' + k + '”').join(', ')}.` : 'Add 2–3 secondary keywords for this page.');
  // Images (8)
  const content = imgs.filter((i) => !/logo|icon|sprite/i.test(i.src));
  add('images', 'Images on the page', content.length >= 3 ? 2 : content.length ? 1 : 0, 2, 'Add photos of the product or work (3 or more).');
  const withAlt = content.length ? content.filter((i) => i.alt != null).length / content.length : 0;
  add('alt', 'Every image has alt text', withAlt * 3, 3, `${content.filter((i) => i.alt == null).length} image(s) have no alt text.`);
  add('alt_kw', 'Keyword in an image alt text', Math.max(...content.map((i) => best(i.alt || '', all)), 0) * 3, 3, `Describe at least one image using “${primary}” in its alt text.`);
  // Links (8)
  const internal = (f.links || []).length, external = f.external || 0;
  add('internal', 'Internal links (5+)', Math.min(3, internal * 0.6), 3, 'Link to related pages on the site (5 or more), using descriptive link text.');
  const broken = (f.links || []).filter((l        ) => ctx.brokenLinks?.has(l)).length;
  add('broken', 'No broken links', broken ? 0 : 3, 3, `${broken} link(s) on this page go to missing pages.`);
  add('external', 'Link to a trusted outside source', external >= 1 ? 2 : 0, 2, 'Link to at least one useful outside source (manufacturer, guide, reviews, Google Business Profile).');
  // Schema (8): structured data, a fitting type, breadcrumbs, a real picture, and (where the page describes the business)
  // its logo and map details. Pages audited before 4 Nov 2026 have no picture facts and keep full marks until re-checked.
  const types           = f.schema || [];
  add('schema', 'Structured data (schema)', types.length ? 2 : 0, 2, 'Add JSON-LD structured data so Google understands the page.');
  add('schema_type', 'Schema matches the page', types.some((t) => /Product|Service|LocalBusiness|AutoRepair|Organization|Article|BlogPosting|Offer|WebPage|CollectionPage|ItemList/.test(t)) ? 2 : 0, 2, 'Use a type that fits: Product (with offers), Service, LocalBusiness or Article.');
  add('breadcrumbs', 'Breadcrumbs', types.includes('BreadcrumbList') ? 1 : 0, 1, 'Add breadcrumbs (BreadcrumbList schema) to show where the page sits.');
  const knownImg = f.schemaImageReal !== undefined, schemaImgs           = f.schemaImages || [];
  add('schema_image', 'Picture in the schema', !types.length || !knownImg || f.schemaImageReal ? (types.length ? 2 : 0) : 0, 2,
    schemaImgs.length ? 'The schema\'s picture is a placeholder or avatar: use a real photo of this page\'s subject (image or primaryImageOfPage).' : 'Add a real photo to the schema (image on the business or service, or primaryImageOfPage) so Google can show it in results.');
  const needBiz = !!f.schemaBusiness, missing = [needBiz && !f.schemaLogo ? 'logo' : '', needBiz && !f.schemaMap ? 'map (geo coordinates or hasMap link)' : ''].filter(Boolean);
  add('schema_business', 'Business logo and map in the schema', !needBiz || !missing.length ? 1 : f.schemaLogo || f.schemaMap ? 0.5 : 0, 1, `Add the business ${missing.join(' and ')} to its LocalBusiness / Organization schema.`);
  // FAQs (5) and video (3)
  add('faq', 'FAQs', f.faqSchema ? 5 : f.faq ? 3 : 0, 5, f.faq ? 'Mark the FAQs up with FAQPage schema.' : `Add 3–6 FAQs answering real questions about ${primary}.`);
  add('video', 'Video', f.video ? 3 : 0, 3, 'Add a short video (fitting, design process or the finished vehicle).');
  // Technical (8)
  let canonicalOk = false; try { canonicalOk = !!f.canonical && new URL(f.canonical, p.url).pathname.replace(/\/+$/, '') === path.replace(/\/+$/, ''); } catch { /* bad canonical */ }
  add('canonical', 'Canonical points to this page', canonicalOk ? 2 : f.canonical ? 1 : 0, 2, f.canonical ? 'The canonical tag points to a different URL.' : 'Add a canonical tag.');
  add('indexable', 'Indexable', String(f.robots || '').includes('noindex') ? 0 : 2, 2, 'The page is set to noindex.');
  add('mobile', 'Mobile viewport', f.viewport ? 1 : 0, 1, 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.');
  add('social', 'Share image and title (Open Graph)', f.og ? 1 : 0, 1, 'Add og:title and og:image so shared links show a picture.');
  add('lang', 'Page language set', f.lang ? 1 : 0, 1, 'Add lang="en-GB" to the <html> tag.');
  add('img_size', 'Images have width and height', content.length && content.every((i) => i.w && i.h) ? 1 : content.length ? 0 : 1, 1, 'Give every image width and height to stop the page jumping as it loads.');

  const score = Math.round(parts.reduce((s, x) => s + x.score, 0));
  return { score: Math.max(0, Math.min(100, score)), parts };
}

// ---- Choosing keywords automatically ----------------------------------------------------------------------------------
const titleCore = (t        , brand        ) => norm(String(t || '').split(/\s[|–—-]\s/)[0].replace(new RegExp(brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ''));
const same = (a        , b        ) => norm(a).replace(/ /g, '') === norm(b).replace(/ /g, '');

/** Primary + 3 similar secondary keywords for a page: the SEO page's own keywords; else (builder pages) the H1's
 *  model + keyword phrase and the same model with other phrases; else Search Console's top searches for the page;
 *  else the title. */
function autoKeywords(p     , o                                                                                                    )                  {
  const brand = o.brand || '';
  const sp = o.seoPage;
  if (sp && Array.isArray(sp.keywords) && sp.keywords.filter(Boolean).length) {
    const k = sp.keywords.map((x        ) => String(x).trim()).filter(Boolean);
    return { primary: k[0], secondary: k.slice(1, 4) };
  }
  const f = p.facts || {};
  const h1 = String((f.h1all || [])[0] || p.h1 || '').trim();
  if (f.design && h1) {
    // Builder model pages target "<model> vehicle graphics" (vans: "<model> van graphics") and "<model> livery", with
    // one keyword phrase from the CRM list (the H1 is "<Make Model> Vehicle Graphics & Livery").
    const kind = /\bvan\b|van-graphics|pickup|ute|truck/i.test(p.url + ' ' + h1) ? 'van' : 'car';
    const mains = (o.phrases || []).filter((x     ) => x.kind === kind && x.role !== 'long_tail').map((x     ) => String(x.phrase));
    // Model name without the keyword phrase or years ("BMW X4 2014-18 Vehicle Graphics & Livery" → "BMW X4").
    const model = h1.replace(/\s+(vehicle|van|car)\s+graphics(\s*(&|and)\s*livery)?\s*$/i, '').replace(new RegExp('\\s+(' + mains.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\s*$', 'i'), '')
      .replace(/\b(19|20)\d{2}\b(\s*[-–/]?\s*(\b(19|20)?\d{2}\b|onwards|on|present|to date))?/gi, ' ').replace(/\s+/g, ' ').trim();
    const primary = norm(model + (kind === 'van' ? ' van graphics' : ' vehicle graphics'));
    const secondary           = [norm(model + ' livery')];
    let h = 0; for (const c of model) h = (h * 31 + c.charCodeAt(0)) | 0;
    for (let i = 0; i < mains.length && secondary.length < 3; i++) {
      const s = norm(model + ' ' + mains[(Math.abs(h) + i * 5) % mains.length]);
      if (!secondary.some((x) => same(x, s)) && !same(s, primary)) secondary.push(s);
    }
    return { primary, secondary };
  }
  // Only searches that are about this page (share a word with its title, H1 or address).
  let path = ''; try { path = new URL(p.url).pathname.replace(/[-_/]/g, ' '); } catch { /* root */ }
  const about = new Set(tokens([p.title, h1, path].join(' ')).filter((w) => w.length > 2));
  const gsc = (o.gsc || []).filter((g) => g.query && g.query.split(' ').length >= 2 && (!brand || !norm(g.query).includes(norm(brand))) && tokens(g.query).some((w) => about.has(w))).sort((a, b) => b.impressions - a.impressions);
  if (gsc.length && gsc[0].impressions >= 10) {
    const primary = norm(gsc[0].query);
    const pt = new Set(tokens(primary));
    const secondary           = [];
    for (const g of gsc.slice(1)) {
      const q = norm(g.query);
      if (secondary.length >= 3) break;
      if (same(q, primary) || secondary.some((x) => same(x, q))) continue;
      if (tokens(q).some((t) => pt.has(t))) secondary.push(q);
    }
    return { primary, secondary };
  }
  const core = titleCore(p.title || h1, brand) || norm(h1);
  if (!core) return null;
  const primary = core.split(' ').slice(0, 6).join(' ');
  // Secondary: H2s that share a word with the primary (the AI step fills in the rest each week).
  const pt = new Set(tokens(primary));
  const secondary = ((f.heads || [])         ).filter((x) => x.l === 2).map((x) => norm(x.t)).filter((t) => t.split(' ').length >= 2 && t.split(' ').length <= 6 && !same(t, primary) && tokens(t).some((w) => pt.has(w))).slice(0, 3);
  return { primary, secondary };
}

/** Pages that aren't meant to rank (account, basket, invoices…) get no score. */
const unscored = (path        ) => /\/(invoice|invoices|cart|basket|checkout|account|my-account|login|signup|register|thank-you|thanks|order-received|wishlist)(\/|$)/i.test(path);

window.__seo={readPage,scorePage,autoKeywords};