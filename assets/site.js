/* Contact form endpoint: replace YOUR_FORM_ID with the ID from your form service (see SETUP-CHECKLIST.txt). */
var FORM_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

/* ---------- Synapse animation ---------- */
(function(){
  var cv=document.getElementById('synapse'),ctx=cv.getContext('2d');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2),memY=0,ves=[],dots=[],rings=[],last=0,auto=3200;
  function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function mk(docked,fade){
    var r=rnd(10,12);
    return {x:rnd(30,W-30),y:docked?memY-r-5:rnd(40,memY-70),r:r,vx:rnd(-.12,.12),vy:rnd(-.08,.08),docked:docked,t:0,fusing:false,a:fade?0:1};
  }
  function resize(){
    var b=cv.getBoundingClientRect();W=b.width;H=b.height;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    memY=H*.72;
    ves=[];for(var i=0;i<16;i++){ves.push(mk(i<5,false))}
    var d=ves.filter(function(v){return v.docked});d.forEach(function(v,i){v.x=W*(i+.7)/(d.length+.4)});
    draw();
  }
  function fuse(x){
    var best=null,bd=1e9;
    ves.forEach(function(v){if(v.docked&&!v.fusing){var dd=Math.abs(v.x-x);if(dd<bd){bd=dd;best=v}}});
    if(!best)return;
    best.fusing=true;best.t=0;rings.push({x:best.x,t:0});
  }
  function step(dt){
    ves.forEach(function(v,i){
      if(v.a<1)v.a=Math.min(1,v.a+dt*.0015);
      if(v.fusing){
        v.t+=dt/900;
        if(v.t>=1){
          for(var k=0;k<9;k++)dots.push({x:v.x+rnd(-8,8),y:memY+6,vx:rnd(-.25,.25),vy:rnd(.2,.6),a:1});
          var nv=mk(false,true);nv.y=rnd(40,memY-90);ves[i]=nv;
          var cand=ves.filter(function(q){return !q.docked&&!q.fusing&&q!==nv&&q.y>memY-120});
          if(cand.length){cand[0].docked=true}
        }
      }else if(v.docked){
        v.y+=((memY-v.r-5)-v.y)*.05;
      }else{
        v.x+=v.vx*dt*.06;v.y+=v.vy*dt*.06;
        if(v.x<20||v.x>W-20)v.vx*=-1;
        if(v.y<30||v.y>memY-60)v.vy*=-1;
      }
    });
    dots.forEach(function(p){p.x+=p.vx*dt*.06;p.y+=p.vy*dt*.06;p.a-=dt*.0006});
    dots=dots.filter(function(p){return p.a>0&&p.y<H});
    rings.forEach(function(r){r.t+=dt/700});
    rings=rings.filter(function(r){return r.t<1});
  }
  function draw(){
    var ink=css('--ink'),acc=css('--accent'),mut=css('--muted'),sur=css('--surface');
    ctx.clearRect(0,0,W,H);
    ctx.lineWidth=2;ctx.strokeStyle=mut;
    ctx.beginPath();ctx.moveTo(0,memY);ctx.lineTo(W,memY);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,memY+7);ctx.lineTo(W,memY+7);ctx.stroke();
    ctx.fillStyle=mut;ctx.globalAlpha=.08;ctx.fillRect(0,memY+9,W,H-memY-9);ctx.globalAlpha=1;
    ves.forEach(function(v){
      ctx.globalAlpha=v.a;ctx.lineWidth=1.6;ctx.strokeStyle=ink;ctx.fillStyle=sur;
      var rx=v.r,ry=v.r,y=v.y;
      if(v.fusing){var e=Math.min(1,v.t);y=v.y+(memY+3-v.y)*e;rx=v.r*(1+.9*e);ry=v.r*(1-.88*e)}
      ctx.beginPath();ctx.ellipse(v.x,y,rx,Math.max(ry,1),0,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(!v.fusing){ctx.fillStyle=acc;ctx.globalAlpha=v.a*.9;ctx.beginPath();ctx.arc(v.x,v.y,2.2,0,Math.PI*2);ctx.fill()}
      ctx.globalAlpha=1;
    });
    rings.forEach(function(r){ctx.globalAlpha=(1-r.t)*.8;ctx.strokeStyle=acc;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(r.x,memY+3,6+r.t*38,Math.PI,0);ctx.stroke();ctx.globalAlpha=1});
    dots.forEach(function(p){ctx.globalAlpha=Math.max(p.a,0);ctx.fillStyle=acc;ctx.beginPath();ctx.arc(p.x,p.y,2,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});
  }
  function loop(ts){
    var dt=Math.min(ts-last,50);last=ts;auto-=dt;
    if(auto<=0){fuse(rnd(40,W-40));auto=rnd(3500,6000)}
    step(dt);draw();requestAnimationFrame(loop);
  }
  cv.addEventListener('click',function(e){
    if(reduce)return;
    var b=cv.getBoundingClientRect();fuse(e.clientX-b.left);auto=rnd(4000,6000);
  });
  window.addEventListener('resize',resize);
  resize();
  if(!reduce){requestAnimationFrame(function(t){last=t;requestAnimationFrame(loop)})}
})();

/* ---------- Nav highlight ---------- */
(function(){
  var links=[].slice.call(document.querySelectorAll('.nav ul a'));
  if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-40% 0px -55% 0px'});
  links.forEach(function(a){var s=document.querySelector(a.getAttribute('href'));if(s)io.observe(s)});
})();

/* ---------- Email: built in the browser so page source holds no ready-made address ---------- */
(function(){
  var el=document.getElementById('email');
  if(!el)return;
  var addr=el.getAttribute('data-u')+'@'+el.getAttribute('data-d');
  var a=document.createElement('a');
  a.href='mailto:'+addr;a.textContent=addr;
  el.textContent='';el.appendChild(a);
})();

/* ---------- Contact form ---------- */
(function(){
  var f=document.getElementById('contact-form');
  if(!f)return;
  var s=document.getElementById('form-status');
  function say(t,c){s.textContent=t;s.className='status '+(c||'')}
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(f.elements['website'].value){return} /* honeypot: real visitors leave it empty */
    if(FORM_ENDPOINT.indexOf('YOUR_FORM_ID')>-1){say('The form is not connected yet. Please use the email address above.','err');return}
    var body={name:f.elements['name'].value.trim(),email:f.elements['email'].value.trim(),message:f.elements['message'].value.trim()};
    if(!body.name||!body.email||!body.message){say('Please fill in all three fields.','err');return}
    var btn=f.querySelector('button');btn.disabled=true;say('Sending...');
    fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)})
      .then(function(r){if(!r.ok)throw new Error('bad status');f.reset();say('Thank you. Your message was sent.','ok')})
      .catch(function(){say('The message did not go through. Please email me directly.','err')})
      .then(function(){btn.disabled=false});
  });
})();
