/* Contact form endpoint: Google Apps Script web app that emails messages to Gmail. */
var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzDicxceaU5CHCwOzqOnr84KBgSkJgUX8hnP5wcDzdXcIvVPr2l8exFbx9QBw7ukHZ0/exec';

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
    var ink=css('--ink'),acc=css('--accent'),mut=css('--muted'),sur=css('--surface'),nt=css('--nt')||'#f28a00';
    function sph(x,y,r,a){ /* orange sphere = neurotransmitter */
      var g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);
      g.addColorStop(0,'#ffe2b3');g.addColorStop(.55,nt);g.addColorStop(1,nt);
      ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    }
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
      ctx.globalAlpha=1;
      if(!v.fusing){sph(v.x-3.6,v.y-2.2,2.7,v.a);sph(v.x+3.6,v.y-2.2,2.7,v.a);sph(v.x,v.y+3.6,2.7,v.a)}
    });
    rings.forEach(function(r){ctx.globalAlpha=(1-r.t)*.8;ctx.strokeStyle=acc;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(r.x,memY+3,6+r.t*38,Math.PI,0);ctx.stroke();ctx.globalAlpha=1});
    dots.forEach(function(p){sph(p.x,p.y,3,Math.max(p.a,0))});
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
    if(FORM_ENDPOINT.indexOf('PASTE_WEB_APP')>-1){say('The form is not connected yet. Please use the email address above.','err');return}
    var body={name:f.elements['name'].value.trim(),email:f.elements['email'].value.trim(),message:f.elements['message'].value.trim()};
    if(!body.name||!body.email||!body.message){say('Please fill in all three fields.','err');return}
    var btn=f.querySelector('button');btn.disabled=true;say('Sending...');
    fetch(FORM_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})
      .then(function(){f.reset();say('Thank you. Your message was sent.','ok')})
      .catch(function(){say('The message did not go through. Please email me directly.','err')})
      .then(function(){btn.disabled=false});
  });
})();

/* ---------- Palette preview (mock-up only) ---------- */
(function(){
  var box=document.getElementById('pal');
  if(!box)return;
  var btns=[].slice.call(box.querySelectorAll('button'));
  function set(p){
    if(p==='moss')document.documentElement.removeAttribute('data-palette');else document.documentElement.setAttribute('data-palette',p);
    btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-p')===p))});
  }
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.getAttribute('data-p'))})});
  var q=/[?&]palette=(\w+)/.exec(location.search);if(q)set(q[1]);
})();

/* ---------- Synaptotagmin 1 and 7: common-theme animation ---------- */
(function(){
  var cv=document.getElementById('sytanim');if(!cv)return;
  var ctx=cv.getContext('2d'),btn=document.getElementById('syt-go'),msg=document.getElementById('syt-msg'),cnt=document.getElementById('syt-cnt');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr=Math.min(window.devicePixelRatio||1,2),W=0,H=0,memY=62,R=15,dockY=0,sp=60,cx=0;
  var vs=[],ca=[],nts=[],rings=[],sched=[],clock=0,released=0,glow=0,step=0,busy=false,vis=true,raf=0,last=0,dirty=true,resid=false;
  var MSG=[
    'At rest, synaptotagmin 1 links neighboring vesicles into a condensate, and synaptotagmin 7 clusters sit in the plasma membrane at the active zone.',
    'Action potential 1: calcium enters, and synaptotagmin 1 triggers fast release of one docked vesicle.',
    'Calcium lingers. Synaptotagmin 7, a slow, high-affinity sensor, binds it and recruits vesicles to dock.',
    'Action potential 2: more docked vesicles release, so the second response is larger. This is paired-pulse facilitation.',
    'Press Reset to replay.'
  ];
  var LABEL=['Fire action potential 1','Fire action potential 2','Reset'];
  function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function slotX(i){return cx+(i-2)*sp}
  function layout(){
    var b=cv.getBoundingClientRect();W=b.width;H=b.height;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    cx=W/2;sp=Math.min(58,(W-50)/5.2);R=Math.min(15,sp*.34);dockY=memY+4+22+R+12;
    reset();
  }
  function reset(){
    sched=[];ca=[];nts=[];rings=[];released=0;glow=0;step=0;busy=false;resid=false;clock=0;
    vs=[];
    [1,2,3].forEach(function(i){vs.push(mk(slotX(i),dockY,'dock',i))});
    var rx=[-1.5,-.5,.5,1.5,2.5],k;
    for(k=0;k<5;k++){vs.push(mk(cx+rx[k]*sp,dockY+2*R+14+(k%2)*(R+4),'reserve',-1))}
    ui();dirty=true;kick();
  }
  function mk(x,y,st,slot){return {x:x,y:y,tx:x,ty:y,r:R,st:st,slot:slot,a:1,ft:0,ph:rnd(0,6.28),nt:[[-.45,-.1],[.2,.35],[.3,-.35]]}}
  function ui(){
    btn.textContent=LABEL[Math.min(step,2)];btn.disabled=busy;
    cnt.textContent='Vesicles released: '+released;
  }
  function say(i){msg.textContent=MSG[i]}
  function at(ms,fn){sched.push({t:clock+ms,fn:fn});sched.sort(function(a,b){return a.t-b.t})}
  function spawnCa(){
    ca=ca.filter(function(c){return c.res});
    if(reduce)return;
    [-1.5,0,1.5].forEach(function(f){for(var k=0;k<5;k++)ca.push({x:cx+f*sp+rnd(-8,8),y:memY-18-rnd(0,14),vx:rnd(-.02,.02),vy:rnd(.05,.1),l:0,L:rnd(650,950),res:false})})
  }
  function fuse(slot,delay){
    at(delay,function(){
      var v=vs.filter(function(q){return q.st==='dock'&&q.slot===slot})[0];if(!v)return;
      v.st='fusing';v.ft=0;v.y0=v.y;released++;ui();
      if(reduce){finishFuse(v)}
    });
  }
  function finishFuse(v){
    v.st='gone';
    if(!reduce){for(var k=0;k<8;k++)nts.push({x:v.x+rnd(-7,7),y:memY-4,vx:rnd(-.04,.04),vy:-rnd(.04,.12),l:0,L:rnd(900,1300)});rings.push({x:v.x,t:0})}
  }
  function recruit(slots){
    slots.forEach(function(sl){
      var best=null,bd=1e9;
      vs.forEach(function(q){if(q.st==='reserve'){var d=Math.abs(q.x-slotX(sl));if(d<bd){bd=d;best=q}}});
      if(best){best.st='dock';best.slot=sl;best.tx=slotX(sl);best.ty=dockY}
    });
  }
  function residual(){
    resid=true;
    if(reduce)return;
    for(var k=0;k<7;k++)ca.push({x:cx+rnd(-2.6,2.6)*sp,y:memY+rnd(12,30),vx:0,vy:0,l:0,L:1e9,res:true,ph:rnd(0,6.28)});
  }
  function act(){
    if(busy)return;
    if(step===0){
      busy=true;ui();say(1);spawnCa();glow=0;
      fuse(2,380);
      at(1500,function(){say(2);residual();glow=1});
      at(2300,function(){recruit([2,0])});
      at(3300,function(){step=1;busy=false;ui()});
    }else if(step===1){
      busy=true;ui();say(3);ca=[];spawnCa();
      fuse(2,380);fuse(0,520);fuse(3,660);
      at(1700,function(){glow=0;resid=false;ca=[];say(4)});
      at(2000,function(){step=2;busy=false;ui()});
    }else{
      reset();say(0);return;
    }
    if(reduce){while(sched.length){var e=sched.shift();clock=e.t;e.fn()}busy=false;advance(0);ui();dirty=true;kick();return}
    kick();
  }
  function advance(dt){
    clock+=dt;
    while(sched.length&&sched[0].t<=clock){sched.shift().fn()}
    var k=reduce?1e6:1,e=1-Math.exp(-dt*k/150);
    vs.forEach(function(v){
      if(v.st==='fusing'){v.ft+=dt;var p=Math.min(1,v.ft/520);v.y=v.y0+(memY+3+v.r*.3-v.y0)*p*p;v.a=1-.5*p;v.r=R*(1-.55*p);if(p>=1)finishFuse(v)}
      else if(v.st!=='gone'){v.x+=(v.tx-v.x)*e;v.y+=(v.ty-v.y)*e}
    });
    ca.forEach(function(c){if(c.res){c.ph+=dt*.003}else{c.l+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt}});
    ca=ca.filter(function(c){return c.res||c.l<c.L});
    nts.forEach(function(n){n.l+=dt;n.x+=n.vx*dt;n.y+=n.vy*dt});nts=nts.filter(function(n){return n.l<n.L});
    rings.forEach(function(r){r.t+=dt/600});rings=rings.filter(function(r){return r.t<1});
  }
  function busyAnim(){return sched.length>0||nts.length>0||rings.length>0||ca.some(function(c){return !c.res})||vs.some(function(v){return v.st==='fusing'||(Math.abs(v.tx-v.x)+Math.abs(v.ty-v.y)>.4&&v.st!=='gone')})}
  function stick(x,y,col,halo){
    ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+16);ctx.stroke();
    ctx.lineWidth=1.8;ctx.fillStyle=cs.surface;
    [-3.4,3.4].forEach(function(o){ctx.beginPath();ctx.arc(x+o,y+19,3,0,6.283);ctx.fill();ctx.stroke()});
    if(halo>0){ctx.globalAlpha=halo*.45;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y+19,9,0,6.283);ctx.fill();ctx.globalAlpha=1}
  }
  var cs={};
  function draw(){
    cs={ink:css('--ink'),surface:css('--surface')||'#fff',band:css('--band'),acc:css('--accent'),a2:css('--a2'),a3:css('--a3'),nt:css('--nt')||'#e07b00',muted:css('--muted')};
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=cs.band;ctx.fillRect(0,0,W,memY-4);
    ctx.fillStyle=cs.muted;ctx.font='11.5px '+css('--sans');ctx.textBaseline='alphabetic';
    ctx.fillText('synaptic cleft',12,memY-12);
    // plasma membrane
    ctx.fillStyle=cs.ink;ctx.globalAlpha=.16;ctx.fillRect(0,memY-4,W,8);ctx.globalAlpha=1;
    ctx.strokeStyle=cs.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,memY-4);ctx.lineTo(W,memY-4);ctx.moveTo(0,memY+4);ctx.lineTo(W,memY+4);ctx.stroke();
    // ca channels
    ctx.fillStyle=cs.a3;[-1.5,0,1.5].forEach(function(f){ctx.fillRect(cx+f*sp-6,memY-6,12,12)});
    // active zone bracket
    var ax1=cx-2.9*sp,ax2=cx+2.9*sp;ctx.strokeStyle=cs.muted;ctx.lineWidth=1.3;ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.moveTo(ax1,memY-14);ctx.lineTo(ax2,memY-14);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=cs.muted;ctx.textAlign='center';ctx.fillText('active zone',cx,memY-20);ctx.textAlign='left';
    // syt7 sticks
    for(var j=0;j<12;j++){var x=cx+(j-5.5)*sp*.5;stick(x,memY+4,cs.a2,glow)}
    ctx.fillStyle=cs.a2;ctx.fillText('syt7',Math.max(8,ax1-30),memY+22);
    // tethers
    var live=vs.filter(function(v){return v.st==='dock'||v.st==='reserve'});
    ctx.strokeStyle=cs.acc;ctx.lineWidth=1.5;ctx.globalAlpha=.7;
    for(var a=0;a<live.length;a++)for(var b=a+1;b<live.length;b++){
      var p=live[a],q=live[b],dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<2*R+34&&d>.1){var ux=dx/d,uy=dy/d;ctx.beginPath();ctx.moveTo(p.x+ux*(R+6),p.y+uy*(R+6));ctx.lineTo(q.x-ux*(R+6),q.y-uy*(R+6));ctx.stroke()}
    }
    ctx.globalAlpha=1;
    // vesicles
    vs.forEach(function(v){
      if(v.st==='gone')return;
      var jx=reduce?0:Math.sin(clock/700+v.ph)*.9,jy=reduce?0:Math.cos(clock/800+v.ph)*.9,x=v.x+jx,y=v.y+jy;
      ctx.globalAlpha=v.a;
      ctx.fillStyle=cs.band;ctx.strokeStyle=cs.ink;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,v.r,0,6.283);ctx.fill();ctx.stroke();
      ctx.strokeStyle=cs.acc;ctx.lineWidth=1.5;ctx.fillStyle=cs.surface;
      for(var k=0;k<9;k++){var an=k*0.698+v.ph*.0;var ux=Math.cos(an),uy=Math.sin(an);
        if(y+uy*v.r<memY+6&&v.st!=='fusing')continue;
        ctx.beginPath();ctx.moveTo(x+ux*v.r,y+uy*v.r);ctx.lineTo(x+ux*(v.r+6),y+uy*(v.r+6));ctx.stroke();
        ctx.beginPath();ctx.arc(x+ux*(v.r+7.5),y+uy*(v.r+7.5),2.2,0,6.283);ctx.fill();ctx.stroke()}
      ctx.fillStyle=cs.nt;v.nt.forEach(function(o){ctx.beginPath();ctx.arc(x+o[0]*v.r,y+o[1]*v.r,v.r*.2,0,6.283);ctx.fill()});
      ctx.globalAlpha=1;
    });
    // rings
    rings.forEach(function(r){ctx.globalAlpha=1-r.t;ctx.strokeStyle=cs.acc;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(r.x,memY+4,6+r.t*34,0,3.1416);ctx.stroke();ctx.globalAlpha=1});
    // calcium
    ca.forEach(function(c){var al=c.res?.85:Math.min(1,Math.max(0,(1-c.l/c.L)*2.2));ctx.globalAlpha=al;ctx.fillStyle=cs.a3;var y=c.res?c.y+Math.sin(c.ph)*2:c.y,x=c.res?c.x+Math.cos(c.ph*1.3)*2:c.x;ctx.beginPath();ctx.arc(x,y,3.2,0,6.283);ctx.fill();ctx.globalAlpha=1});
    // neurotransmitter
    nts.forEach(function(n){ctx.globalAlpha=Math.max(0,1-n.l/n.L);ctx.fillStyle=cs.nt;ctx.beginPath();ctx.arc(n.x,n.y,2.8,0,6.283);ctx.fill();ctx.globalAlpha=1});
    // labels
    ctx.fillStyle=cs.acc;ctx.fillText('syt1',Math.max(8,ax1-30),dockY+4);
    dirty=false;
  }
  function frame(ts){
    raf=0;if(!vis)return;
    var dt=last?Math.min(50,ts-last):16;last=ts;
    advance(dt);draw();
    if(!reduce||busyAnim()){raf=requestAnimationFrame(frame)}else{last=0}
  }
  function kick(){if(!raf&&vis){last=0;raf=requestAnimationFrame(frame)}}
  btn.addEventListener('click',act);
  window.addEventListener('resize',function(){layout()});
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){dirty=true;kick()}},{threshold:0}).observe(cv)}
  layout();
})();
