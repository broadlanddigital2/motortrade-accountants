// Shared by the landing pages and location pages: fade-up on scroll, and FAQs that slide open.
function mtaMotion(targets){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('mta-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:0.08});
    targets.forEach(function(el,i){
      var r=el.getBoundingClientRect();
      if(r.top<innerHeight&&r.bottom>0)return; // already on screen: leave as is
      var sib=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):0;
      el.classList.add('mta-rv');el.style.transitionDelay=Math.min(sib,4)*70+'ms';io.observe(el);
    });
    // Fallback so nothing can stay hidden: anything scrolled into view is shown.
    var sweep=function(){document.querySelectorAll('.mta-rv:not(.mta-in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight*0.97&&r.bottom>0)el.classList.add('mta-in')})};
    addEventListener('scroll',sweep,{passive:true});addEventListener('resize',sweep);setTimeout(sweep,800);
  }
  // FAQs: the answer itself slides open (height, margin and opacity), so it works even when the card is
  // already stretched to its row's height in a grid.
  document.querySelectorAll('.entry-content details').forEach(function(d){
    var s=d.querySelector('summary');if(!s||d.dataset.mtaSlide)return;d.dataset.mtaSlide='1';
    s.addEventListener('click',function(e){
      if(reduce||!d.animate)return;
      e.preventDefault();
      if(d._busy)return;
      var opening=!d.open;
      if(opening)d.open=true;
      var body=[].slice.call(d.children).filter(function(c){return c!==s&&c.offsetParent!==null||c!==s&&opening});
      if(!body.length){if(!opening)d.open=false;return}
      d._busy=true;var left=body.length;
      body.forEach(function(c){
        var cs=getComputedStyle(c),h=c.offsetHeight,mt=cs.marginTop,mb=cs.marginBottom,pt=cs.paddingTop,pb=cs.paddingBottom;
        var shut={height:'0px',marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0};
        var full={height:h+'px',marginTop:mt,marginBottom:mb,paddingTop:pt,paddingBottom:pb,opacity:1};
        c.style.overflow='hidden';
        var a=c.animate(opening?[shut,full]:[full,shut],{duration:opening?420:320,easing:'cubic-bezier(.2,.7,.2,1)'});
        var done=false,end=function(){if(done)return;done=true;c.style.overflow='';if(--left===0){d._busy=false;if(!opening)d.open=false}};
        a.onfinish=a.oncancel=end;setTimeout(end,(opening?420:320)+120);
      });
    });
  });
}
(function(){
  var rows=document.querySelectorAll('.entry-content .mta-local-cards,.entry-content .mta-service-card-row');
  rows.forEach(function(row){
    if(row.classList.contains('mta-swipe'))return;
    row.classList.add('mta-swipe');
    var n=row.children.length,dots=document.createElement('div');dots.className='mta-swipe-dots';
    for(var i=0;i<n;i++){(function(i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Card '+(i+1)+' of '+n);b.addEventListener('click',function(){row.scrollTo({left:row.children[i].offsetLeft-row.children[0].offsetLeft,behavior:'smooth'})});dots.appendChild(b)})(i)}
    row.parentNode.insertBefore(dots,row.nextSibling);
    var btns=dots.querySelectorAll('button');
    function mark(){var c=row.children[0];if(!c)return;var step=c.getBoundingClientRect().width+(parseFloat(getComputedStyle(row).columnGap)||0);var a=Math.min(n-1,Math.round(row.scrollLeft/step));btns.forEach(function(b,j){if(j===a)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
    row.addEventListener('scroll',mark,{passive:true});mark();
  });
  // Fade-up targets: the parts of every section below the hero.
  var t=[];
  document.querySelectorAll('.entry-content .alignfull:not(.mta-location-hero)').forEach(function(sec){
    if(sec.querySelector(':scope > .alignfull'))return;
    [].forEach.call(sec.children,function(c){if(c.tagName!=='STYLE'&&c.tagName!=='SCRIPT'&&c.offsetHeight)t.push(c)});
  });
  mtaMotion(t);
})();
