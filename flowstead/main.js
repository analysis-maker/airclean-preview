(function(){
  // mobile nav
  var t=document.querySelector('.top__menu'),n=document.getElementById('top-nav');
  if(t&&n){
    t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false')});
    n.addEventListener('click',function(e){if(e.target.tagName==='A'){n.classList.remove('open');t.setAttribute('aria-expanded','false')}});
  }
  var $=function(id){return document.getElementById(id)};
  var money=function(x){return '£'+Math.round(x).toLocaleString('en-GB')};

  // quick calculator (home page)
  var h=$('c-hours'),r=$('c-rate'),s=$('c-share');
  if(h&&r&&s){
    var calc=function(){
      var hours=+h.value,rate=+r.value,share=+s.value/100,saved=hours*share,year=saved*rate*52,month=saved*rate*52/12;
      $('o-hours').textContent=hours;$('o-rate').textContent='£'+rate;$('o-share').textContent=Math.round(share*100)+'%';
      $('r-week').textContent=saved.toFixed(1)+' hrs';$('r-year').textContent=money(year);
      $('r-pay').textContent=(month/149).toFixed(1)+'×';
    };
    [h,r,s].forEach(function(i){i.addEventListener('input',calc)});calc();
  }

  // detailed calculator (time-leak-calculator.html)
  var form=$('tl-form');
  if(form){
    var ids=['tl-bookings','tl-threads','tl-mins','tl-calls','tl-callmins','tl-rate','tl-share'];
    var num=function(id){var v=parseFloat($(id).value);return isFinite(v)&&v>0?v:0};
    var run=function(){
      var message=num('tl-bookings')*num('tl-threads')*num('tl-mins')/60;
      var calls=num('tl-calls')*4.33*num('tl-callmins')/60;
      var admin=message+calls,back=admin*(num('tl-share')/100),month=back*num('tl-rate');
      $('tl-share-out').textContent=Math.round(num('tl-share'))+'%';
      $('tl-msg').textContent=message.toFixed(1)+' h';$('tl-call').textContent=calls.toFixed(1)+' h';
      $('tl-admin').textContent=admin.toFixed(1)+' h';$('tl-back').textContent=back.toFixed(1)+' h';
      $('tl-month').textContent=money(month);$('tl-year').textContent=money(month*12);
      $('tl-days').textContent=(back/7.5).toFixed(2);
    };
    ids.forEach(function(id){$(id).addEventListener('input',run)});
    form.addEventListener('submit',function(e){e.preventDefault()});run();
  }

  // Calendly: load on demand (no third-party cookies until asked)
  var lc=$('load-cal');
  if(lc)lc.addEventListener('click',function(){
    var slot=$('calendly-slot');slot.classList.add('loaded');
    slot.innerHTML='<div class="calendly-inline-widget" data-url="https://calendly.com/thegingerbtc/free-audit?hide_gdpr_banner=1&background_color=ffffff&text_color=111113&primary_color=0d9488"></div>';
    var sc=document.createElement('script');sc.src='https://assets.calendly.com/assets/external/widget.js';sc.async=true;document.body.appendChild(sc);
  });
  window.addEventListener('message',function(e){
    if(e.origin==='https://calendly.com'&&e.data&&e.data.event==='calendly.event_scheduled'&&typeof gtag==='function'){gtag('event','book_audit',{event_category:'lead'})}
  });

  // lead events
  var track=function(id,ev){var el=$(id);if(el)el.addEventListener('click',function(){if(typeof gtag==='function')gtag('event',ev,{event_category:'lead'})})};
  track('cl-download','checklist_download');
  [].forEach.call(document.querySelectorAll('a[href^="tel:"]'),function(a){a.addEventListener('click',function(){if(typeof gtag==='function')gtag('event','call_demo_line',{event_category:'lead'})})});

  // consent banner
  var c=$('fs-consent'),saved=null;
  if(c){
    try{saved=localStorage.getItem('fs_consent')}catch(e){}
    if(!saved)c.hidden=false;
    var choose=function(v){try{localStorage.setItem('fs_consent',v)}catch(e){}if(v==='granted'&&typeof gtag==='function')gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});c.hidden=true};
    $('fs-accept').addEventListener('click',function(){choose('granted')});
    $('fs-decline').addEventListener('click',function(){choose('denied')});
  }
})();
