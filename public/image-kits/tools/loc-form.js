(function(){
  // New discovery call / margin check form. Location pages: replaces the Jotform embed (remove this block to bring
  // it back). Landing pages: replaces the page's built-in form card (main form only; the quick forms stay).
  var CRM='https://dipjypzrfigkzuarlsov.supabase.co/functions/v1/inbound-webform-email';
  var KEYS={site:'93e23a44-68a7-43f4-888c-7063e931fb9c',lp:'d4b7e1a9-2c3f-4e58-9a61-0b7c5d2e8f34'};
  if(document.querySelector('.mta-lead'))return;
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var m=document.title.match(/Accountants\s+(.+?)\s*\|/);
  var cfg,card,anchor;
  var embed=document.querySelector('.entry-content .mta-jotform-embed');
  var old=document.querySelector('.mta-lp form[data-lead-form]:not(.quick)');
  var optsOf=function(sel){return sel?[].slice.call(sel.options).filter(function(o){return o.value}).map(function(o){return o.textContent.trim()}):[]};
  if(embed){
    card=embed.parentNode;anchor=embed;if(!card.id)card.id='discovery';card.style.scrollMarginTop='100px';
    cfg={kind:'location',key:KEYS.site,city:m&&!/UK/.test(m[1])?m[1]:'',form_name:'location_discovery_call',lead_source:'location_page',
      button:'Request a discovery call',doneTitle:'Discovery Call Submission',doneWhat:'your discovery call',formLabel:'Request a discovery call'};
    cfg.subject='Discovery call request'+(cfg.city?': '+cfg.city:'');
    embed.style.display='none';embed.setAttribute('data-mta-hidden','jotform');
  }else if(old){
    var margin=old.elements.page&&old.elements.page.value==='margin-scheme';
    card=document.createElement('div');card.className=old.className+' mta-lead-card';
    [].slice.call(old.children,0,3).forEach(function(c){if(/^(P|H2|H3)$/.test(c.tagName))card.appendChild(c.cloneNode(true))});
    old.parentNode.insertBefore(card,old.nextSibling);old.style.display='none';old.setAttribute('aria-hidden','true');
    if(old.id){card.id=old.id;old.removeAttribute('id')}card.style.scrollMarginTop='100px';
    anchor=null;
    var city=old.elements.city?old.elements.city.value:'';
    cfg={kind:margin?'margin':'lp',key:KEYS.lp,kw:old.elements.kw?old.elements.kw.value:'',city:city,
      form_name:margin?'lp_margin_check':'lp_discovery_call',lead_source:'landing_page',
      subject:'PPC landing page: '+(margin?'VAT margin scheme':(city&&city!=='UK'?city:'UK')),
      button:margin?'Book my free check':'Request a discovery call',
      doneTitle:margin?'Margin Scheme Check Submission':'Discovery Call Submission',
      doneWhat:margin?'your free margin scheme check':'your discovery call',
      formLabel:margin?'Book a free margin scheme check':'Request a discovery call',
      cars:optsOf(old.elements.cars_sold),vat:optsOf(old.elements.vat_registered)};
  }else return;

  var types=['Used car sales','Workshop','Bodyshop','MOT centre','Mix','Other'],turn=['Under £250k','£250k–1m','£1m–5m','£5m–10m','£10m+'];
  var chips=function(name,list,cls){return '<div class="lf-chips '+(cls||'')+'">'+list.map(function(v){return '<label class="lf-chip"><input type="radio" name="'+name+'" value="'+esc(v)+'"><span>'+esc(v)+'</span></label>'}).join('')+'</div>'};
  var err=function(id,t){return '<p class="lf-err" id="'+id+'-e">'+t+'</p>'};
  var text=function(k,label,type,auto,extra,msg){return '<div class="lf-field" data-f="'+k+'"><label class="lf-l" for="lf-'+k+'">'+label+'<span class="lf-req">*</span></label><input id="lf-'+k+'" name="'+k+'" type="'+type+'" autocomplete="'+auto+'" '+(extra||'')+' aria-describedby="lf-'+k+'-e">'+err('lf-'+k,msg)+'</div>'};
  var group=function(k,label,html,msg){return '<fieldset class="lf-field" data-f="'+k+'" aria-describedby="lf-'+k+'-e"><legend class="lf-l">'+label+'<span class="lf-req">*</span></legend>'+html+err('lf-'+k,msg)+'</fieldset>'};
  var f=document.createElement('form');f.className='mta-lead';f.noValidate=true;f.setAttribute('aria-label',cfg.formLabel);
  var choices=cfg.kind==='margin'
    ?group('cars','Cars sold per month',chips('cars',cfg.cars.length?cfg.cars:['1–10','11–25','26–50','50+'],(cfg.cars.length===3||cfg.cars.length>4)?'lf-3':''),'Choose how many cars you sell a month')
     +group('vat','VAT registered?',chips('vat',cfg.vat.length?cfg.vat:['Yes','No','Not sure'],'lf-3 lf-s'),'Tell us if you’re VAT registered')
    :group('type','Business type',chips('type',types,'lf-3'),'Choose your business type')
     +group('turnover','Turnover',chips('turnover',turn,'lf-3 lf-t3'),'Choose your turnover');
  f.innerHTML='<div class="lf-summary" role="alert" tabindex="-1"></div>'
   +'<div class="lf-row">'+text('first','First name','text','given-name','','Enter your first name')+text('last','Last name','text','family-name','','Enter your last name')+'</div>'
   +text('phone','Phone number','tel','tel','inputmode="tel" placeholder="e.g. 07700 900123"','Enter a phone number with 10 to 15 digits')
   +text('email','Email address','email','email','inputmode="email" placeholder="you@business.co.uk"','Enter an email address, like name@business.co.uk')
   +text('business','Business name','text','organization','','Enter your business name')
   +choices
   +'<div class="lf-field" data-f="help"><label class="lf-l" for="lf-help">What do you need help with? <span class="lf-opt">(optional)</span></label><textarea id="lf-help" name="help" rows="3"></textarea></div>'
   +'<label class="lf-check"><input type="checkbox" name="marketing" value="yes"><span>I give permission to email me news and information about The Motor Trade Accountants services.</span></label>'
   +'<div class="lf-hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>'
   +'<button type="submit" class="lf-btn">'+cfg.button+'</button>'
   +'<p class="lf-note">We’ll be in touch within 1 working day. No obligation.</p>';
  if(anchor)card.insertBefore(f,anchor);else card.appendChild(f);

  var val=function(n){var e=f.elements[n];return e?(e.value||'').trim():''};
  var picked=function(n){var e=f.querySelector('input[name="'+n+'"]:checked');return e?e.value:''};
  var checks={
    first:function(){return val('first').length>=1},
    last:function(){return val('last').length>=1},
    phone:function(){var d=val('phone').replace(/\D/g,'');return d.length>=10&&d.length<=15},
    email:function(){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))},
    business:function(){return val('business').length>=2}
  };
  (cfg.kind==='margin'?['cars','vat']:['type','turnover']).forEach(function(k){checks[k]=function(){return !!picked(k)}});
  var isGroup=function(k){return /^(type|turnover|cars|vat)$/.test(k)};
  var box=function(k){return f.querySelector('[data-f="'+k+'"]')};
  var mark=function(k){var ok=checks[k](),b=box(k);b.classList.toggle('lf-bad',!ok);[].forEach.call(b.querySelectorAll('input,textarea'),function(i){if(i.type!=='radio')i.setAttribute('aria-invalid',ok?'false':'true')});return ok};
  Object.keys(checks).forEach(function(k){var b=box(k);
    b.addEventListener('focusout',function(e){if(isGroup(k)){if(!b.contains(e.relatedTarget)&&b.dataset.touched)mark(k)}else if(val(k))mark(k)});
    b.addEventListener('input',function(){if(b.classList.contains('lf-bad'))mark(k)});
    b.addEventListener('change',function(){b.dataset.touched='1';if(isGroup(k))mark(k)});
  });
  function showDone(first){
    var h=f.offsetHeight,h2=card.querySelector('h2');
    if(h2)h2.textContent=cfg.doneTitle;
    [].forEach.call(card.children,function(c){if(c!==f&&c!==h2&&c.tagName==='P'&&!c.querySelector('a')&&!/eyebrow/.test(c.className)&&c.previousElementSibling&&c.previousElementSibling===h2)c.style.display='none'});
    var done=document.createElement('div');done.className='mta-lead-done';done.setAttribute('role','status');done.tabIndex=-1;done.style.minHeight=h+'px';
    done.innerHTML='<div class="lf-tick" aria-hidden="true"></div><p class="lf-msg"><strong>Thanks, '+esc(first)+'</strong> for your enquiry, we will be in touch within 1 working day to arrange '+cfg.doneWhat+'.</p><p class="lf-sooner">Need us sooner? Call <a href="tel:01603904131">01603 904131</a></p>';
    f.replaceWith(done);done.focus({preventScroll:true});(h2||done).scrollIntoView({behavior:'smooth',block:'start'});
  }
  if(location.hash==='#lf-done-preview')setTimeout(function(){showDone('Chris')},300);
  var q=new URLSearchParams(location.search),track=['gclid','gbraid','wbraid','utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var bad=Object.keys(checks).filter(function(k){return !mark(k)});
    var sum=f.querySelector('.lf-summary');
    if(bad.length){
      sum.textContent=bad.length===1?'Please fix the highlighted field.':'Please fix the '+bad.length+' highlighted fields.';sum.classList.add('on');
      box(bad[0]).querySelector('input,textarea').focus({preventScroll:true});box(bad[0]).scrollIntoView({behavior:'smooth',block:'center'});return;
    }
    sum.classList.remove('on');
    if(val('website'))return;
    var page=new URL(location.href);
    track.forEach(function(k){if(q.get(k)&&!page.searchParams.has(k))page.searchParams.set(k,q.get(k))});
    var lines=['Name: '+val('first')+' '+val('last'),'Phone: '+val('phone'),'Email: '+val('email'),'Business name: '+val('business')];
    var score;
    if(cfg.kind==='margin'){
      lines.push('Cars sold per month: '+picked('cars'),'VAT registered: '+picked('vat'));
      var self=document.getElementById('self-form');
      if(self){var ans=[0,1,2,3,4].map(function(i){var r=self.querySelector('input[name="answer-'+i+'"]:checked');return r?r.value:null}).filter(Boolean);
        if(ans.length){score=ans.filter(function(a){return a!=='yes'}).length;lines.push('Self-check score: '+score,'Self-check questions answered: '+ans.length)}}
    }else lines.push('Business type: '+picked('type'),'Turnover: '+picked('turnover'));
    if(val('help'))lines.push('What they need help with: '+val('help'));
    lines.push('Marketing permission: '+(f.elements.marketing.checked?'Yes':'No'));
    if(cfg.city&&cfg.kind!=='location')lines.push('Landing page area: '+cfg.city);
    if(cfg.kw)lines.push('Landing page wording: '+cfg.kw);
    lines.push('Form: '+cfg.formLabel+' ('+page.pathname+')');
    if(cfg.kind==='location')track.forEach(function(k){if(q.get(k))lines.push(k+': '+q.get(k))});
    var btn=f.querySelector('.lf-btn');btn.disabled=true;btn.innerHTML='<span class="lf-spin" aria-hidden="true"></span>Sending…';
    fetch(CRM,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form_key:cfg.key,subject:cfg.subject,details:lines.join('\n'),email:val('email').toLowerCase(),name:val('first')+' '+val('last'),page_url:page.toString()})})
    .then(function(r){if(!r.ok)throw new Error(r.status);
      window.mtaTrack&&mtaTrack('generate_lead',{form_name:cfg.form_name,lead_source:cfg.lead_source,location:cfg.kind==='location'?cfg.city:undefined,self_check_score:score});
      showDone(val('first'));
    }).catch(function(){btn.disabled=false;btn.textContent=cfg.button;sum.textContent='We couldn’t send your request just now. Please try again, or call 01603 904131.';sum.classList.add('on');sum.focus()});
  });
})();
