(function(){
  // Thank-you pages (/…/thank-you/): the form box shows a confirmation instead of the Jotform, and the lead is
  // recorded in GA4 when the visitor has just come from the Jotform redirect.
  var lp=!!document.querySelector('.mta-lp');
  var margin=!!document.querySelector('.mta-lp.margin-page');
  var what=margin?'your free margin scheme check':'your discovery call';
  var html='<div class="mta-thanks" role="status" tabindex="-1"><div class="mt-tick" aria-hidden="true"></div><h3>Thank you for your enquiry</h3><p>We’ve received your details and will be in touch within 1 working day to arrange '+what+'.</p><p class="mt-sooner">Need us sooner? Call <a href="tel:01603904131">01603 904131</a></p></div>';
  var card=null;
  var slot=document.querySelector('.entry-content .mta-jotform-embed');
  if(slot){card=slot.closest('#discovery-call')||slot.parentNode;slot.innerHTML=html}
  else{
    var old=document.querySelector('.mta-lp form[data-lead-form]:not(.quick)');
    if(!old)return;
    card=document.createElement('div');card.className=old.className+' mta-jot-card';
    [].slice.call(old.children,0,3).forEach(function(c){if(/^(P|H2|H3)$/.test(c.tagName))card.appendChild(c.cloneNode(true))});
    var w=document.createElement('div');w.className='mta-jotform-embed';w.innerHTML=html;card.appendChild(w);
    old.parentNode.insertBefore(card,old.nextSibling);old.style.display='none';
    if(old.id){card.id=old.id;old.removeAttribute('id')}
  }
  var h2=card.querySelector('h2');if(h2)h2.textContent=margin?'Margin Scheme Check Submission':'Discovery Call Submission';
  [].forEach.call(card.querySelectorAll(':scope > p'),function(p){if(!/eyebrow/.test(p.className)&&!(p.previousElementSibling===null&&/^[A-Z .’']+$/.test(p.textContent.trim())))p.style.display='none'});
  if(innerWidth<782)setTimeout(function(){card.scrollIntoView({block:'start'});scrollBy(0,-80)},150);
  window.addEventListener('load',function(){
    if(!/jotform/i.test(document.referrer))return;
    try{var k='mta-thanks:'+location.pathname;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}
    var m=document.title.match(/Accountants\s+(.+?)\s*[|–-]/);
    window.mtaTrack&&mtaTrack('generate_lead',{form_name:(lp?(margin?'lp_margin_check':'lp_discovery_call'):'location_discovery_call')+'_jotform',lead_source:lp?'landing_page':'location_page',location:!lp&&m?m[1]:undefined});
  });
})();
