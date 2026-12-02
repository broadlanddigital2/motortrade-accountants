(function(){
  var CRM='https://dipjypzrfigkzuarlsov.supabase.co/functions/v1/inbound-webform-email',KEY='93e23a44-68a7-43f4-888c-7063e931fb9c';
  var embed=document.querySelector('.entry-content .mta-jotform-embed');
  if(!embed||document.querySelector('.mta-lead'))return;
  var m=document.title.match(/Accountants\s+(.+?)\s*\|/),city=m?m[1]:'';
  var types=['Used car sales','Workshop','Bodyshop','MOT centre','Mix','Other'],turn=['Under £250k','£250k–1m','£1m–5m','£5m–10m','£10m+'];
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var chips=function(name,list,cls){return '<div class="lf-chips '+(cls||'')+'">'+list.map(function(v){return '<label class="lf-chip"><input type="radio" name="'+name+'" value="'+esc(v)+'"><span>'+esc(v)+'</span></label>'}).join('')+'</div>'};
  var err=function(id,t){return '<p class="lf-err" id="'+id+'-e">'+t+'</p>'};
  var f=document.createElement('form');f.className='mta-lead';f.noValidate=true;f.setAttribute('aria-label','Request a discovery call');
  f.innerHTML='<div class="lf-summary" role="alert" tabindex="-1"></div>'
   +'<div class="lf-row"><div class="lf-field" data-f="first"><label class="lf-l" for="lf-first">First name<span class="lf-req">*</span></label><input id="lf-first" name="first" type="text" autocomplete="given-name" aria-describedby="lf-first-e">'+err('lf-first','Enter your first name')+'</div>'
   +'<div class="lf-field" data-f="last"><label class="lf-l" for="lf-last">Last name<span class="lf-req">*</span></label><input id="lf-last" name="last" type="text" autocomplete="family-name" aria-describedby="lf-last-e">'+err('lf-last','Enter your last name')+'</div></div>'
   +'<div class="lf-field" data-f="phone"><label class="lf-l" for="lf-phone">Phone number<span class="lf-req">*</span></label><input id="lf-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 07700 900123" aria-describedby="lf-phone-e">'+err('lf-phone','Enter a phone number with 10 to 15 digits')+'</div>'
   +'<div class="lf-field" data-f="email"><label class="lf-l" for="lf-email">Email address<span class="lf-req">*</span></label><input id="lf-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@business.co.uk" aria-describedby="lf-email-e">'+err('lf-email','Enter an email address, like name@business.co.uk')+'</div>'
   +'<div class="lf-field" data-f="business"><label class="lf-l" for="lf-business">Business name<span class="lf-req">*</span></label><input id="lf-business" name="business" type="text" autocomplete="organization" aria-describedby="lf-business-e">'+err('lf-business','Enter your business name')+'</div>'
   +'<fieldset class="lf-field" data-f="type" aria-describedby="lf-type-e"><legend class="lf-l">Business type<span class="lf-req">*</span></legend>'+chips('type',types,'lf-3')+err('lf-type','Choose your business type')+'</fieldset>'
   +'<fieldset class="lf-field" data-f="turnover" aria-describedby="lf-turnover-e"><legend class="lf-l">Turnover<span class="lf-req">*</span></legend>'+chips('turnover',turn,'lf-3 lf-t3')+err('lf-turnover','Choose your turnover')+'</fieldset>'
   +'<div class="lf-field" data-f="help"><label class="lf-l" for="lf-help">What do you need help with? <span class="lf-opt">(optional)</span></label><textarea id="lf-help" name="help" rows="3"></textarea></div>'
   +'<label class="lf-check"><input type="checkbox" name="marketing" value="yes"><span>I give permission to email me news and information about The Motor Trade Accountants services.</span></label>'
   +'<div class="lf-hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>'
   +'<button type="submit" class="lf-btn">Request a discovery call</button>'
   +'<p class="lf-note">We’ll be in touch within 1 working day. No obligation.</p>';
  embed.style.display='none';embed.setAttribute('data-mta-hidden','jotform');
  embed.parentNode.insertBefore(f,embed);

  var val=function(n){var e=f.elements[n];return e?(e.value||'').trim():''};
  var checks={
    first:function(){return val('first').length>=1},
    last:function(){return val('last').length>=1},
    phone:function(){var d=val('phone').replace(/\D/g,'');return d.length>=10&&d.length<=15},
    email:function(){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))},
    business:function(){return val('business').length>=2},
    type:function(){return !!f.querySelector('input[name=type]:checked')},
    turnover:function(){return !!f.querySelector('input[name=turnover]:checked')}
  };
  var box=function(k){return f.querySelector('[data-f="'+k+'"]')};
  var mark=function(k){var ok=checks[k](),b=box(k);b.classList.toggle('lf-bad',!ok);[].forEach.call(b.querySelectorAll('input,textarea'),function(i){if(i.type!=='radio')i.setAttribute('aria-invalid',ok?'false':'true')});return ok};
  // Check a field when the visitor leaves it; once it has shown an error, re-check as they type so the message clears.
  Object.keys(checks).forEach(function(k){var b=box(k);
    b.addEventListener('focusout',function(e){if(k==='type'||k==='turnover'){if(!b.contains(e.relatedTarget)&&b.dataset.touched)mark(k)}else if(val(k))mark(k)});
    b.addEventListener('input',function(){if(b.classList.contains('lf-bad'))mark(k)});
    b.addEventListener('change',function(){b.dataset.touched='1';if(k==='type'||k==='turnover')mark(k)});
  });
  // Thank-you state: same size as the form, centred, and the card heading becomes "Discovery Call Submission".
  function showDone(first){
    var h=f.offsetHeight,card=f.parentNode,h2=card.querySelector('h2');
    if(h2)h2.textContent='Discovery Call Submission';
    [].forEach.call(card.children,function(c){if(c!==f&&c!==h2&&c.tagName==='P'&&!c.querySelector('a'))c.style.display='none'});
    var done=document.createElement('div');done.className='mta-lead-done';done.setAttribute('role','status');done.tabIndex=-1;done.style.minHeight=h+'px';
    done.innerHTML='<div class="lf-tick" aria-hidden="true"></div><p class="lf-msg"><strong>Thanks, '+esc(first)+'</strong> for your enquiry, we will be in touch within 1 working day to arrange your discovery call.</p><p class="lf-sooner">Need us sooner? Call <a href="tel:01603904131">01603 904131</a></p>';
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
      var first=box(bad[0]).querySelector('input,textarea');first.focus({preventScroll:true});box(bad[0]).scrollIntoView({behavior:'smooth',block:'center'});return;
    }
    sum.classList.remove('on');
    if(val('website'))return; // bot
    var page=new URL(location.href);
    var lines=['Name: '+val('first')+' '+val('last'),'Phone: '+val('phone'),'Email: '+val('email'),'Business name: '+val('business'),'Business type: '+f.querySelector('input[name=type]:checked').value,'Turnover: '+f.querySelector('input[name=turnover]:checked').value];
    if(val('help'))lines.push('What they need help with: '+val('help'));
    lines.push('Marketing permission: '+(f.elements.marketing.checked?'Yes':'No'));
    lines.push('Form: Request a discovery call ('+page.pathname+')');
    track.forEach(function(k){if(q.get(k))lines.push(k+': '+q.get(k))});
    var btn=f.querySelector('.lf-btn');btn.disabled=true;btn.innerHTML='<span class="lf-spin" aria-hidden="true"></span>Sending…';
    fetch(CRM,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form_key:KEY,subject:'Discovery call request'+(city?': '+city:''),details:lines.join('\n'),email:val('email').toLowerCase(),name:val('first')+' '+val('last'),page_url:page.toString()})})
    .then(function(r){if(!r.ok)throw new Error(r.status);
      window.mtaTrack&&mtaTrack('generate_lead',{form_name:'location_discovery_call',lead_source:'location_page',location:city});
      showDone(val('first'));
    }).catch(function(){btn.disabled=false;btn.textContent='Request a discovery call';sum.textContent='We couldn’t send your request just now. Please try again, or call 01603 904131.';sum.classList.add('on');sum.focus()});
  });
})();
