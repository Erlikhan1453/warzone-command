/* Warzone Command – anonyme Live-Anzeige "wer spielt gerade".
   Kein Name, keine Kennung, die bleibt: jede offene Spielseite bekommt bei jedem
   Laden eine neue Zufallsnummer und meldet alle 25 s nur "bin da" (mit Uhrzeit).
   Transport: kostenlose öffentliche MQTT-Broker über WebSocket (kein Konto, kein
   eigener Server). Ohne Netz oder bei Fehlern passiert im Spiel einfach nichts.
   <script src="presence.js" data-role="player"></script>  -> im Spiel
   live.html benutzt WZLive.watch(cb)                     -> Anzeige */
(function(){
'use strict';
var BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
var ROOT='evc24-wzc/live/v1/';
var BEAT=25000, MAXAGE=80000;
var te=new TextEncoder(), td=new TextDecoder();

function str(s){var b=te.encode(s);return [b.length>>8,b.length&255].concat(Array.from(b));}
function pkt(type,body){
  var out=[type],n=body.length;
  do{var d=n%128;n=Math.floor(n/128);if(n>0)d|=128;out.push(d);}while(n>0);
  return new Uint8Array(out.concat(body));
}
function rid(){var a=new Uint8Array(6);crypto.getRandomValues(a);return Array.from(a,function(x){return (x+256).toString(16).slice(1);}).join('');}

/* Minimaler MQTT-3.1.1-Client (QoS 0) mit automatischem Neuverbinden. */
function Client(url,o){
  var ws=null,buf=new Uint8Array(0),ping=null,retry=0,stopped=false,self=this,timer=null;
  this.up=false;
  function send(a){if(ws&&ws.readyState===1)try{ws.send(a);}catch(e){}}
  this.publish=function(topic,payload,retain){
    send(pkt(0x30|(retain?1:0),str(topic).concat(Array.from(te.encode(payload||'')))));
  };
  function connect(){
    if(stopped)return;
    try{ws=new WebSocket(url,'mqtt');}catch(e){return later();}
    ws.binaryType='arraybuffer';
    ws.onopen=function(){
      var flags=0x02,payload=str('wz'+rid());
      if(o.will){flags|=0x04|0x20;payload=payload.concat(str(o.will),[0,0]);}
      send(pkt(0x10,str('MQTT').concat([4,flags,0,30],payload)));
    };
    ws.onmessage=function(ev){
      var d=new Uint8Array(ev.data),nb=new Uint8Array(buf.length+d.length);
      nb.set(buf);nb.set(d,buf.length);buf=nb;
      for(;;){
        if(buf.length<2)break;
        var mul=1,len=0,i=1,b;
        do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*mul;mul*=128;}while(b&128);
        if(buf.length<i+len)break;
        var t=buf[0],body=buf.subarray(i,i+len);buf=buf.slice(i+len);
        if((t>>4)===2){
          if(body[1]!==0){ws.close();return;}
          retry=0;self.up=true;
          if(o.sub)send(pkt(0x82,[0,1].concat(str(o.sub),[0])));
          clearInterval(ping);ping=setInterval(function(){send(new Uint8Array([0xC0,0]));},20000);
          if(o.onup)o.onup(self);
        }else if((t>>4)===3){
          var tl=(body[0]<<8)|body[1],topic=td.decode(body.subarray(2,2+tl)),p=2+tl;
          if((t>>1)&3)p+=2;
          if(o.onmsg)o.onmsg(topic,td.decode(body.subarray(p)));
        }
      }
    };
    ws.onclose=ws.onerror=function(){
      if(!ws)return;ws.onclose=ws.onerror=ws.onmessage=null;ws=null;
      clearInterval(ping);if(self.up){self.up=false;if(o.ondown)o.ondown(self);}
      later();
    };
  }
  function later(){if(stopped)return;clearTimeout(timer);timer=setTimeout(connect,Math.min(30000,2000*Math.pow(2,retry++)));}
  this.stop=function(){stopped=true;clearTimeout(timer);clearInterval(ping);if(ws){try{ws.send(new Uint8Array([0xE0,0]));ws.close();}catch(e){}}ws=null;self.up=false;};
  connect();
}

/* ---------- Zählen (für Menü-Anzeige und live.html) ---------- */
function Counter(cb){
  var seen={},cls=[];
  function report(){
    var now=Date.now(),r={total:0,connected:cls.some(function(c){return c.up;})};
    for(var k in seen){
      if(now-seen[k].t>MAXAGE){delete seen[k];continue;}
      r.total++;
    }
    cb(r);
  }
  function onmsg(topic,payload){
    var id=topic.slice((ROOT+'p/').length);
    if(!payload){delete seen[id];report();return;}
    try{
      var m=JSON.parse(payload);
      if(Date.now()-m.t<MAXAGE)seen[id]={t:Math.max(m.t,(seen[id]||{t:0}).t)};
      else delete seen[id];
    }catch(e){}
    report();
  }
  setInterval(report,5000);
  return {report:report,onmsg:onmsg,set:function(c){cls=c;seen={};report();}};
}

/* ---------- Spielseite: melden + klein im Menü "● N online" ---------- */
function player(){
  var id=rid(),topic=ROOT+'p/'+id,cls=[],beat=null;
  var cnt=Counter(function(r){
    var el=document.getElementById('wzOnline');if(!el)return;
    if(!r.connected||!r.total){el.hidden=true;return;}
    el.hidden=false;el.textContent='● '+r.total+' online';
  });
  function say(c){c.publish(topic,JSON.stringify({t:Date.now()}),true);}
  function start(){
    if(cls.length)return;
    cls=BROKERS.map(function(u){return new Client(u,{will:topic,sub:ROOT+'p/+',onmsg:cnt.onmsg,
      onup:function(c){say(c);cnt.report();},ondown:cnt.report});});
    cnt.set(cls);
    beat=setInterval(function(){cls.forEach(function(c){if(c.up)say(c);});},BEAT);
  }
  function stop(){
    clearInterval(beat);
    cls.forEach(function(c){c.publish(topic,'',true);c.stop();});cls=[];cnt.set(cls);
  }
  document.addEventListener('visibilitychange',function(){document.hidden?stop():start();});
  window.addEventListener('pagehide',stop);
  if(!document.hidden)start();
}

/* ---------- live.html: alle offenen Spiele zählen ---------- */
function watch(cb){
  var cnt=Counter(cb);
  cnt.set(BROKERS.map(function(u){return new Client(u,{sub:ROOT+'p/+',onmsg:cnt.onmsg,onup:cnt.report,ondown:cnt.report});}));
}

window.WZLive={player:player,watch:watch,Client:Client,BROKERS:BROKERS,ROOT:ROOT};
var me=document.currentScript;
if(me&&me.getAttribute('data-role')==='player'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',player);else player();
}
})();
