/* Warzone Command – Festtagsgruss im Startmenü.
   Erscheint von selbst je nach Datum auf dem Gerät und verschwindet wieder:
   20. bis 30. Dezember Weihnachten, 31. Dezember bis 6. Januar Neujahr.
   Zum Ansehen ausserhalb der Zeit: ?fest=weihnachten, ?fest=neujahr oder ?fest=aus */
(function(){
'use strict';
var ov=document.getElementById('startOv'),card=ov&&ov.querySelector('.card');if(!card)return;
var now=new Date(),mo=now.getMonth()+1,d=now.getDate(),fest=null,q=null;
if(mo===12&&d>=20&&d<=30)fest='weihnachten';else if(mo===12&&d===31||mo===1&&d<=6)fest='neujahr';
try{q=new URLSearchParams(location.search).get('fest')}catch(e){}
if(q==='weihnachten'||q==='neujahr')fest=q;else if(q==='aus')fest=null;
if(!fest)return;
var TXT={
  weihnachten:{t:'Frohe Weihnachten, <em>Orhan!</em>',p:'Danke, dass du als Testspieler immer an vorderster Front stehst. Heute gilt Waffenruhe: Die Panzer tragen Mütze, der Nachschub besteht aus Guetzli.',s:'Schöne Festtage auch an alle anderen Kommandanten!'},
  neujahr:{t:'Gutes neues Jahr, <em>Orhan!</em>',p:'Danke für jede Testrunde. Auf volle Erzlager, kurze Bauzeiten und viele Siege im neuen Jahr.',s:'Alles Gute auch an alle anderen Kommandanten!'}
}[fest];

var css=document.createElement('style');
css.textContent=
'#fest{position:relative;overflow:hidden;border:1px solid #47617f;border-radius:12px;background:linear-gradient(180deg,#0b1830,#1d3a5c 78%,#35587c);min-height:186px;display:flex;align-items:flex-start;isolation:isolate;flex:none}'+
'#fest svg{position:absolute;right:0;bottom:0;height:100%;width:100%;z-index:-1;display:block}'+
'#fest .ft{padding:36px 0 30px 20px;width:55%;text-shadow:0 1px 5px #0b1830}'+
'#fest h2{margin:0 0 7px;font:700 clamp(23px,2.6vw,27px)/1.06 var(--display);color:#fff;text-wrap:balance}'+
'#fest h2 em{font-style:normal;color:#ffd36b}'+
'#fest p{font-size:13.5px;line-height:1.45;color:#e6eef7;margin:0}'+
'#fest p+p{margin-top:6px;color:#ffe3a3;font-weight:600;font-size:12.5px}'+
'#fest .bulb{animation:festBulb 2.4s ease-in-out infinite}#fest .b1{animation-delay:-.8s}#fest .b2{animation-delay:-1.6s}'+
'@keyframes festBulb{0%,100%{opacity:1}50%{opacity:.35}}'+
'#festSnow{position:absolute;inset:0;width:100%;height:100%;z-index:21;pointer-events:none}'+
'@media (max-width:620px){#fest{min-height:306px}#fest .ft{width:100%;padding:32px 16px 0}#fest svg{height:306px}}';
document.head.appendChild(css);

// ---------- Bild: Winternacht mit Tannen und einem Panzer mit Weihnachtsmütze ----------
var COL=['#ff5a4d','#ffd34d','#58d68d','#5db4ff'];
function lights(w){var s='',path='M0 6',n=Math.round(w/60);
  for(var i=0;i<n;i++)path+=' q30 16 60 0';
  s+='<path d="'+path+'" fill="none" stroke="#16243a" stroke-width="2"/>';
  for(i=0;i<n*3;i++){var x=10+i*20,u=(x%60)/60,y=6+32*u*(1-u),c=COL[i%4];
    s+='<g class="bulb b'+i%3+'"><circle cx="'+x+'" cy="'+(y+5)+'" r="7" fill="'+c+'" opacity=".22"/><ellipse cx="'+x+'" cy="'+(y+5)+'" rx="2.7" ry="3.8" fill="'+c+'"/></g>'}
  return s}
function tree(x,y,k,deco){var s='<g transform="translate('+x+' '+y+') scale('+k+')"><rect x="-4" y="-8" width="8" height="12" fill="#4a3222"/>';
  [[0,30,34],[-20,24,30],[-38,17,26]].forEach(function(t){s+='<path d="M0 '+(t[0]-t[2]-6)+' L'+t[1]+' '+(t[0]-6)+' Q0 '+(t[0]+1)+' '+-t[1]+' '+(t[0]-6)+'Z" fill="#1f5a41"/><path d="M0 '+(t[0]-t[2]-6)+' L'+t[1]*.42+' '+(t[0]-t[2]*.58-6)+' Q0 '+(t[0]-t[2]*.42-6)+' '+-t[1]*.42+' '+(t[0]-t[2]*.58-6)+'Z" fill="#eef5fc"/>'});
  if(deco){[[-15,-13],[2,-11],[17,-14],[-9,-31],[10,-33],[-3,-50],[6,-54]].forEach(function(p,i){s+='<circle class="bulb b'+i%3+'" cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="'+COL[i%4]+'"/>'});
    s+='<path d="M0 -82l3.2 6.6 7.2 1-5.2 5 1.3 7.2L0 -65.600l-6.500 3.400 1.300-7.200-5.200-5 7.200-1z" fill="#ffd34d"/>'}
  return s+'</g>'}
function tank(x,y){var s='<g transform="translate('+x+' '+y+')">';
  s+='<rect x="-62" y="-24" width="124" height="25" rx="12.500" fill="#20271f"/>';
  for(var i=0;i<6;i++)s+='<circle cx="'+(-48+i*19.200)+'" cy="-11.500" r="8" fill="#4b5745"/><circle cx="'+(-48+i*19.200)+'" cy="-11.500" r="3" fill="#20271f"/>';
  s+='<path d="M-66 -26 L-56 -42 H50 L66 -26Z" fill="#66784f"/><path d="M-66 -26H66l-3-3H-63z" fill="#46543a"/>';
  s+='<rect x="-100" y="-57" width="72" height="7" rx="2" fill="#53633f"/><rect x="-106" y="-59.500" width="13" height="12" rx="2" fill="#3e4a31"/>';
  s+='<path d="M-34 -42 L-28 -64 H22 L32 -42Z" fill="#768a5b"/>';
  s+='<path d="M-56 -42q8-5 17-3 9-3 0 3zM30 -42q12-6 21 0z" fill="#f4f9ff"/>';
  // Mütze
  s+='<path d="M-22 -68 Q-8 -106 26 -97 Q38 -92 41 -76 Q28 -86 18 -68Z" fill="#d8322c"/><path d="M-22 -68 Q-8 -106 26 -97 Q4 -94 -6 -68Z" fill="#ee4b42"/><rect x="-28" y="-73" width="52" height="11" rx="5.500" fill="#fff"/><circle cx="41" cy="-74" r="7" fill="#fff"/>';
  return s+'</g>'}
function gift(x,y,w,h,c,r){return '<g transform="translate('+x+' '+y+')"><rect y="'+-h+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'"/><rect x="'+(w/2-2.500)+'" y="'+-h+'" width="5" height="'+h+'" fill="'+r+'"/><path d="M'+w/2+' '+-h+'q-11-11-10-2 1 3 10 2 9 1 10-2 1-9-10 2" fill="none" stroke="'+r+'" stroke-width="2.500"/></g>'}
function burst(x,y,r,c,k){var s='<g class="bulb b'+k+'" stroke="'+c+'" stroke-width="2" stroke-linecap="round">';
  for(var i=0;i<12;i++){var a=i*Math.PI/6,m=i%2?.72:1;s+='<path d="M'+(x+Math.cos(a)*r*.35).toFixed(1)+' '+(y+Math.sin(a)*r*.35).toFixed(1)+'L'+(x+Math.cos(a)*r*m).toFixed(1)+' '+(y+Math.sin(a)*r*m).toFixed(1)+'"/>'}
  return s+'</g>'}
function scene(narrow){var W=narrow?360:720,H=narrow?306:186,o=narrow?-354:0,g=H,s='';
  for(var i=0;i<26;i++)s+='<circle cx="'+(i*137%W)+'" cy="'+(30+i*53%(H*.5))+'" r="'+(i%3?.8:1.300)+'" fill="#fff" opacity=".6"/>';
  if(fest==='neujahr')s+=narrow?burst(60,176,22,COL[1],0)+burst(318,170,24,COL[0],1):burst(452,62,24,COL[1],0)+burst(668,58,26,COL[0],1)+burst(560,50,17,COL[3],2);
  // links bleibt der Hügel flach, damit die Schrift auf dunklem Himmel steht
  s+='<path d="'+(narrow?'M0 264 Q90 240 180 260 T360 250':'M0 180 Q300 178 430 146 T720 130')+' V'+g+' H0Z" fill="#7f9fbf"/>';
  s+=tree(455+o,g-40,.62)+tree(700+o,g-42,.7)+tree(490+o,g-34,.46);
  s+='<path d="'+(narrow?'M0 290 Q108 276 216 282 T360 280':'M0 179 Q260 180 430 164 T720 160')+' V'+g+' H0Z" fill="#eaf2fa"/>';
  s+=tree(660+o,g-14,1.250,true)+tank(548+o,g-14)+gift(619+o,g-7,20,16,'#c93a34','#ffd34d')+gift(690+o,g-6,17,20,'#3d7fc4','#fff');
  s+=lights(W);
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">'+s+'</svg>'}

var box=document.createElement('section');box.id='fest';box.setAttribute('aria-label','Festtagsgruss');
box.innerHTML='<div class="ft"><h2>'+TXT.t+'</h2><p>'+TXT.p+'</p><p>'+TXT.s+'</p></div>';
card.insertBefore(box,card.querySelector('.eyebrow'));
var mq=matchMedia('(max-width:620px)');
function paint(){var o=box.querySelector('svg');if(o)o.remove();box.insertAdjacentHTML('beforeend',scene(mq.matches))}
paint();if(mq.addEventListener)mq.addEventListener('change',paint);else mq.addListener(paint);

// ---------- Schnee über dem Startmenü; steht still, sobald das Spiel läuft ----------
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var cv=document.createElement('canvas'),c=cv.getContext('2d'),fl=[],w=0,h=0,raf=0,last=0;
cv.id='festSnow';cv.setAttribute('aria-hidden','true');ov.parentNode.insertBefore(cv,ov.nextSibling);
function size(){w=cv.offsetWidth;h=cv.offsetHeight;if(!w||!h)return;var k=Math.min(2,window.devicePixelRatio||1);cv.width=w*k;cv.height=h*k;c.setTransform(k,0,0,k,0,0);
  var n=Math.min(90,Math.round(w*h/9000));fl.length=Math.min(fl.length,n);while(fl.length<n)fl.push({x:Math.random(),y:Math.random()*h,r:.8+Math.random()*1.9,p:Math.random()*6.3})}
function tick(t){raf=requestAnimationFrame(tick);if(t-last<30)return;var dt=Math.min(.1,(t-last)/1000);last=t;
  c.clearRect(0,0,w,h);c.fillStyle='#fff';
  for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=(14+f.r*16)*dt;f.p+=dt*.8;if(f.y>h+4){f.y=-4;f.x=Math.random()}
    c.globalAlpha=.2+f.r*.16;c.beginPath();c.arc(f.x*w+Math.sin(f.p)*9,f.y,f.r,0,6.3);c.fill()}}
function sync(){var on=!ov.hidden;cv.hidden=!on;if(on&&!raf){size();last=performance.now();raf=requestAnimationFrame(tick)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}}
new MutationObserver(sync).observe(ov,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('resize',function(){if(!ov.hidden)size()});
sync();
})();
