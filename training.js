// Trainings-Player: Schritte, Zeitmessung, Ansagen, GPS
const TR=(()=>{
let P=null,timer=0,wl=null,watch=null,H={};
const mm=s=>{s=Math.max(0,Math.ceil(s));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const LAUF={warm:['Warm gehen','geh','Geh zügig los und werde locker.'],geh:['Gehen','geh','Zügig gehen und ruhig atmen.'],lauf:['Laufen','lauf','Ganz locker. Du solltest noch reden können.'],schnell:['Zügig laufen','lauf','Fordernd, aber gleichmäßig.'],trab:['Traben','geh','Ganz langsam erholen.'],aus:['Auslaufen','geh','Langsam gehen und ausatmen.'],locker:['Locker gehen','geh','Geh gemütlich los und atme ruhig.'],zueg:['Zügig gehen','lauf','Schneller. Reden geht noch, singen nicht mehr.'],lo:['Locker gehen','geh','Erhol dich und atme tief aus.'],sprint:['Schnell laufen','lauf','Schnell und locker, nicht verkrampfen.'],ausG:['Langsam ausgehen','geh','Werde langsamer und schüttle die Arme aus.'],gehG:['Zügig gehen','geh','Aufrecht gehen, die Arme schwingen mit.'],warmS:['Warm laufen','geh','Trab locker los und werde langsam schneller.']};
// Name und Hinweis hängen auch davon ab, ob es ein Spaziergang oder ein Lauf ist
const laufK=k=>{const s=P?.ses||{};return s.kind==='geh'&&/^(aus|geh)$/.test(k)?k+'G':s.title==='Sprints'&&k==='warm'?'warmS':k},lauf=k=>LAUF[laufK(k)];
function steps(s){
 const o=[],hl=x=>x.halt!=null?{halt:x.halt}:{},tm=(id,sec,ph,ex={})=>{const e=UEB[id];if(e.side)for(const sd of['l','r'])o.push({t:'zeit',id,s:sec,ph,sd,q:seiteT(id,sd),...ex});else o.push({t:'zeit',id,s:sec,ph,...ex})};
 const ps=sec=>o.push({t:'pause',s:sec});
 // Gleichgewicht: frisch nach dem Aufwärmen, beim Gehen und Laufen danach
 const bal=()=>{if(s.bal?.length)s.bal.forEach(x=>{ps(12);tm(x.id,x.s,'Gleichgewicht',hl(x))})};
 if(!s.seg&&s.warm.length)ps(12);s.warm.forEach(x=>{tm(x.id,x.s,'Aufwärmen')});if(!s.seg)bal();
 if(s.seg){s.seg.forEach(x=>o.push({t:'lauf',k:x.t,s:x.s,ph:s.kind==='geh'?'Gehen':'Laufen'}));bal()}
 else if(s.rounds){ps(10);for(let r=1;r<=s.rounds;r++){s.main.forEach((x,i)=>{tm(x.id,x.s,`Runde ${r} von ${s.rounds}`);if(i<s.main.length-1)ps(x.rest)});if(r<s.rounds)ps(45)}ps(15)}
 else if(s.kind==='mob'){for(let r=1;r<=(s.mr||1);r++)s.main.forEach((x,i)=>{ps(!o.length||r>1&&!i?10:6);tm(x.id,x.s,s.mr>1?`Runde ${r} von ${s.mr}`:'Beweglichkeit')})}
 else{if(o.length)ps(15);s.main.forEach((x,i)=>{for(let k=1;k<=x.sets;k++){const ph=`Satz ${k} von ${x.sets}`;if(x.s)tm(x.id,x.s,ph,{set:k,...hl(x)});else o.push({t:'wdh',id:x.id,r:x.r,ph,set:k,...hl(x)});if(!(i===s.main.length-1&&k===x.sets&&!s.cool.length))ps(x.rest)}})}
 if(s.seg&&s.cool.length)ps(20);
 s.cool.forEach(x=>tm(x.id,x.s,'Abkühlen'));
 return o}
function beep(f=880,d=.12,v=.25){const ac=STIMME.ac;if(!H.set().beep||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}}
// Der Ton zum Wechsel kommt zuerst, dann spricht Avoki
const sag=(L,nach)=>L&&H.set().voice&&STIMME.sag(L,{vor:nach&&H.set().beep?.3:0});
const lock=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(P&&!document.hidden){lock();tick()}});
const durK=s=>s<120?`${s} Sek.`:`${s%60?mm(s):s/60} Min.`;
const nxt=(i=P.i)=>P.steps.slice(i+1).find(x=>x.t!=='pause');
// Tipp nur vor dem ersten Mal, sonst wird es zu viel
const neu=(n,i=P.i)=>!!n?.id&&!P.steps.slice(0,i).some(x=>x.id===n.id),tipp=n=>neu(n)?tippZu(n.id):'';
// Worauf Avoki während der Übung achtet: in jedem Satz ein anderer Punkt
const satzN=s=>((s.set||1)-1+(s.sd==='r'?1:0))%3,satz=s=>UEB[s.id].c[satzN(s)],blase=(t,h)=>AVO.sagt('',`${h?`<p><b>${h}</b></p>`:''}<p id="sag">${t}</p>`,{s:'ob'});
const HOER=()=>H.set().voice?`<small>Hörst du mich nicht? ${ios()?'Schalte am iPhone den Lautlos-Modus aus.':'Stell dein Handy lauter.'}</small>`:'';
const HB='<button class="hilf" data-a="plhilf" aria-label="So geht die Übung richtig">?</button>';
// Welche Fassung Avoki sagt, wechselt von Training zu Training. In jeder zweiten Pause lobt sie
const PAUSE=['p0','p1','p0','p2','p0','p4','p0','p3'],fas=()=>P.t0%3;
// Endspurt: Bei langen, anstrengenden Teilen feuert sie zehn Sekunden vor dem Ende an
const spurt=s=>s.s>=40&&(s.t==='lauf'?/^(schnell|sprint|zueg)$/.test(s.k):s.t==='zeit'&&!/^(mob|bal)$/.test(UEB[s.id].m)),spurtT=()=>['a','e'+(P.i+fas())%3],halbT=()=>['a','halb'+(P.hz||0)%2];
// Was Avoki zu Schritt i sagt: eine Liste aus fertigen Sätzen
function ansage(i){const s=P.steps[i];if(!s)return null;
 if(s.t==='pause'){const n=nxt(i);if(!n||i&&s.s<10)return null;const L=[['a',i?PAUSE[P.steps.slice(0,i).filter(x=>x.t==='pause').length%8]:'b'+fas()],n.id?[n.id,'a']:['l',laufK(n.k)]],t=[n.id,'t'];
  // Der Tipp kommt nur dazu, wenn er noch in die Pause passt. Zur Halbzeit hört man ihn auch
  return neu(n,i)&&STIMME.lang([...L,t])<s.s-.6?[...L,t]:L}
 if(s.t==='lauf'){const k=laufK(s.k);return[['l',k],STIMME.dauer(s.s),!P.steps.slice(0,i).some(x=>x.k===s.k)&&['l',k+'_']]}
 const h=s.halt!=null&&['a','h'+s.halt];
 if(s.t==='wdh')return[[s.id,'n'],['w',(UEB[s.id].side?'s':'')+s.r],h&&s.set===1?h:s.set>1&&[s.id,'c'+satzN(s)]];
 return[[s.id,s.sd||'n'],h&&s.sd!=='r'&&h,STIMME.dauer(s.s)]}
const bald=()=>{const L=[];for(let i=P.i+1;i<P.steps.length&&i<P.i+4;i++)L.push(...(ansage(i)||[]).filter(Boolean));const s=P.steps[P.i];if(s?.t==='zeit')L.push([s.id,'t']);if(s&&spurt(s))L.push(spurtT());if(s?.t==='lauf')L.push(halbT());L.push(['a','f'+fas()]);STIMME.bald(L)};
function enter(i,from,quiet){P.i=i;const s=P.steps[i];P.b=0;if(!s)return finish();if(s.t!=='wdh')P.end=(from||Date.now())+s.s*1000;P.left=s.s*1000;if(!quiet){beep(s.t==='pause'?520:1040,.25);sag(ansage(i),1);if(H.set().voice)bald()}save();draw()}
// P.gz: Sekunden je Laufteil, für die Rechnung am Schluss
const merk=(s,t)=>{if(s.t!=='pause'&&P.ses.seg){const g=P.gz=P.gz||{},k=s.t==='lauf'?s.k:'';g[k]=Math.round((g[k]||0)+t)}return t};
const weit=s=>Math.max(0,s.s-(P.paused?P.left:P.end-Date.now())/1000);
// Zeit ohne brauchbares GPS (Bildschirm aus, drinnen): Dann stimmen die Kilometer nicht
const luecke=()=>{const n=Date.now();if(P.fix&&n-P.fix>3e4)P.loch=(P.loch||0)+(n-P.fix)/1000;P.fix=n};
function next(user){const s=P.steps[P.i];if(!s)return;const now=Date.now();if(s.t==='wdh')P.reps=(P.reps||0)+1;if(s.t==='zeit'||s.t==='lauf')P.act=(P.act||0)+merk(s,user?weit(s):s.s);else if(s.t==='wdh')P.act=(P.act||0)+s.r*3.5;else P.act=(P.act||0)+(user?0:s.s);
 if(!user){let t=P.end,i=P.i+1;while(P.steps[i]&&P.steps[i].t!=='wdh'&&now-t>P.steps[i].s*1000){t+=P.steps[i].s*1000;P.act+=merk(P.steps[i],P.steps[i].s);i++}enter(i,P.steps[i]&&now-t<P.steps[i].s*1000?t:now)}
 else{P.paused=false;enter(P.i+1)}}
function back(){P.paused=false;let i=P.i-1;while(i>0&&P.steps[i].t==='pause')i--;enter(Math.max(0,i))}
function tick(){if(!P||P.paused)return;const s=P.steps[P.i];if(!s||s.t==='wdh')return;const l=(P.end-Date.now())/1000;if(l<=0)return next();
 const c=Math.ceil(l);if(c<=3&&P.b!==c){P.b=c;beep(700,.1)}
 if(s.t==='lauf'&&s.s>=240&&!P.half&&c===Math.floor(s.s/2)){P.half=1;sag([halbT()]);P.hz=(P.hz||0)+1}if(c<s.s/2-3)P.half=0;
 // Höchstens alle zweieinhalb Minuten, sonst nervt es
 if(c===10&&spurt(s)&&Date.now()-(P.an||0)>15e4){P.an=Date.now();sag([spurtT()])}
 // Zur Halbzeit bessert Avoki einmal pro Übung aus
 if(s.t==='zeit'&&s.s>=30&&c===Math.floor(s.s/2)&&P.aus!==s.id){P.aus=s.id;const T=tippZu(s.id),q=document.getElementById('sag');sag([[s.id,'t']]);if(q)q.textContent=T}
 const z=document.getElementById('zahl');if(z){z.textContent=mm(l)}mess()}
function pause(){const s=P.steps[P.i];if(P.paused){P.paused=false;STIMME.an();if(s.t!=='wdh')P.end=Date.now()+P.left;lock()}else{P.paused=true;if(s.t!=='wdh')P.left=Math.max(0,P.end-Date.now());STIMME.still();P.last=null;if(P.fix)luecke()}P.fix=P.paused||!P.ses.seg?null:Date.now();save();draw()}
// GPS
const hav=(a,b)=>{const r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])/2*r),y=(b[0]-a[0])*r;return Math.hypot(x,y)*6371000};
function gps(){if(!navigator.geolocation||watch!=null)return;P.gps='suche';P.fix=Date.now();try{watch=navigator.geolocation.watchPosition(g=>{if(!P)return;P.gps='da';const c=[g.coords.latitude,g.coords.longitude],t=g.timestamp;if(P.paused||g.coords.accuracy>35)return;luecke();if(!P.last){P.last=[c,t];return}const d=hav(P.last[0],c),dt=(t-P.last[1])/1000;if(dt>0&&d/dt>9){P.last=[c,t];return}if(d>Math.max(5,g.coords.accuracy/3)){P.dist=(P.dist||0)+d;P.last=[c,t];(P.tr=P.tr||[]).push([t,P.dist]);if(P.tr.length>60)P.tr.shift();mess()}},()=>{if(P){P.gps='aus';mess()}},{enableHighAccuracy:true,maximumAge:2000,timeout:30000})}catch{P.gps='aus'}}
function mess(){const e=document.getElementById('mess');if(!e||!P)return;const km=(P.dist||0)/1000,T=P.tr||[],a=T.find(x=>x[0]>Date.now()-60000),b=T[T.length-1];let pc='–';if(a&&b&&b[1]-a[1]>30){const m=(b[0]-a[0])/60000/((b[1]-a[1])/1000);if(m<30)pc=mm(m*60)}
 const rest=P.steps.slice(P.i+1).reduce((x,s)=>x+(s.t==='lauf'?s.s:0),0)+(P.paused?P.left:P.end-Date.now())/1000;
 e.innerHTML=`<div><b>${P.gps==='da'?km.toFixed(2).replace('.',','):'–'}</b><small>Kilometer</small></div><div><b>${pc}</b><small>Min. pro km</small></div><div><b>${mm(rest)}</b><small>noch</small></div>`}
const IC={back:'<svg viewBox="0 0 24 24"><path d="M6 5h2.5v14H6zM20 5v14L9 12z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M15.500 5H18v14h-2.500zM4 5v14l11-7z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>'};
function draw(){
 const r=document.getElementById('player');if(!r||!P)return;const s=P.steps[P.i];if(!s)return;
 const e=s.id&&UEB[s.id],n=nxt(),phs=[...new Set(P.steps.map(x=>x.id||x.k))],prog=P.i/P.steps.length;
 const cls=s.t==='pause'?'ruhe':s.t==='lauf'?lauf(s.k)[1]:'';let m;
 if(s.t==='pause'){const ne=n?.id&&UEB[n.id];m=`<div class="fbig">${ne?AVO.szene(n.id,'zeig',n.sd||'w')+HB:AVO.svg('glas')}</div>${s.s>=10&&tipp(n)?blase(tipp(n)):''}<p class="dim" style="margin:0">${!P.i?'Mach dich bereit':s.s<=6?'Wechsel':'Pause'}</p><div class="zahl" id="zahl">${mm(P.paused?P.left/1000:s.s)}</div><h3>Gleich: ${ne?ne.n:n?lauf(n.k)[0]:'geschafft'}${n?.q?' ('+n.q+')':''}</h3><p class="dim">${n?.t==='wdh'?`${n.ph}, ${n.r} Wiederholungen${ne.side?' je Seite':''}`:n?.ph||''}</p><button class="chip" data-a="plus" style="background:#ffffff2e;color:#fff">15 Sekunden mehr</button>${P.i?'':HOER()}`}
 else if(s.t==='lauf'){const L=lauf(s.k);m=`<div style="flex:1"></div><h1>${L[0]}</h1><div class="zahl riesig" id="zahl">${mm(P.paused?P.left/1000:s.s)}</div>${AVO.sagt(L[3]||(L[1]==='lauf'?'jubel':'steh'),`<p>${L[2]}</p>`)}<div style="flex:1"></div><div class="mess" id="mess"></div><p class="dim" style="margin-top:10px">${n?.t==='lauf'?'Danach: '+lauf(n.k)[0]+', '+durK(n.s):n?`Danach: ${n.ph==='Gleichgewicht'?'Gleichgewicht':'Dehnen'}`:'Das ist der letzte Teil'}</p>${P.steps.slice(0,P.i).some(x=>x.t==='lauf')?'':'<small>Kilometer und Tempo misst dein Handy über GPS, eine Uhr brauchst du nicht. Lass den Bildschirm an, dann laufen GPS und Ansagen weiter.</small>'+(P.i?'':HOER())}`}
 else{const kg=H.mitKg(e),l=H.lift(s.id),hint=H.hint(s.id);
  m=`<div class="fbig">${AVO.szene(s.id,'zeig',s.sd||'w')}${HB}</div>${blase(satz(s)+(P.ses.kind==='bal'&&s.t==='wdh'?' Langsam: 3 Sekunden hoch, 5 Sekunden zurück.':''),s.halt!=null&&H.halt(s.halt))}<p class="dim" style="margin:0">${s.ph}${s.q?', '+s.q:''}</p><h2 style="margin:0">${e.n}</h2><div class="zg"><div>${s.t==='wdh'?`<div class="zahl">${s.r}×</div>${e.side?'<p style="margin:0;font-weight:600">je Seite</p>':''}`:`<div class="zahl" id="zahl">${mm(P.paused?P.left/1000:s.s)}</div>`}</div>${kg?`<div class="gew"><button data-a="kg" data-v="-1" aria-label="Weniger Gewicht">−</button><b>${l.kg?String(l.kg).replace('.',',')+' kg':'Gewicht?'}</b><button data-a="kg" data-v="1" aria-label="Mehr Gewicht">+</button></div>`:''}</div>${kg&&hint?`<small>${hint}</small>`:''}`}
 r.className='pl '+cls;r.innerHTML=`<div class="kopf"><button class="ib" data-a="plzu" aria-label="Training beenden"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="spur" role="progressbar" aria-valuenow="${Math.round(prog*100)}" aria-label="Fortschritt">${Array.from({length:12},(_,i)=>`<i class="${i/12<=prog?'an':''}"></i>`).join('')}</div><button class="ib" data-a="ton" aria-label="Ansagen an oder aus">${H.set().voice?'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.500 6.500a8 8 0 010 11"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/></svg>'}</button></div><div class="mitte">${m}</div><div class="steuer"><button class="rund" data-a="plback" aria-label="Zurück">${IC.back}</button>${s.t==='wdh'?'<button class="btn" data-a="plnext">Satz geschafft</button>':`<button class="btn" data-a="plpause">${P.paused?'Weiter':'Anhalten'}</button>`}<button class="rund" data-a="plnext" aria-label="Weiter zum nächsten Teil">${IC.next}</button></div>`;
 if(s.t==='lauf')mess();
 // Auf kleinen Handys ist die Szene schmaler als ihr Kasten: Die Spitze der Blase rückt mit zu Avoki
 const f=r.querySelector('.szene'),b=r.querySelector('.avs.ob');if(f&&b){const R=f.getBoundingClientRect();b.style.setProperty('--sx',R.width/2+98*Math.min(R.width/270,R.height/206)-13+'px')}}
const save=()=>H.save(P&&{...P,steps:undefined,tr:undefined,last:null,fix:null,at:Date.now(),left:P.paused||P.steps[P.i]?.t==='wdh'?P.left:Math.max(0,P.end-Date.now())});
function start(ses,h,old){H=h;STIMME.an();if(h.set().voice)STIMME.vorab(STIMME.dateien(ses));
 P=old?{...old,steps:steps(ses),ses}:{ses,steps:steps(ses),i:0,t0:Date.now(),act:0};lock();clearInterval(timer);timer=setInterval(tick,200);
 if(ses.seg)gps();if(old){P.paused=true;draw()}else enter(0)}
function stop(){clearInterval(timer);if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null}try{wl?.release()}catch{}wl=null;STIMME.still();if(P.fix)luecke();const p=P,s=p.steps[p.i];if(s&&(s.t==='zeit'||s.t==='lauf'))p.act=(p.act||0)+merk(s,weit(s));P=null;return p}
function finish(){beep(1320,.5);sag([['a','f'+fas()]],1);if(P.fix)luecke();const p=P;clearInterval(timer);if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null}try{wl?.release()}catch{}P=null;H.done(p)}
return{start,stop,hilf(){const s=P?.steps[P.i];return s?.id||(s?.t==='pause'&&nxt()?.id)||''},next:()=>next(true),back,pause,plus(){P.end+=15000;P.left+=15000;P.steps[P.i]={...P.steps[P.i],s:P.steps[P.i].s+15};tick()},draw,steps,mm,LAUF,get on(){return!!P},get sek(){const s=P.steps[P.i];return(P.act||0)+(s&&(s.t==='zeit'||s.t==='lauf')?weit(s):0)},get p(){return P}}})();
