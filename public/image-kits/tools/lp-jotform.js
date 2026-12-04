(function(){
  // Landing pages: the Jotform discovery call form in the page's main form card (the built-in form stays hidden).
  var FORM='263212974299063';
  var old=document.querySelector('.mta-lp form[data-lead-form]:not(.quick)');
  if(!old||document.querySelector('.mta-jot-card'))return;
  var card=document.createElement('div');card.className=old.className+' mta-jot-card';
  [].slice.call(old.children,0,3).forEach(function(c){if(/^(P|H2|H3)$/.test(c.tagName))card.appendChild(c.cloneNode(true))});
  var wrap=document.createElement('div');wrap.className='mta-jotform-embed';
  var f=document.createElement('iframe');f.id='JotFormIFrame-'+FORM;f.title='Request a discovery call';
  var src=new URL('https://form.jotform.com/'+FORM);
  new URLSearchParams(location.search).forEach(function(v,k){src.searchParams.set(k,v)});
  // Jotform redirects to this page's own thank-you page: {returnUrl}thank-you/
  src.searchParams.set('returnUrl',location.origin+location.pathname);
  f.src=src.toString();
  f.style.cssText='width:100%;min-height:650px;border:0;display:block;background:#fff';
  f.setAttribute('scrolling','no');f.setAttribute('allow','geolocation; microphone; camera; fullscreen; payment');
  wrap.appendChild(f);card.appendChild(wrap);
  var note=document.createElement('p');note.className='mta-jot-note';
  note.innerHTML='Read our <a href="/privacy-policy/">Privacy Policy</a> to see how we use your enquiry details.';
  card.appendChild(note);
  old.parentNode.insertBefore(card,old.nextSibling);old.style.display='none';old.setAttribute('aria-hidden','true');
  if(old.id){card.id=old.id;old.removeAttribute('id')}card.style.scrollMarginTop='100px';
  window.addEventListener('message',function(e){
    try{if(!/(^|\.)jotform\.com$/.test(new URL(e.origin).hostname))return}catch(x){return}
    var d=e.data;if(typeof d==='string'&&d.indexOf('setHeight:')===0){var h=parseInt(d.split(':')[1],10);if(h>250&&h<5000)f.style.height=h+'px'}
  });
})();
