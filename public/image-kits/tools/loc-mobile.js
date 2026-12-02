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
})();
