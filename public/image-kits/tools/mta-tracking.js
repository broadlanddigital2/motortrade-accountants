// Site-wide form and enquiry tracking for GA4 (G-W9HQTFQTL6). Sends events only when the visitor has accepted
// analytics in the cookie banner (cookie mta_analytics_consent_v1=granted), the same rule as the consent plugin.
(function(){
  if(window.mtaTrack)return;
  var CK='mta_analytics_consent_v1';
  var host=document.getElementById('mta-analytics-choice')||document.getElementById('mta-enquiry-tracking');
  var MID=(host&&host.dataset.measurementId)||'G-W9HQTFQTL6';
  var granted=function(){return document.cookie.split('; ').indexOf(CK+'=granted')>-1};
  function g(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
  // The consent plugin loads the GA4 tag on pages where consent was already given. If it hasn't (consent given a
  // moment ago in another tab), load it here with the same settings.
  function ensure(){
    if(document.querySelector('script[src*="googletagmanager.com/gtag/js"]'))return;
    window['ga-disable-'+MID]=false;
    g('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    g('consent','update',{analytics_storage:'granted'});
    g('js',new Date());
    g('config',MID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:location.hostname,cookie_expires:7776000,page_location:location.origin+location.pathname,page_referrer:document.referrer?new URL(document.referrer).origin:''});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(MID);document.head.appendChild(s);
  }
  var once={};
  window.mtaTrack=function(name,params,onceKey){
    if(!granted())return;
    if(onceKey){if(once[onceKey])return;once[onceKey]=1}
    var p={page_path:location.pathname};for(var k in params||{})if(params[k]!==undefined&&params[k]!=='')p[k]=params[k];
    ensure();p.send_to=MID;g('event',name,p);
  };

  // Enquiry bot (CRM widget): opened, contact details captured (the lead), enquiry completed.
  window.addEventListener('rcg-enquiry-bot',function(e){
    var d=e.detail||{};
    if(d.type==='open')mtaTrack('enquiry_bot_open',{},'bot-open');
    else if(d.type==='lead')mtaTrack('generate_lead',{form_name:'enquiry_bot',lead_source:'enquiry_bot'},'bot-lead');
    else if(d.type==='enquiry')mtaTrack('enquiry_bot_complete',{form_name:'enquiry_bot',route:d.route,service:d.service},'bot-enquiry');
  });

  // Resource library downloads (email-gated forms that post to admin-post.php).
  document.addEventListener('submit',function(e){
    var f=e.target;if(!f||!f.elements)return;
    if(f.elements.download_token&&f.elements.resource&&(!f.checkValidity||f.checkValidity())){
      var card=f.closest('article,li,.wp-block-column,div');var title=card&&card.querySelector('h2,h3,h4');
      mtaTrack('generate_lead',{form_name:'resource_download',resource:(title?title.textContent.trim():String(f.elements.resource.value)).slice(0,100),marketing_opt_in:f.elements.marketing_opt_in&&f.elements.marketing_opt_in.checked?'yes':'no'});
    }
  },true);

  // Phone and email links.
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="mailto:"]');if(!a)return;
    var tel=a.getAttribute('href').indexOf('tel:')===0;
    var where=a.closest('header,footer,.mobile-bar,.lp-head,.mta-lead-done,form')||{};
    mtaTrack(tel?'click_to_call':'click_email',{link_text:a.textContent.trim().slice(0,60),link_location:(where.tagName||'').toLowerCase()||(where.className||'').toString().split(' ')[0]||'content'});
  },true);
})();
