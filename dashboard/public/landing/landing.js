(function(){
  /* theme toggle — shares localStorage key with the dashboard */
  var root=document.documentElement, btn=document.getElementById('themeBtn');
  var sun=document.getElementById('iconSun'), moon=document.getElementById('iconMoon');
  var themeMeta=document.getElementById('themeColor');
  function paint(){
    var light=root.dataset.theme!=='dark';
    sun.style.display=light?'block':'none'; moon.style.display=light?'none':'block';
    if(themeMeta)themeMeta.content=light?'#f5f5f0':'#111318';
  }
  paint();
  btn.addEventListener('click',function(){
    var next=root.dataset.theme==='dark'?'light':'dark';
    root.dataset.theme=next; try{localStorage.setItem('acg-theme',next)}catch(e){} paint();
  });

  /* mobile menu */
  var menuBtn=document.getElementById('menuBtn'), mobileMenu=document.getElementById('mobileMenu');
  var iMenu=document.getElementById('iconMenu'), iClose=document.getElementById('iconClose');
  function setMenu(open){
    if(!menuBtn||!mobileMenu)return;
    mobileMenu.classList.toggle('open',open);
    menuBtn.setAttribute('aria-expanded',open?'true':'false');
    menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu');
    if(iMenu)iMenu.style.display=open?'none':'block';
    if(iClose)iClose.style.display=open?'block':'none';
  }
  if(menuBtn&&mobileMenu){
    menuBtn.addEventListener('click',function(){setMenu(!mobileMenu.classList.contains('open'))});
    mobileMenu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
    document.addEventListener('click',function(e){if(mobileMenu.classList.contains('open')&&!e.target.closest('.nav'))setMenu(false)});
    window.addEventListener('resize',function(){if(window.innerWidth>900)setMenu(false)});
  }

  /* reveal on scroll */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

  /* failure scenarios */
  var SCEN={
    stock:{stamp:['Razorpay was never called','Stopped before any charge. Stock released. Alternative offered as a new checkout.'],steps:[
      ['done','Basket priced at checkout','5 gates pass · stock reserved for 10 minutes'],
      ['done','User approves the bill','Browser-signed intent assertion verified'],
      ['stop','Stock is now 0 at final re-check','Actual + available checked immediately before payment'],
      ['stop','Payment blocked · STOCK_UNAVAILABLE','No Razorpay order created · reservation released · audit recorded'],
      ['done','Alternative proposed and accepted','Structured proposal — never a silent substitution'],
      ['done','New checkout, new approval, one new order','Failed and replacement transactions stay distinct']
    ]},
    limit:{stamp:['Blocked before payment','The gate rejects the basket. No approval, no reservation, no charge.'],steps:[
      ['done','User asks for the basket','Agent builds item IDs and quantities only'],
      ['stop','Spend limit exceeded','Authorized total is above the delegation ceiling'],
      ['stop','Gate fails · SPEND_LIMIT_EXCEEDED','No approval requested · no reservation · no payment call'],
      ['done','Agent explains the limit and offers options','The LLM can suggest — it cannot raise a limit']
    ]},
    pending:{stamp:['Pending is a real state','Never a fake success. Never a blind retry. Only provider truth.'],steps:[
      ['done','Payment request sent to Razorpay','Saved-card mandate or Checkout modal'],
      ['done','Response delayed — parked as payment_pending','Real payment ID stored · no second charge attempted'],
      ['done','Reconciler reads Razorpay truth','Every few seconds · also triggered by verified callback'],
      ['done','Authoritative outcome applied once','Verified → one order · failed → declined, clearly explained']
    ]}
  };
  var tl=document.getElementById('scenTimeline'), stamp=document.getElementById('scenStamp');
  function render(key){
    var s=SCEN[key];
    tl.innerHTML=s.steps.map(function(x){return '<div class="tl '+x[0]+'"><i></i><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div></div>'}).join('');
    stamp.innerHTML='<span class="mono">gateway outcome</span><strong>'+s[0].stamp[0]+'</strong><p>'+s[0].stamp[1]+'</p>';
  }
  document.querySelectorAll('.tab').forEach(function(t){
    t.addEventListener('click',function(){
      document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-selected','false')});
      t.classList.add('on');t.setAttribute('aria-selected','true');render(t.dataset.scen);
    });
  });
  render('stock');

  /* rotating words — buyers only ever send IDs */
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rot=document.getElementById('rotator');
  if(rot&&!reduce){
    var words=['IDs only','no prices','no credentials','no payment keys'],wi=0;
    setInterval(function(){
      wi=(wi+1)%words.length;
      rot.style.transition='opacity .18s ease';rot.style.opacity='0';
      setTimeout(function(){rot.textContent=words[wi];rot.style.opacity='1'},180);
    },2300);
  }

  /* count-up stats */
  if(!reduce){
    var statIO=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        e.target.querySelectorAll('[data-count]').forEach(function(el){
          var target=parseInt(el.dataset.count,10),t0=null;
          function tick(ts){
            if(!t0)t0=ts;
            var p=Math.min((ts-t0)/900,1),eased=1-Math.pow(1-p,3);
            el.textContent=Math.round(target*eased);
            if(p<1)requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
        statIO.unobserve(e.target);
      });
    },{threshold:.35});
    var statsEl=document.querySelector('.stats'); if(statsEl)statIO.observe(statsEl);
  }
})();
