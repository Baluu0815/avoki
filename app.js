// Oberfläche von Avoki
const KEY='avoki.v1',ALT=['gymeat.v1','startklar.v1'],/* so hieß die App vorher */DF={v:1,p:null,step:0,adj:{},plan:null,log:[],w:[],water:{},eat:{},lift:{},neu:{done:{}},fav:{},schritt:{},schk:{},med:[],medd:{},set:{voice:true,beep:true,kcal:true,zeit:'18:00',gross:false,glas:250,aus:[]},shop:{},tb:{},prod:{},ger:{},check:[],mass:[],sup:[],supd:{},pausen:[],fast:null,fastl:[]};
const lade=d=>{const D=structuredClone(DF);return{...D,...d,set:{...D.set,...d?.set}}};
let S=lade(),mem=false;
try{const r=[KEY,...ALT].map(k=>localStorage.getItem(k)).find(Boolean);if(r)S=lade(JSON.parse(r))}catch{mem=true}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{mem=true}};
const $=q=>document.querySelector(q),esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TG=['Mo','Di','Mi','Do','Fr','Sa','So'],TAG=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'],today=()=>PLAN.key(),wd=()=>PLAN.wd();
const num=(x,d=1)=>Number(x).toLocaleString('de-DE',{maximumFractionDigits:d}),dat=(k,o={day:'numeric',month:'short'})=>new Date(k+'T12:00').toLocaleDateString('de-DE',o);
const addD=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return PLAN.key(d)};
const I={heute:'<path d="M4 12a8 5.500 0 1016 0a8 5.500 0 10-16 0M8 12a4 2 0 108 0a4 2 0 10-8 0"/>',plan:'<path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/>',essen:'<path d="M12 8c-3-3-8-1-7 5 .7 4 3.500 7 5 7 1 0 1-.5 2-.5s1 .5 2 .5c1.500 0 4.300-3 5-7 1-6-4-8-7-5zM12 8c0-2 1-4 3-5"/>',ueben:'<path d="M3 12h2M19 12h2M5 8v8M8 6v12M16 6v12M19 8v8M8 12h8"/>',erfolge:'<path d="M7 4h10v6a5 5 0 01-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v4M8 20h8"/>',zahn:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 104 0a2 2 0 10-4 0M7 17a2 2 0 104 0a2 2 0 10-4 0"/>',zu:'<path d="M5 5l14 14M19 5L5 19"/>',zur:'<path d="M15 5l-7 7 7 7"/>',vor:'<path d="M9 5l7 7-7 7"/>',herz:'<path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500C21 11.500 19 15 12 20z"/>',tausch:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',plus:'<path d="M12 5v14M5 12h14"/>',laut:'<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.500 6.500a8 8 0 010 11"/>',stumm:'<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',lupe:'<path d="M4.500 10.500a6 6 0 1012 0a6 6 0 10-12 0M15 15l5 5"/>',kamera:'<path d="M3.500 8h4l1.800-3h5.400l1.800 3h4v11h-17zM8.500 13a3.500 3.500 0 107 0a3.500 3.500 0 10-7 0"/>',scan:'<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7.500 9v6M10.500 9v6M13.500 9v6M16.500 9v6"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`,HK='<span class="box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></span>';
// Überschrift eines Bereichs: grün mit Haken, sobald er für heute geschafft ist
const hG=(t,g)=>`<h2${g?' class="gut"':''}>${t}${g?'<svg viewBox="0 0 24 24" role="img" aria-label="geschafft"><path d="M5 12l5 5 9-10"/></svg>':''}</h2>`;
let tab='heute',gift={},O=null,ovs=[],filt='alle',such='',deferred=null;
const toast=(t,un)=>{const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${un?'<button data-a="undo">Rückgängig</button>':''}`;toast.un=un;e.className='da'+(un?' mit':'');clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',un?6500:2800)};
const vorschau=self!==top,alone=()=>vorschau||matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const gross=()=>document.documentElement.classList.toggle('gross',!!S.set.gross),fz=()=>parseFloat(getComputedStyle(document.documentElement).fontSize)/17||1;
// Wer die Übungen vormacht: gewählt in den Einstellungen, sonst passend zum Profil
const vorm=()=>S.set.vor||(S.p?.sex==='m'?'m':'w');FIG.wer(()=>vorm()+(S.p?.age>=60?'g':''));
// Stände aus älteren Fassungen anpassen
function mig(){const p=S.p;if(!p)return;if(!p.ort)p.ort=p.gear?.includes('gym')?'gym':'heim';p.gear=(p.gear||[]).filter(g=>g!=='gym');if(!p.fr)p.fr=Object.fromEntries(FRG.Q.filter(q=>q.k!=='gew'&&q.k!=='tb').map(q=>[q.k,1]));FRG.rund(p);
 for(const d in S.eat){delete S.eat[d].ok;delete S.eat[d].ex}if(S.cur&&S.cur.ses?.ort===undefined)delete S.cur;if(S.plan?.ses.some(s=>s.ort===undefined)){rebuild();for(const s of S.plan.ses)s.ort??=''}for(const s of S.sup)if(s.i==='vitd'&&s.n==='Vitamin D')s.n='Vitamin D3';FAST.heil();TGB.sparen();save()}

// ---------- Woche
const isDone=s=>S.log.some(l=>l.sid===s.id),TRN=()=>S.log.filter(l=>l.kind!=='frei');
// Nach einer Krankheitspause geht es mit der letzten leichten Woche weiter
const leicht=s=>s<3?0:Math.floor((s+1)/4)*4-1;
function ensure(){
 if(!S.p)return;const wk=PLAN.monday();if(S.plan?.wk===wk)return;
 if(S.plan){const due=S.plan.ses.filter(s=>!s.skip),d=due.filter(isDone).length;const gap=Math.round((new Date(wk+'T12:00')-new Date(S.plan.wk+'T12:00'))/6048e5);if(HILFE.ruht(addD(S.plan.wk,6)))S.step=leicht(S.step);else if(due.length&&d/due.length>=.5)S.step++;if(gap>2)S.step=Math.max(0,S.step-(gap-2))}
 S.plan=PLAN.week(S.p,S.step,S.adj,wk);for(const s of S.plan.ses)if(HILFE.ruht(addD(wk,s.day)))s.skip='p';save()}
function rebuild(first){
 const old=S.plan,t=wd();S.plan=PLAN.week(S.p,S.step,S.adj);const keep=(old&&old.wk===S.plan.wk?old.ses.filter(isDone):[]);
 S.plan.ses=S.plan.ses.map((s,i)=>({...s,id:s.id+'-'+Date.now().toString(36),skip:HILFE.ruht(addD(S.plan.wk,s.day))?'p':s.day<t}));
 for(const k of keep)S.plan.ses=S.plan.ses.filter(s=>s.day!==k.day);
 S.plan.ses=[...S.plan.ses,...keep].sort((a,b)=>a.day-b.day);save()}
const open=()=>S.plan.ses.filter(s=>!isDone(s)&&!s.skip);
function nextSes(){const t=wd(),o=open(),h=o.find(s=>s.day===t);if(h)return{s:h,w:'heute'};
 if(TRN().some(l=>l.d===today()))return{done:1,s:o.find(s=>s.day>t)};
 const m=o.filter(s=>s.day<t).pop();if(m)return{s:m,w:'offen'};const n=o.find(s=>s.day>t);return{rest:1,s:n}}
const sub=s=>s.seg?s.sub:s.rounds?`${s.rounds} Runden, ${s.main.length} Übungen`:s.kind==='mob'?`${s.main.length} Übungen, ruhig und fließend`:s.kind==='bal'?`${s.main.length} Übungen für Kraft und sicheren Stand`:`${s.main.length} Übungen, ${s.main[0]?.sets||3} Sätze`;
const ortT=s=>S.p.ort==='mix'&&s.ort?(s.ort==='gym'?' im Studio':' zu Hause'):'';
const streak=()=>{const W=new Set(S.log.map(l=>PLAN.monday(new Date(l.d+'T12:00'))));const P=k=>S.pausen.some(q=>q[0]<addD(k,7)&&q[1]>k);let k=PLAN.monday(),n=0;if(!W.has(k))k=addD(k,-7);while(W.has(k)||P(k)){n+=W.has(k);k=addD(k,-7)}return n};

// ---------- Startseite
const jahr=()=>{const d=new Date();return d.getMonth()>8?d.getFullYear()+1:d.getFullYear()};
const rakete=(x,y,r,c,del)=>`<g class="burst${del?' b2':''}" style="animation-delay:${del}s">${Array.from({length:14},(_,i)=>{const a=i/14*6.283,q=r*(i%2?.72:1);return`<path d="M${x+Math.cos(a)*q*.35} ${y+Math.sin(a)*q*.35}L${x+Math.cos(a)*q} ${y+Math.sin(a)*q}" stroke="${c}" stroke-width="${i%2?2.4:3.4}" stroke-linecap="round"/>`}).join('')}<circle cx="${x+r}" cy="${y}" r=".1" fill="none"/></g>`;
function scene(){
 const lanes=[-2,-1,0,1,2].map(i=>`<path d="M${200+i*17} 452L${200+i*150} 860" stroke="#fff" stroke-width="5" opacity=".92"/>`).join('');
 return`<svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14203a"/><stop offset=".62" stop-color="#36507c"/><stop offset="1" stop-color="#f0a27c"/></linearGradient><linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9604b"/><stop offset=".45" stop-color="#b8372a"/><stop offset="1" stop-color="#7d2018"/></linearGradient><linearGradient id="un" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a120d" stop-opacity="0"/><stop offset=".5" stop-color="#4a120d" stop-opacity=".92"/><stop offset="1" stop-color="#4a120d"/></linearGradient></defs>
 <rect x="-600" y="-600" width="1600" height="1060" fill="url(#hi)"/>${[[40,60],[90,130],[330,40],[370,150],[210,30],[150,90],[290,200],[30,220]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="1.500" fill="#fff" opacity=".8"/>`).join('')}
 ${rakete(78,335,44,'#ff9d8c',1.1)}${rakete(232,345,34,'#bfe6ff',2.2)}
 <path d="M-600 430L-200 372L20 404L90 380L170 412L250 386L330 408L420 370L1000 430V470H-600Z" fill="#26355a"/><path d="M-600 440C-200 418 0 420 120 432S330 424 420 430S800 424 1000 440V470H-600Z" fill="#1a2645"/>
 ${[22,378].map(x=>`<g class="mast"><path d="M${x} 446V352" stroke="#101a33" stroke-width="5"/><rect x="${x-17}" y="338" width="34" height="17" rx="3" fill="#101a33"/>${[-10,0,10].map(k=>`<circle cx="${x+k}" cy="346" r="3.600" fill="#fff6dc"/>`).join('')}</g>`).join('')}
 <rect x="-600" y="448" width="1600" height="440" fill="#1d6b43"/><path d="M160 452H240L545 870H-145Z" fill="url(#tr)"/>${lanes}<path d="M66 640H334" stroke="#fff" stroke-width="7"/><path d="M-600 451H1000" stroke="#4b9a6c" stroke-width="4"/><rect x="-600" y="640" width="1600" height="240" fill="url(#un)"/></svg>`}
function welcome(){
 const g=gift.fuer?`<b>Hallo ${esc(gift.fuer)}!</b> Ich bin Avoki${gift.von?`, dein Geschenk von ${esc(gift.von)}`:''}.`:'<b>Hallo, ich bin Avoki!</b>';
 $('#nav').hidden=true;$('#app').style.padding=0;
 $('#app').innerHTML=`<section class="start">${scene()}<div class="w"><svg class="funk" viewBox="-64 -64 128 128" aria-hidden="true">${rakete(0,0,62,'#ffd9a0',0)}</svg><h1>Avoki</h1><p class="unt">Deine Trainerin für jedes Alter: Kraft, Laufen, Gehen, Dehnen und Essen.</p>${AVO.sagt('wink',`<p>${g}</p><p>${jahr()} machen wir dich fit, Schritt für Schritt.</p>`)}<div class="un">${!alone()&&ios()?'<button class="btn zwei" style="background:#0f1a33d9;color:#fff" data-a="install">Zuerst auf den Startbildschirm legen</button>':''}<button class="btn weiss" data-a="los">Meinen Plan erstellen</button><p style="text-align:center;margin:0;font-size:.92rem">Kostenlos, ohne Konto, ohne Werbung</p><button data-a="wieder" style="min-height:44px;text-align:center;font-weight:600;text-decoration:underline">Ich habe eine Sicherung</button></div></div></section>`}

// ---------- Reiter
// Aufgeklapptes bleibt offen, wenn dieselbe Ansicht neu gezeichnet wird
const kopfT=d=>d.querySelector('summary')?.textContent,offen=e=>new Set([...e.querySelectorAll('details[open]')].map(kopfT)),klapp=(e,s)=>{if(s.size)for(const d of e.querySelectorAll('details'))if(s.has(kopfT(d)))d.open=true};
const TABS=[['heute','Heute'],['plan','Plan'],['essen','Essen'],['erfolge','Erfolge']];
function go(t){tab=t;$('#toast').className='';try{history.replaceState(history.state,'','#'+t)}catch{}render();scrollTo(0,0)}
function render(){
 const tc=$('meta[name=theme-color]');tc.content='#c0392b';
 if(O)return FRG.ask();if(!S.p)return welcome();ensure();$('#app').style.padding='';
 $('#nav').hidden=false;$('#nav').innerHTML=`<div>${TABS.map(t=>`<button class="tab" data-a="tab" data-v="${t[0]}" ${tab===t[0]||(tab==='ueben'&&t[0]==='plan')?'aria-current="page"':''}>${ic(t[0])}${t[1]}</button>`).join('')}</div>`;
 const ap=$('#app'),of=render.t===tab?offen(ap):new Set();render.t=tab;ap.innerHTML={heute:HEUTE.sicht,plan:vPlan,essen:TGB.vEssen,ueben:vUeben,erfolge:vErf}[tab]();klapp(ap,of);
 if($('.held.gut'))tc.content='#1f7a4a';MASS.malen()}
const avkn=`<button class="ib avkn" data-a="avoki" aria-label="Avoki um Hilfe fragen">${AVO.kopf()}</button>`;
const head=t=>`<div class="w top"><h1 style="flex:1">${t}</h1>${avkn}<button class="ib" data-a="einst" aria-label="Einstellungen">${ic('zahn')}</button></div>`;
function oval(){
 const s=S.plan.ses.filter(x=>!x.skip),n=s.length||1,d=s.filter(isDone).length;
 const rr=(i,c,w,x='')=>`<rect x="${10+i}" y="${10+i}" width="${380-2*i}" height="${276-2*i}" rx="${138-i}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
 let seg='';for(let i=0;i<n;i++)seg+=rr(13,i<d?'#fff':'#ffffff38',14,`pathLength="${n*100}" stroke-dasharray="${n>1?90:100} ${n*100-(n>1?90:100)}" stroke-dashoffset="${-(i*100+5)}" ${''}`);
 return`<svg viewBox="0 0 400 296" aria-hidden="true"><rect x="0" y="0" width="400" height="296" rx="148" fill="var(--bahn2)"/>${rr(0,'#ffffffb0',2)}${rr(26,'#ffffffb0',2)}<rect x="40" y="40" width="320" height="216" rx="108" fill="var(--gras)"/><path d="M200 40V256" stroke="var(--gras2)" stroke-width="80" opacity=".5"/>${rr(30,'#fff',3)}${seg}</svg>`}
// Immer nur ein Hinweis auf einmal, damit die Startseite ruhig bleibt
function hinweis(){
 if(S.p.health&&!S.log.length)return'<div class="info"><p>Denk an die ärztliche Freigabe, bevor du startest.</p></div>';
 if(!alone()&&!S.set.inst)return`<div class="info g"><div style="flex:1"><p><b>Leg Avoki auf deinen Startbildschirm.</b> Dann öffnet sie sich wie jede andere App und deine Daten bleiben sicher gespeichert.</p><button class="lk" data-a="install">So geht es</button></div><button class="ib" style="margin:-8px -10px 0 0" data-a="instweg" aria-label="Hinweis schließen">${ic('zu')}</button></div>`;
 const q=S.pausen[S.pausen.length-1];return q&&today()<addD(q[1],14)?'':CHECK.hinweis()/* nach einer Krankheit kein Fitness-Check */}
const tipps=()=>TIPPS.filter(t=>(S.p.diet==='vegan'||!t.includes('veganer'))&&(PLAN.arten(S.p).includes('lauf')||!/^(Lauf so|Gute Laufschuhe|Iss zwei bis drei)/.test(t)));
const mehrArt=()=>Object.keys(PLAN.KN).filter(k=>PLAN.darf(k,S.p)&&(k!=='bal'||PLAN.alltag(S.p))&&(k!=='ath'||S.p.goal==='sport'||S.p.types.includes('ath')));
function vPlan(){
 const t=wd(),w=S.step%4,N=['Einstieg','Aufbau','Spitze','Erholung'];
 const rows=TAG.map((n,i)=>{const L=S.plan.ses.filter(s=>s.day===i&&(!s.skip||isDone(s)));const r=L.map(s=>{const d=isDone(s);return`<li class="${i===t?'heute':''}${d?' gut':''}"><button data-a="ses" data-v="${s.id}"><span class="tg">${TG[i]}</span><span><b>${s.title}</b><small>${s.min} Min.${ortT(s)}, ${sub(s)}</small></span>${d?'<span class="box an" role="img" aria-label="Erledigt"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>':`<span class="ib" style="margin-right:-10px">${ic('vor')}</span>`}</button></li>`}).join('');return r||`<li class="${i===t?'heute':''}"><div class="leer"><span class="tg">${TG[i]}</span><span>${HILFE.ruht(addD(S.plan.wk,i))||S.plan.ses.some(s=>s.day===i&&s.skip==='p')?'Pause':S.plan.ses.some(s=>s.day===i&&s.skip)?(TRN().length?'Vor der Änderung':'Vor deinem Start'):'Ruhetag'}</span></div></li>`}).join('');
 const nx=PLAN.week(S.p,HILFE.ruht(addD(S.plan.wk,6))?leicht(S.step):S.step+1,S.adj),nL=nx.ses.filter(s=>!HILFE.ruht(addD(S.plan.wk,7+s.day)));
 return`${head('Dein Plan')}<div class="w"><p class="dim">${dat(S.plan.wk)} bis ${dat(addD(S.plan.wk,6))}, Trainingswoche ${S.step+1}</p><ul class="bahn">${rows}</ul>
 ${HILFE.ruht()?'':`<h2>Lust auf mehr?</h2><div class="chips">${mehrArt().map(k=>`<button class="chip" data-a="extra" data-v="${k}">${PLAN.KN[k]}</button>`).join('')}</div>`}
 <div class="mehr"><button data-a="tab" data-v="ueben"><b>Alle Übungen ansehen</b>${ic('vor')}</button><button data-a="edit" data-v="days"><b>Trainingstage ändern</b>${ic('vor')}</button>
 <details><summary><b>Warum dieser Plan?</b>${ic('vor')}</summary>${FRG.why(S.p).map(x=>`<div style="padding:8px 0"><h3 style="margin-bottom:4px">${x[0]}</h3><p style="margin:0">${x[1]}</p></div>`).join('')}</details>
 <details><summary><b>So entwickelt sich dein Plan</b>${ic('vor')}</summary><div class="block" style="margin-top:8px">${N.map((n,i)=>`<div class="${i===w?'jetzt':''}"><i style="height:${[44,62,80,30][i]}px"></i>${n}</div>`).join('')}</div><p class="dim" style="margin-top:12px">${['Technik lernen und Rhythmus finden.','Etwas mehr Wiederholungen und längere Einheiten.','Deine stärkste Woche in diesem Block.','Leichter trainieren, damit der Körper aufholt.'][w]} Eine Trainingswoche zählt, wenn du mindestens die Hälfte schaffst.</p></details>
 <details><summary><b>Nächste Woche</b>${ic('vor')}</summary>${nL.length?'':'<p>Da machen wir noch Pause.</p>'}<ul class="bahn">${nL.map(s=>`<li><div><span class="tg">${TG[s.day]}</span><span><b>${s.title}</b><small>${s.min} Min.${ortT(s)}, ${sub(s)}</small></span></div></li>`).join('')}</ul></details>
 <details><summary><b>Erinnerung im Kalender</b>${ic('vor')}</summary><label class="fe" style="margin:4px 0 0"><span>Meine Trainingszeit</span><input class="in" type="time" id="zeit" value="${S.set.zeit}"></label><button class="btn zwei" style="margin:12px 0 0" data-a="ics">In meinen Kalender eintragen</button>${kalT('stell dir lieber einen Wecker.')}</details></div></div>`}

// ---------- Übungen
const pHeim=()=>PLAN.at(S.p,'heim'),pGym=()=>PLAN.at(S.p,'gym');
// Profil mit den Geräten, die für diese Übung in Frage kommen
const pFuer=id=>S.p.ort==='gym'||(S.p.ort==='mix'&&/gym|lh/.test(UEB[id].g))?pGym():pHeim();
const FI={alle:['Alle',()=>1],mein:['Mit meinen Sachen',e=>e.g&&PLAN.mit(e,pHeim()).length,()=>S.p.ort!=='gym'&&S.p.gear.length],gym:['Im Studio',e=>e.g&&PLAN.mit(e,pGym()).length,()=>S.p.ort!=='heim'],ohne:['Ohne Geräte',e=>!e.g],bal:['Gleichgewicht',e=>e.m==='bal'||e.id==='einbeinwaden'],sanft:['Sanft und am Stuhl',e=>e.al],bein:['Beine und Po',e=>['squat','lunge','hinge','calf','bein','sprung'].includes(e.m)],druck:['Drücken',e=>['push','pushv'].includes(e.m)||e.id==='dips'],zug:['Ziehen',e=>['pull','pullv'].includes(e.m)||/curl/.test(e.id)],rumpf:['Bauch und Rumpf',e=>e.m==='core'],kreis:['Kreislauf',e=>e.m==='cardio'],dehn:['Dehnen',e=>e.m==='mob']};
const kach=()=>{const q=such.toLowerCase(),L=Object.values(UEB).filter(e=>FI[filt][1](e)&&(!q||(e.n+' '+e.mu).toLowerCase().includes(q)));return L.map(e=>`<button class="kach" data-a="ueb" data-v="${e.id}">${FIG.svg(e.id)}<b>${e.n}</b><small>${e.mu}</small></button>`).join('')||'<p>Nichts gefunden. Versuch es mit einem anderen Wort.</p>'};
const vUeben=()=>`<div class="w top"><button class="ib" style="margin-left:-12px" data-a="tab" data-v="plan" aria-label="Zurück zum Plan">${ic('zur')}</button><h1 style="flex:1">Übungen</h1>${avkn}</div><div class="w"><input class="in" type="search" id="such" placeholder="Suchen, zum Beispiel Rücken" aria-label="Übungen suchen" value="${esc(such)}"><div class="chips quer">${Object.entries(FI).filter(([,f])=>!f[2]||f[2]()).map(([k,f])=>`<button class="chip" style="flex:none" data-a="filt" data-v="${k}" aria-pressed="${filt===k}">${f[0]}</button>`).join('')}</div><div class="kacheln" id="kach">${kach()}</div></div>`;

// ---------- Erfolge
const ABZ=()=>{const L=TRN(),G=S.log,km=G.reduce((a,l)=>a+(l.km||0),0),min=G.reduce((a,l)=>a+l.min,0),st=maxStreak(),lk=Math.max(0,...G.map(l=>l.km||0)),wt=Object.values(S.water).filter(v=>v>=6).length,T=S.p?PLAN.arten(S.p):[],la=T.includes('lauf'),C=S.check,c0=C[0],c1=C[C.length-1],tb=Object.keys(S.tb).length;
 return[['Erster Schritt','1',L.length>=1],['5 Einheiten','5',L.length>=5],['10 Einheiten','10',L.length>=10],['25 Einheiten','25',L.length>=25],['50 Einheiten','50',L.length>=50],['100 Einheiten','100',L.length>=100],['3 Wochen in Folge','3W',st>=3],['8 Wochen in Folge','8W',st>=8],['5 km am Stück','5K',lk>=5,la],['10 km am Stück','10K',lk>=10,la],['42 km gesamt','42',km>=42,la||T.includes('geh')],['10 Stunden Bewegung','10h',min>=600],['Erster Fitness-Check','Fit',C.length>=1],['Im Fitness-Check besser','+',C.length>1&&Object.keys(CHECK.T).some(k=>c0[k]!=null&&c1[k]>c0[k])],['7 Tage genug getrunken','H₂O',wt>=7],['7 Tage Tagebuch','7T',tb>=7,TGB.an()],...[[1,'Erstes Mal gefastet','F'],[7,'7-mal gefastet','7F'],[30,'30-mal gefastet','30F']].map(x=>[x[1],x[2],FAST.zahl()>=x[0],FAST.an()]),['Neustart halb geschafft','15',Object.keys(S.neu.done).length>=15],['Neujahr trainiert','1.1.',G.some(l=>l.d.endsWith('-01-01'))]].filter(a=>a[2]||a[3]!==false)};
const maxStreak=()=>{const W=[...new Set(S.log.map(l=>PLAN.monday(new Date(l.d+'T12:00'))))].sort();let m=0,c=0,p='';for(const w of W){c=p&&addD(p,7)===w?c+1:1;m=Math.max(m,c);p=w}return m};
const medal=a=>`<div class="${a[2]?'':'zu'}"><svg viewBox="0 0 66 66" aria-hidden="true"><path d="M20 4l-6 26M46 4l6 26" stroke="${a[2]?'var(--bahn)':'var(--line)'}" stroke-width="11"/><circle cx="33" cy="40" r="23" fill="${a[2]?'var(--gras)':'var(--pane)'}" stroke="${a[2]?'var(--bg)':'var(--line)'}" stroke-width="2.500"/><text x="33" y="48" text-anchor="middle" font-family="BC,sans-serif" font-weight="700" font-size="${a[1].length>2?19:24}" fill="${a[2]?'#fff':'var(--dim)'}">${a[1]}</text></svg>${a[0]}${a[2]?'':'<br><small>offen</small>'}</div>`;
const logz=l=>`<li><button data-a="logd" data-v="${l.t}"><span style="line-height:1.1"><b>${dat(l.d,{day:'numeric'})}.</b><small>${dat(l.d,{month:'short'})}</small></span><span><b>${esc(l.title)}</b><small>${l.min} Min.${l.km?', '+num(l.km,2)+' km':''}${l.fb!=null?', '+['zu schwer','genau richtig','zu leicht'][l.fb+1]:''}</small></span><span class="ib">${ic('vor')}</span></button></li>`;
const gewL=()=>[...S.w].sort((a,b)=>a.d<b.d?-1:1);
// Abnehmen in Etappen: jede neue beginnt dort, wo die vorige geschafft ist
function etappe(){const w=gewL();if(!w.length||PLAN.zielG(S.p)!=='ab')return null;let st=w[0].kg,n=1,E;while((E=PLAN.etappe(S.p,st))&&S.p.kg<=E.ziel&&n<15){st=E.ziel;n++}return E?{...E,n}:n>1?{n,fertig:1}:null}
function etappeT(){const E=etappe();if(!E)return'';if(E.fertig)return'<div class="info g"><p><b>Alle Etappen geschafft.</b> Ab jetzt geht es ums Halten. Ändere dein Ziel in den Einstellungen.</p></div>';const w=Math.max(0,Math.min(1,(E.start-S.p.kg)/(E.start-E.ziel)));
 return`<p style="margin:14px 0 8px"><b style="font-weight:600">${E.n===1?'Dein erstes Ziel':`Etappe ${E.n}`}: ${num(E.ziel)} kg.</b> ${E.n>1?`${E.n-1===1?'Eine Etappe':`${E.n-1} Etappen`} hast du schon geschafft. `:''}Noch ${num(S.p.kg-E.ziel)} kg.</p><div class="balk" role="img" aria-label="${Math.round(w*100)} Prozent der Etappe geschafft"><i style="width:${w*100}%"></i></div>`}
function vErf(){
 const AB=ABZ(),zuA=AB.filter(a=>!a[2]),L=S.log,E=TRN(),km=L.reduce((a,l)=>a+(l.km||0),0),min=L.reduce((a,l)=>a+l.min,0),m0=PLAN.monday(),B=PLAN.BMI(S.p);
 const W=Array.from({length:8},(_,i)=>{const k=addD(m0,(i-7)*7);return[k,L.filter(l=>l.d>=k&&l.d<addD(k,7)).reduce((a,l)=>a+l.min,0)]}),mx=Math.max(60,...W.map(w=>w[1]));
 const li=Object.entries(S.lift).filter(l=>l[1].best&&UEB[l[0]]);
 return`${head('Erfolge')}<div class="w"><div class="werte" style="grid-template-columns:repeat(${km?4:3},1fr);margin:6px 0 4px"><div><b style="font-size:2.36rem">${E.length}</b>${E.length===1?'Einheit':'Einheiten'}</div><div><b style="font-size:2.36rem">${min>=600?num(min/60,0)+' h':min}</b>${min>=600?'Bewegung':'Minuten'}</div>${km?`<div><b style="font-size:2.36rem">${num(km,km<100?1:0)}</b>Kilometer</div>`:''}<div><b style="font-size:2.36rem">${streak()}</b>Wochen in Folge</div></div>
 <h2>Minuten pro Woche</h2><div class="saeul">${W.map((w,i)=>`<div class="${i===7?'jetzt':''}">${w[1]||''}<i style="height:${w[1]/mx*72}%"></i>${i===7?'jetzt':dat(w[0],{day:'numeric',month:'numeric'})}</div>`).join('')}</div>${L.length?'':'<p class="dim" style="margin-top:12px">Nach deiner ersten Einheit wächst hier der erste Balken.</p>'}
 ${MASS.erf()}${B.t&&!S.p.preg?`<p class="dim" style="margin-top:10px">Dein BMI ist ${num(B.b)} und liegt ${B.t}.</p>`:''}
 ${MASS.erfM()}
 ${FAST.erf()}
 ${CHECK.karte()}
 ${li.length?`<h2>Deine Bestwerte</h2><table>${li.map(([k,v])=>`<tr><td>${UEB[k].n}</td><td><b>${num(v.best)} kg</b></td></tr>`).join('')}</table>`:''}
 <h2>Abzeichen</h2><div class="abz">${[...AB.filter(a=>a[2]),...zuA.slice(0,3)].map(medal).join('')}</div>
 <h2>Trainingstagebuch</h2>${L.length?`<p class="dim">Tipp auf einen Eintrag, um ihn zu ändern oder zu löschen.</p><ul class="bahn">${[...L].reverse().slice(0,5).map(logz).join('')}</ul>`:'<p class="dim">Hier steht bald alles, was du geschafft hast.</p>'}
 <div class="mehr">${L.length>5?`<details><summary><b>Ältere Einheiten</b>${ic('vor')}</summary><ul class="bahn">${[...L].reverse().slice(5,60).map(logz).join('')}</ul></details>`:''}${zuA.length>3?`<details><summary><b>Alle offenen Abzeichen</b>${ic('vor')}</summary><div class="abz" style="margin:12px 0">${zuA.slice(3).map(medal).join('')}</div></details>`:''}${MASS.knopfM()}<button data-a="sichern"><b>Daten sichern oder mitnehmen</b>${ic('vor')}</button></div></div>`}
const weight=kg=>MASS.setz('kg',today(),kg);

// ---------- Überlagerungen
// Was hinter der obersten Ebene liegt, ist auch für Tastatur und Vorleser gesperrt
const ebene=()=>{const d=$('#dlg'),p=$('#player')||$('#tour'),o=ovs.length;document.body.classList.toggle('dl',!!d);for(const[q,v]of[['#app',d||p||o],['#nav',d||p||o],['#ov',d||p],['#player',d]]){const e=$(q);if(e)e.inert=!!v}};
function sheet(fn){$('#toast').className='';ovs.push(fn);try{history.pushState({ov:ovs.length},'')}catch{}paint()}
function paint(){const f=ovs[ovs.length-1];if(!f?.st?.scan)SCAN.stop();if(paint.f!==f)STIMME.still();document.body.classList.toggle('zu',!!f);const o=$('#ov');ebene();if(!f){paint.f=null;o.innerHTML='';return}const y=o.firstElementChild?.scrollTop||0,same=paint.f===f,of=same?offen(o):new Set();paint.f=f;const r=f();o.innerHTML=`<div class="sh" role="dialog" aria-modal="true" tabindex="-1"><div class="w"><div class="top shk">${ovs.length>1?`<button class="ib" data-a="zu" aria-label="Zurück">${ic('zur')}</button>`:''}<h1>${r[0]}</h1>${f.st?.kopf?.()||''}${ovs.length>1?'':`<button class="ib" data-a="zu" aria-label="Schließen">${ic('zu')}</button>`}</div>${r[1]}</div></div>`;klapp(o,of);MASS.malen();o.firstElementChild.scrollTop=same?y:0;if(!same)o.firstElementChild.focus({preventScroll:true})}
const popped=()=>{ovs.pop();if(!ovs.some(o=>o.st?.gid))TGB.leeren();paint.f=null;paint();if(!ovs.length&&S.p&&!O){const y=scrollY;render();scrollTo(0,y)}};
function close(){if(!ovs.length)return;let st;try{st=history.state?.ov}catch{}if(st)history.back();else popped()}
function closeAll(){const n=ovs.length;ovs=[];TGB.leeren();paint();if(n)try{if(history.state?.ov){closeAll.skip=1;history.go(-n)}}catch{}}
// Nach closeAll() zeigt die Adresse noch auf den alten Reiter: an den gewählten anpassen, sonst springt die App zurück
addEventListener('popstate',()=>{if(closeAll.skip){closeAll.skip=0;if(S.p&&!O)try{history.replaceState(history.state,'','#'+tab)}catch{}return}if($('#player')){try{history.pushState({ov:1},'')}catch{}return A.plzu()}if(ovs.length)popped()});
const dlg=(h,b)=>{const d=document.createElement('div');d.className='dlg';d.id='dlg';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');d.innerHTML=`<div><h2 style="margin:0">${h}</h2>${b}</div>`;$('#dlg')?.remove();document.body.append(d);ebene();(d.querySelector('.btn')||d.querySelector('button'))?.focus({preventScroll:true})};
const undlg=()=>{$('#dlg')?.remove();ebene()};
const ses=id=>S.plan.ses.find(s=>s.id===id)||X[id];const X={};
// Festhalten bei Übungen für den sicheren Stand, von beiden Händen bis frei
const HT=['Halte dich mit beiden Händen fest.','Halte dich mit einer Hand fest.','Berühr die Küchenzeile nur mit den Fingerspitzen.','Ohne Festhalten. Bleib aber nah an der Küchenzeile.'],HS=['mit beiden Händen festhalten','mit einer Hand festhalten','nur Fingerspitzen','ohne Festhalten'];
const HI=`<div class="info g">${AVO.kopf('ernst')}<p>Stell dich an die Küchenzeile oder an einen schweren Tisch, damit du dich jederzeit festhalten kannst. Trag feste Schuhe. Ein leichter Stuhl oder eine offene Tür gibt nach.</p></div>`;
const zt=s=>s<120?s+' Sek.':num(s/60)+' Min.';
const what=(x,s)=>(s.rounds?`${x.s} Sek., ${x.rest} Sek. Pause`:(x.sets?x.sets+' × ':'')+(x.r||zt(x.s))+(UEB[x.id].side?' je Seite':''))+(x.halt!=null?', '+HS[x.halt]:'');
const uz=(x,s,i)=>{const e=UEB[x.id];return`<div class="ueb"><button data-a="ueb" data-v="${x.id}" aria-label="${e.n} ansehen">${FIG.svg(x.id)}</button><button data-a="ueb" data-v="${x.id}"><b>${e.n}</b><small>${what(x,s)}</small></button>${i!=null&&!isDone(s)?`<button class="ib" data-a="swap" data-v="${s.id}|${i}" aria-label="${e.n} austauschen">${ic('tausch')}</button>`:'<span></span>'}</div>`};
const ROT=['lauf','schnell','sprint','zueg'];
const erl=l=>`<div class="info g"><div style="flex:1">${hG('Geschafft',1)}<p>${dat(l.d,{weekday:'long',day:'numeric',month:'long'})}, ${l.min}&nbsp;Min.${l.km?`, ${num(l.km,2)}&nbsp;km`:''}${TGB.kc()?`, ${num(PLAN.burn(l,S.p.kg),0)}&nbsp;kcal`:''}</p><div class="zwei"><button class="lk" data-a="logd" data-v="${l.t}">Ändern</button><button class="lk" data-a="logweg" data-v="${l.t}">Löschen</button></div></div></div>`;
function vSes(id){return()=>{const s=ses(id),d=isDone(s),p=S.p,W=s.kind==='geh';let b='';
 if(s.seg){const tot=s.seg.reduce((a,x)=>a+x.s,0),hr=PLAN.hr(p),H={warm:42,geh:46,aus:34,trab:50,lauf:78,schnell:100,sprint:100,locker:40,zueg:76,lo:40};
  b=`${s.seg.length>3?`<div class="prof" aria-hidden="true">${s.seg.map(x=>`<i style="flex:${x.s/tot} 1 0;height:${H[x.t]}%;background:var(${ROT.includes(x.t)?'--bahn':'--gras'})"></i>`).join('')}</div><p class="dim">Rot ist ${W?'zügig gehen':s.title==='Sprints'?'schnell laufen':'laufen'}, grün ist ${W?'locker gehen':'gehen oder erholen'}.</p>`:''}<table>${runs(s).map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')}</table><div class="info g" style="margin-top:16px"><p>${W?'Zügig heißt: Du kannst noch reden, aber nicht mehr singen. Trag feste Schuhe und mach Pause, wann immer du eine brauchst.':s.title==='Sprints'?'Lauf schnell und locker, aber nicht mit letzter Kraft. Dazwischen gehst du, bis du wieder ruhig atmest.':s.title==='Intervalle'?'Zügig heißt: Du kannst nur noch kurze Sätze sprechen, sprintest aber nicht.':`Lauf so, dass du dich unterhalten kannst. Das sind bei dir etwa ${hr[0]} bis ${hr[1]} Schläge pro Minute.`}</p></div><p class="dim">Kilometer und Tempo misst dein Handy über GPS, eine Uhr brauchst du nicht. Nimm es mit und lass den Bildschirm an.</p>`}
 else b=(s.rounds?`<p>${s.rounds} Runden mit 45 Sekunden Pause dazwischen.</p>`:s.mr>1?`<p>${s.mr} Runden, ganz ohne Eile.</p>`:'')+s.main.map((x,i)=>uz(x,s,i)).join('');
 const teil=(t,L,x='')=>L?.length?`<h2>${t}</h2>${x}${L.map(q=>uz(q,s)).join('')}`:'',bal=teil('Gleichgewicht',s.bal,HI),eig=s.warm.length||s.bal?.length;
 return[s.title,`<p class="dim">${s.min} Minuten${s.ort&&p.ort!=='heim'?(s.ort==='gym'?' im Studio':' zu Hause'):''}, ${sub(s)}</p>${s.ort&&p.ort!=='heim'&&!d?`<p style="margin:-6px 0 0"><button class="lk" data-a="ortw" data-v="${s.id}">${ic('tausch')}Heute doch ${s.ort==='gym'?'zu Hause':'im Studio'}</button></p>`:''}${d?S.log.filter(l=>l.sid===s.id).map(erl).join(''):''}${s.kind==='bal'?HI:''}${teil('Aufwärmen',s.warm)}${s.seg?'':bal}${eig&&!s.seg?'<h2>Training</h2>':''}${b}${s.seg?bal:''}${teil('Abkühlen',s.cool)}${!d&&!s.extra?`<h2>Auf einen anderen Tag legen</h2><div class="chips tage">${TG.map((t,i)=>`<button class="chip" data-a="move" data-v="${s.id}|${i}" aria-pressed="${s.day===i}" ${i<wd()?'disabled style="opacity:.4"':''} aria-label="${TAG[i]}">${t}</button>`).join('')}</div>`:''}<div class="fuss">${d?'<button class="btn gr" data-a="start" data-v="'+s.id+'">Noch einmal machen</button>':`<button class="btn" data-a="start" data-v="${s.id}">Training starten</button><p style="text-align:center;margin:6px 0 0"><button class="lk" data-a="abhak" data-v="${s.id}">Schon ohne App gemacht</button></p>`}</div>`]}}
const runs=s=>{const seg=s.seg,W=s.kind==='geh',N={warm:s.title==='Sprints'?'Warm laufen':'Warm gehen',geh:'Zügig gehen',lauf:'Laufen',schnell:'Zügig laufen',trab:'Traben',sprint:'Schnell laufen',locker:'Locker losgehen',zueg:'Zügig gehen',lo:'Locker gehen',aus:W?'Langsam ausgehen':'Auslaufen'},m=zt,o=[],c=seg.slice(1,-1);o.push([N[seg[0].t],m(seg[0].s)]);if(c.length>2){o.push([`${c.filter(x=>x.t===c[0].t).length} × ${N[c[0].t]}`,m(c[0].s)]);o.push([`Dazwischen ${N[c[1].t].toLowerCase()}`,m(c[1].s)])}else c.forEach(x=>o.push([N[x.t],m(x.s)]));o.push([N.aus,m(seg[seg.length-1].s)]);return o};
const GN={'':'Ohne Geräte',kh:'Kurzhanteln',kb:'Kettlebell',lh:'Langhantel',band:'Widerstandsband',stange:'Klimmzugstange',trx:'Schlingentrainer',seil:'Springseil',ball:'Gymnastikball',gym:'Fitnessstudio'},gn=e=>e.g.split('|').map(g=>GN[g]).join(' oder ');
const SW=['leicht','mittel','anspruchsvoll','schwer'];
// Häufiger Fehler: Avoki bessert ihn aus. Ohne Bilder bleibt der Hinweis als Text
const paarT=id=>AVO.besser(id)||AVO.sagt('zeig',`<p><b>Falsch:</b> ${UEB[id].x}</p><p><b>Richtig:</b> ${RAT[id]}</p>`);
const wegT=id=>`<ol class="sch">${UEB[id].c.map(c=>`<li><span>${c}</span></li>`).join('')}</ol>`;
const vUeb=id=>()=>{const e=UEB[id],l=PLAN.alt(pFuer(id),id).filter(x=>x.d<e.d||(e.d===0&&x.al&&!e.al)).slice(0,3);return[e.n,`<p style="margin:-4px 0 14px"><b>${e.mu}</b><br><span class="dim">${gn(e)}, ${SW[e.d]}</span></p><div class="fbig">${AVO.szene(id,'zeig','w')}</div>${AVO.sagt('',`<h3>So geht es</h3>${wegT(id)}${liesB(id)}`,{s:'ob'})}<h2>Häufiger Fehler</h2>${paarT(id)}${e.h||e.m==='bal'?HI:''}${l.length?`<h2>Zu schwer?</h2><div class="chips">${l.map(x=>`<button class="chip" data-a="ueb" data-v="${x.id}">${x.n}</button>`).join('')}</div>`:''}<p class="dim" style="margin:24px 0">Bei stechendem Schmerz sofort aufhören.</p>`]};
// Avoki liest vor, was in der Liste mit den Schritten daneben steht
// Avokis Stimme für diese Einheiten schon holen, damit sie beim Start und ohne Netz da ist
const holS=(...L)=>{if(S.set.voice)STIMME.vorab(L.filter(Boolean).flatMap(s=>STIMME.dateien(s)))};
const liesB=id=>STIMME.kann?`<button class="lk" data-a="lies" data-v="${id}">${ic('laut')}<span>Vorlesen</span></button>`:'';
const vSwap=(sid,i)=>()=>{const s=ses(sid),x=s.main[i],L=PLAN.alt(PLAN.at(S.p,s.ort),x.id).filter(e=>s.rounds?e.u==='s'||e.m==='cardio':1).filter(e=>!s.main.some(m=>m.id===e.id)).slice(0,14);return['Übung tauschen',`<p>Statt <b style="font-weight:600">${UEB[x.id].n}</b>. Deine Wahl gilt auch für die nächsten Wochen.</p>${L.map(e=>`<button class="ueb" data-a="swapto" data-v="${sid}|${i}|${e.id}">${FIG.svg(e.id)}<span><b>${e.n}</b><small>${e.mu}, ${SW[e.d]}</small></span><span></span></button>`).join('')||'<p>Dafür gibt es gerade keine passende Alternative.</p>'}`]};
const vEinst=()=>{const p=S.p,F=PLAN.food(p),T=(k,n,s)=>`<button class="hak ${S.set[k]?'an':''}" data-a="${k==='gross'?'gross':'setz'}" data-v="${k}" aria-pressed="${!!S.set[k]}">${HK}<span><b style="font-weight:600">${n}</b><br><small>${s}</small></span></button>`,Z=(a,v,n)=>`<button class="ueb zl1" data-a="${a}" data-v="${v}"><b>${n}</b><span class="ib">${ic('vor')}</span></button>`;
 return['Einstellungen',`${T('gross','Große Schrift','Alles ist größer und leichter zu lesen')}${T('voice','Sprachansagen',`Sagt Übungen, Pausen und Laufteile an${FAST.an()?' und macht dir beim Fasten Mut':''}`)}${T('beep','Signaltöne','Piept in den letzten drei Sekunden')}
 <h2>Wer macht die Übungen vor?</h2><div class="chips">${[['w','Frau'],['m','Mann']].map(q=>`<button class="chip" data-a="vor" data-v="${q[0]}" aria-pressed="${vorm()===q[0]}">${q[1]}</button>`).join('')}</div>
 ${S.set.voice?`<h2>Wer sagt die Übungen an?</h2><div class="chips">${[['avoki','Avoki'],['handy','Stimme vom Handy']].map(q=>`<button class="chip" data-a="stimme" data-v="${q[0]}" aria-pressed="${(S.set.stimme||'avoki')===q[0]}">${q[1]}</button>`).join('')}</div><p class="dim" style="margin:10px 0 0">Tipp auf eine Stimme, dann hörst du sie.${ios()?' Hörst du nichts, schalte den Lautlos-Modus aus.':''}</p>`:''}
 <h2>Hilfe</h2>${Z('avoki','','Avoki fragen')}${Z('tour','','Rundgang durch die App')}
 <h2>Startseite</h2>${Z('anp','','Bereiche verschieben und ausblenden')}
 <h2>Essen und Trinken</h2>${F.young?'':`<p style="font-weight:600;margin-bottom:8px">Tagebuch fürs Essen</p><div class="chips" style="margin-bottom:10px">${[['mz','Nach Mahlzeiten'],['liste','Als Liste'],['nein','Aus']].map(q=>`<button class="chip" data-a="tbart" data-v="${q[0]}" aria-pressed="${(p.tb||'nein')===q[0]}">${q[1]}</button>`).join('')}</div>${TGB.an()?'':T('kcal','Kalorien bei Rezepten anzeigen','Ausschalten, wenn dich Zahlen stressen')}`}${Z('ziel','',F.young?'Mein Tagesziel':'Tagesziel und Makros')}${Z('glasw','','Wasser: Glas oder Flasche')}${FAST.darf()?Z('fast','','Intervallfasten'):''}
 <h2>Gesundheit</h2>${Z('wgtag','','Wiegetag')}${Z('mbneu','','Körper abmessen')}${Z('med','','Medikamente und Erinnerung')}${Z('sup','','Supplemente')}
 <h2>Mein Profil</h2>${[['name','Name'],['body','Alter, Größe, Gewicht, Alltag'],['goal','Ziel'],['types','Trainingsarten'],['ort','Trainingsort und Geräte'],['days','Tage und Dauer'],['fit','Fitnesslevel'],['limits','Empfindliche Stellen'],['health','Gesundheit'],['diet','Ernährung']].filter(x=>x[0]!=='ort'||FRG.str(p)).map(x=>Z('edit',...x)).join('')}${Object.keys(p.swap||{}).length?'<button class="lk" data-a="swapweg">Getauschte Übungen zurücksetzen</button>':''}
 <h2>Verschenken</h2><p>Schick jemandem die App mit eigenem Namen auf der Startseite.</p><button class="btn gr" data-a="schenk">Geschenklink erstellen</button>
 <h2>Meine Daten</h2><p>Alles liegt nur auf diesem Gerät. Sichere es, bevor du das Handy wechselst.</p><button class="btn zwei" data-a="sichern">Sichern oder wiederherstellen</button><p style="margin:14px 0 0"><button class="lk" data-a="loesch">Alles löschen und neu beginnen</button></p>
 <div class="mehr"><details><summary><b>Datenschutz</b>${ic('vor')}</summary><p>Es gibt kein Konto, keine Werbung und keine Auswertung. GPS und Kamera nutzt nur dieses Gerät. Deine Strecke wird nicht gespeichert. Fotos von Produkten, Medikamente und alles andere bleiben auf diesem Gerät. Suchst du ein Markenprodukt oder scannst du einen Strichcode, geht nur das Suchwort oder die Zahl an die freie Datenbank Open Food Facts.</p></details>
 <details style="margin-bottom:34px"><summary><b>Quellen</b>${ic('vor')}</summary><p>Avoki ersetzt keine ärztliche Beratung. Angelehnt an:</p><p class="dim">Bewegung: Empfehlungen der WHO. Kraft und Balance: Otago-Programm. Athletik: FIFA 11+. Abnehmen: S3-Leitlinie Adipositas und Leitlinie Ernährung im Alter (ESPEN). Fitness-Check: Tests der US-Gesundheitsbehörde CDC, Einbeinstand nach Springer 2007. Bauchumfang: WHO und AOK. Ungewollter Gewichtsverlust: GLIM-Kriterien (ESPEN). Energiebedarf: Formel von Mifflin und St Jeor. Eiweiß: Deutsche Gesellschaft für Ernährung. Kalorien beim Sport: Compendium of Physical Activities. Pause nach Krankheit: AOK, Barmer und Deutsche Herzstiftung. Intervallfasten: Auswertung von 99 Studien (BMJ 2025), Deutsche Gesellschaft für Ernährung, Bundeszentrum für Ernährung. Nährwerte: Max Rubner-Institut (2025), <a href="https://www.blsdb.de" target="_blank" rel="noopener">Bundeslebensmittelschlüssel</a>, Version 4.0 (Auswahl, Namen vereinfacht, Werte gerundet), bei einigen Gerichten übliche Richtwerte. Markenprodukte: <a href="https://at.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL). Strichcode-Leser: zxing-wasm. Avokis Stimme ist künstlich erzeugt, mit vidIQ (Stimme „Lea“).</p></details></div>`]};
const vSchenk=()=>['Avoki verschenken',`${AVO.sagt('wink','<p>Schreib auf, für wen ich bin. Dann begrüße ich die Person mit Namen und Feuerwerk.</p>')}<div style="height:14px"></div><label class="fe"><span>Für wen?</span><input class="in" id="g-f" maxlength="24" autocomplete="off"></label><label class="fe"><span>Von wem?</span><input class="in" id="g-v" maxlength="24" autocomplete="off" value="${esc(S.p?.name||'')}"></label><button class="btn" data-a="schenkt">Link teilen</button><p class="dim" style="margin-top:14px">Deine Trainingsdaten sind nicht im Link.</p>`];
const vSich=()=>['Daten sichern',`${S.p?`<p>Der Sicherungslink enthält Plan, Erfolge, Gewicht, Körpermaße, Fasten, Einstellungen und die letzten 14 Tage deines Essens. Schick ihn dir selbst, zum Beispiel per Mail, und öffne ihn auf dem neuen Handy.</p><button class="btn" data-a="slink">Sicherungslink teilen</button><button class="btn zwei" style="margin-top:10px" data-a="sdatei">Als Datei speichern</button><p class="dim" style="margin-top:12px">Die Datei enthält wirklich alles, auch deine Fotos von Produkten. Wer Link oder Datei hat, sieht deine Daten. Schick sie nur dir selbst.</p>`:''}<h2>Wiederherstellen</h2><p>Füge den Sicherungslink ein oder wähle die Datei.</p><label class="fe"><span>Sicherungslink</span><input class="in" id="s-in" autocomplete="off"></label><button class="btn zwei" data-a="srein">Aus Link laden</button><label class="btn zwei" style="margin:10px 0 30px;cursor:pointer">Datei wählen<input type="file" id="s-f" accept=".json,application/json" class="weg"></label>`];
const vInst=()=>['Auf den Startbildschirm',ios()?`<ol class="sch"><li><span>Öffne diese Seite in <b>Safari</b>.</span></li><li><span>Tippe auf das <b>Teilen-Symbol</b>, das Quadrat mit dem Pfeil nach oben.</span></li><li><span>Wähle <b>Zum Home-Bildschirm</b> und dann <b>Hinzufügen</b>.</span></li><li><span>Öffne Avoki ab jetzt über das neue Symbol.</span></li></ol>${S.p?'<div class="info"><p>Auf dem iPhone hat das Symbol einen eigenen Speicher. Nimm deinen Stand mit einem Sicherungslink mit.</p></div><button class="btn zwei" data-a="sichern">Stand mitnehmen</button>':'<div class="info g"><p>Mach das am besten jetzt, bevor du die Fragen beantwortest. Dann ist gleich alles am richtigen Ort.</p></div>'}`:`${deferred?'<button class="btn" data-a="prompt">Jetzt installieren</button><p class="dim" style="margin:18px 0 6px">Falls das nicht klappt:</p>':''}<ol class="sch"><li><span>Öffne diese Seite in <b>Chrome</b>.</span></li><li><span>Tippe oben rechts auf die <b>drei Punkte</b>.</span></li><li><span>Wähle <b>Zum Startbildschirm hinzufügen</b> oder <b>App installieren</b>.</span></li></ol>`];
// Zusatztraining: zur Wahl stehen nur Längen, die es für diese Person wirklich gibt
const extraS=(k,m,ort)=>PLAN.session({...S.p,mins:m,fix:1},k,S.step,S.adj,S.log.length,k==='kraft'||k==='cali'?1:3,ort);
const extraM=(k,ort)=>{const o=new Map();for(const m of[10,15,20,30,45,60]){if(k==='lauf'&&m<15||k==='hiit'&&m>30||k==='ath'&&m<20)continue;const l=Math.max(5,Math.round(extraS(k,m,ort).min/5)*5);if(!o.has(l))o.set(l,m)}return[...o].sort((a,b)=>a[0]-b[0])};
function vExtra(k){const st={k,ort:PLAN.ORTE.includes(k)?(S.p.ort==='gym'?'gym':'heim'):undefined},f=()=>[PLAN.KN[k],`${st.ort&&S.p.ort!=='heim'?`<p>Wo bist du?</p><div class="chips" style="margin-bottom:22px">${[['gym','Im Studio'],['heim','Zu Hause']].map(o=>`<button class="chip" data-a="extraort" data-v="${o[0]}" aria-pressed="${st.ort===o[0]}">${o[1]}</button>`).join('')}</div>`:''}<p>Wie viel Zeit hast du?</p><div class="chips">${extraM(k,st.ort).map(([l,m])=>`<button class="chip" data-a="extrago" data-v="${m}">${l} Min.</button>`).join('')}</div>`];f.st=st;return f}


// ---------- Sicherung
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(d,S)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(S)).arrayBuffer());
const pack=async()=>{const t=new TextEncoder().encode(JSON.stringify({...TGB.schlank(14),cur:undefined}));return typeof CompressionStream!=='undefined'?'g'+b64(await pipe(t,new CompressionStream('deflate-raw'))):'r'+b64(t)};
const unpack=async s=>{const u=un64(s.slice(1));return JSON.parse(new TextDecoder().decode(s[0]==='g'?await pipe(u,new DecompressionStream('deflate-raw')):u))};
const valid=d=>d&&d.v===1&&d.p&&Array.isArray(d.p.days)&&Array.isArray(d.log)&&Number.isFinite(d.p.kg);
let pend=null;
function restore(d){if(!valid(d))return toast('Das ist keine gültige Sicherung');pend=d;if(S.p&&S.log.length)dlg('Vorhandene Daten ersetzen?',`<p>Auf diesem Gerät sind ${S.log.length} Einträge gespeichert. In der Sicherung sind ${d.log.length}.</p><button class="btn" data-a="rja">Sicherung übernehmen</button><button class="btn zwei" data-a="dzu">Abbrechen</button>`);else A.rja()}
const base=()=>location.href.split('#')[0];
async function share(t,url,file){
 if(vorschau&&(url||file))return toast('Das geht in der fertigen App, nicht in der Vorschau');
 try{if(file&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:t});return}if(!file&&navigator.share){await navigator.share(url?{title:'Avoki',text:t,url}:{text:t});return}}catch(e){if(e.name==='AbortError')return}
 if(file){const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return toast('Datei gespeichert')}
 try{await navigator.clipboard.writeText(url?t+'\n'+url:t);toast('In die Zwischenablage kopiert')}catch{dlg('Zum Kopieren',`<textarea class="in" style="height:140px" readonly>${esc(url?t+'\n'+url:t)}</textarea><button class="btn" data-a="dzu">Fertig</button>`)}}

// ---------- Training starten und beenden
// Geräte am Ort der laufenden Einheit
const sesP=()=>PLAN.at(S.p,TR.p?.ses.ort||'');
const HK2={set:()=>S.set,mitKg:e=>e.m!=='cardio'&&PLAN.mit(e,sesP()).some(g=>/^(kh|kb|lh|gym)$/.test(g)),halt:x=>HT[x],lift:id=>S.lift[id]=S.lift[id]||{kg:0},hint(id){const l=this.lift(id),W=PLAN.gewichte(UEB[id],sesP()),mx=W[W.length-1];if(!l.kg)return'Nimm so viel, dass die letzten zwei Wiederholungen schwer sind.';if(!l.up)return'';return W.length&&l.kg>=mx?'Das ist dein schwerstes Gewicht. Mach langsamer oder drei Wiederholungen mehr.':'Letztes Mal war es leicht. Nimm etwas mehr.'},save:c=>{S.cur=c;save()},done:p=>fertig(p)};
function play(s,old){closeAll();undlg();document.body.classList.add('zu');const d=document.createElement('div');d.id='player';d.className='pl';document.body.append(d);ebene();try{history.pushState({ov:1},'')}catch{}TR.start(s,HK2,old)}
const unplay=()=>{$('#player')?.remove();ebene();document.body.classList.remove('zu');delete S.cur;save();try{if(history.state?.ov){closeAll.skip=1;history.back()}}catch{}};
let F=null;
// Minuten und Kilometer: am Schluss, beim Nachtragen und später im Protokoll. ZE baut aus beidem den Eintrag, gerechnet wird nur einmal
let ZE=null;
const weg0=k=>k==='lauf'||k==='geh',felder=(n,k,w)=>`<div class="row zmk"><label class="fe"><span>Minuten</span><input class="in" id="z-min" inputmode="numeric" maxlength="3" autocomplete="off" value="${n}"></label>${w?`<label class="fe"><span>Kilometer (wenn du sie weißt)</span><input class="in" id="z-km" inputmode="decimal" maxlength="6" autocomplete="off" value="${k?num(k,2):''}"></label>`:''}</div>`;
const lesZ=()=>{const v=q=>parseFloat(String($(q)?.value||'').replace(',','.')),n=Math.round(v('#z-min')),k=v('#z-km');return{min:n>0&&n<1000?n:0,km:k>0&&k<200?k:0}};
const kcalT=l=>TGB.kc()&&l?.min?`Etwa ${num(PLAN.burn(l,S.p.kg),0)} kcal${!weg0(l.kind)?'':!l.km?', nach der Zeit gerechnet':PLAN.strecke(l)?', nach der Strecke gerechnet':'. Die Strecke passt nicht zur Zeit, deshalb rechne ich nach der Zeit'}.`:'';
const zeigZ=()=>{const e=$('#z-t'),z=lesZ();if(e&&ZE)e.textContent=kcalT(z.min?ZE(z.min,z.km):null)};
function fertig(p){
 const s=p.ses,min=Math.max(1,Math.round((p.act||0)/60)),gem=p.dist>50?Math.round(p.dist/10)/100:0,luft=(p.loch||0)>(p.act||0)*.15,W=weg0(s.kind);
 // Gezählt wird, was wirklich gemacht wurde. Trägt jemand deutlich mehr Minuten ein, gilt dafür der Schnitt des Plans
 const g=W&&PLAN.teile(Object.entries(p.gz||{}).map(([k,t])=>[t,k]),s.title),q=W&&PLAN.planT(s);
 ZE=(n,km)=>{const o={kind:s.kind,min:n,km};if(!W)return o;const m=g&&n<=min*1.5+2?[g,min]:[q,s.min];return{...o,met:m[0].met,gm:Math.round(m[0].gm*n/m[1]*10)/10}};
 F={ses:s,min,km:luft?0:gem,fb:null,pain:false};const l=ZE(min,F.km);
 const d=$('#player');d.className='pl';d.innerHTML=`<div class="mitte fertig${W?' kurz':''}">${AVO.svg('jubel',{c:'hop'})}<h1 style="font-size:2.9rem">Geschafft, ${esc(S.p.name)}!</h1><p style="font-size:1.12rem">${esc(s.title)}${W?'':`, ${min} ${min===1?'Minute':'Minuten'}${TGB.kc()?`, etwa ${num(PLAN.burn(l,S.p.kg),0)} kcal`:''}`}</p><div style="width:100%;text-align:left">${W?`${felder(min,F.km,1)}${luft&&gem?`<p class="dim">GPS war zwischendurch weg und hat nur ${num(gem,2)} km gemessen. Weißt du deine Strecke, trag sie ein.</p>`:''}${TGB.kc()?`<p style="margin:0 0 4px"><b id="z-t" role="status">${kcalT(l)}</b></p><p class="dim">Mit Kilometern zählt die Strecke, sonst die Zeit, nie beides.</p>`:''}`:''}<p style="font-weight:600;margin:8px 0">Wie war es?</p><div class="row">${[['-1','Zu schwer'],['0','Genau richtig'],['1','Zu leicht']].map(f=>`<button class="opt" style="justify-content:center;text-align:center;margin:0;padding:10px 6px" data-a="fb" data-v="${f[0]}" aria-pressed="false"><b>${f[1]}</b></button>`).join('')}</div><button class="hak" style="margin-top:10px" data-a="pain" aria-pressed="false">${HK}<span>Etwas hat wehgetan</span></button></div></div><div class="steuer" style="grid-template-columns:1fr"><button class="btn" data-a="fbok">Speichern</button><button class="lk" style="justify-content:center" data-a="plweg">Nicht speichern</button></div>`}
// Bestwert ist das schwerste Gewicht aus allen Trainings. b0 ist der Stand, bevor die Gewichte beim Training mitgespeichert wurden
const bestw=id=>{const l=S.lift[id],L=S.log.filter(x=>x.w?.[id]);if(l){l.best=Math.max(l.b0||0,...L.map(x=>x.w[id]));l.up=L.length>0&&L[L.length-1].fb===1}};
function buchen(o){
 const vor=new Set(ABZ().filter(a=>a[2]).map(a=>a[0])),k=o.ses.kind,a0=S.adj[k]||0,w={};
 for(const m of o.ses.main||[]){const l=S.lift[m.id];if(l?.kg){l.b0??=l.best||0;w[m.id]=l.kg}}
 S.adj[k]=PLAN.clamp(a0+(o.fb||0)*.5-(o.pain?.5:0),-2,3);
 S.log.push({t:Date.now(),d:today(),sid:o.ses.id,kind:k,title:o.ses.title,min:o.min,km:o.km||undefined,met:o.met,gm:o.gm,fb:o.fb??0,a:Math.round((S.adj[k]-a0)*100)/100,w:Object.keys(w).length?w:undefined});Object.keys(w).forEach(bestw);
 const ps=S.plan.ses.find(q=>q.id===o.ses.id);if(ps)ps.skip=false;
 save();return ABZ().find(a=>a[2]&&!vor.has(a[0]))||null}
function nach(o,abz){dlg(abz?`Neues Abzeichen: ${abz[0]}`:'Gespeichert',`${AVO.sagt(o.pain?'halt':abz?'jubel':o.fb===-1?'steh':'ok',`<p>${o.pain?'Schon dich, bis es ruhig ist, und tausche die Übung im Plan aus. Hält der Schmerz an oder ist er stark, lass ihn ärztlich ansehen.':o.fb===-1?'Danke. Nächste Woche wird es etwas leichter.':o.fb===1?'Stark! Nächste Woche lege ich etwas drauf.':'Perfekt. Ich steigere dich Schritt für Schritt.'}</p>`)}<button class="btn" data-a="dzu">Weiter</button><button class="btn zwei" data-a="prahl">Mit Freunden teilen</button>`);prahl=`${o.ses.title}: ${o.min} Minuten${o.km?` und ${num(o.km,2)} km`:''} geschafft. Das war Einheit Nummer ${TRN().length} mit Avoki.`}
let prahl='';

// ---------- Kalender
function ics(){
 const [h,m]=S.set.zeit.split(':'),z=n=>String(n).padStart(2,'0'),D=['MO','TU','WE','TH','FR','SA','SU'],e=[];
 for(const d of S.p.days){const k=addD(today(),(d-wd()+7)%7).replace(/-/g,'');const en=+h*60+ +m+S.p.mins,eh=Math.min(23,Math.floor(en/60)),em=en>=1440?59:en%60;e.push(`BEGIN:VEVENT\r\nUID:avoki-${d}-${Date.now()}@avoki\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}\r\nDTSTART:${k}T${h}${m}00\r\nDTEND:${k}T${z(eh)}${z(em)}00\r\nRRULE:FREQ=WEEKLY;BYDAY=${D[d]}\r\nSUMMARY:Training mit Avoki\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Gleich ist Training\r\nTRIGGER:-PT30M\r\nEND:VALARM\r\nEND:VEVENT`)}
 return`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Avoki//DE\r\n${e.join('\r\n')}\r\nEND:VCALENDAR\r\n`}
// Termine an den Kalender geben: Safari zeigt sie gleich an, die installierte App am iPhone kann nur teilen, sonst wird die Datei geladen
function kalender(name,text){
 if(!ios()||alone())return share('Avoki Kalender','',new File([text],name,{type:'text/calendar'}));
 const a=document.createElement('a');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(text);a.download=name;a.target='_self';document.body.append(a);a.click();a.remove()}
const kalT=sonst=>`<p class="dim" style="margin:10px 0 0">${ios()?alone()?`Wähle im Menü den Kalender aus. Fehlt er dort, ${sonst}`:'Tipp danach auf „Alle hinzufügen“ oder „Hinzufügen“.':'Öffne danach die geladene Datei mit deinem Kalender.'}</p>`;

// Neu zeichnen, was gerade offen ist, ohne zu springen
const frisch=()=>{if(ovs.length)return paint();const y=scrollY;render();scrollTo(0,y)};

// ---------- Aktionen
const A={
 tab:v=>go(v),undo(){const f=toast.un;$('#toast').className='';toast.un=null;f?.()},
 heim(){go('heute');if(!S.set.tour)A.tour()},vor(v){S.set.vor=v;save();paint()},
 lies(id,b){const aus=()=>{b.classList.remove('an');b.lastElementChild.textContent='Vorlesen'};if(b.classList.contains('an')){STIMME.still();return aus()}b.classList.add('an');b.lastElementChild.textContent='Stopp';STIMME.vorlesen(id,aus)},einst(){sheet(vEinst)},zu(){close()},dzu(){const still=$('#dlg')?.dataset.still;undlg();if(!still&&S.p&&!O&&!ovs.length&&!$('#player'))render()},
 setz(v){S.set[v]=!S.set[v];save();paint()},swapweg(){S.p.swap={};rebuild();paint();toast('Zurückgesetzt')},
 ses(v){sheet(vSes(v));holS(ses(v))},ueb:v=>sheet(vUeb(v)),
 start(v){play(ses(v))},fort(){const c=S.cur;play(c.ses,c)},
 ruhe(){const s=PLAN.session({...S.p,mins:10},'mob',S.step,S.adj,wd());s.id='x-'+Date.now();s.extra=1;X[s.id]=s;sheet(vSes(s.id))},
 // Installiert am Wochenende und voller Tatendrang: die erste Einheit der nächsten Woche vorziehen
 frueh(){const s={...structuredClone(PLAN.week(S.p,S.step,S.adj).ses[0]),id:'x-'+Date.now(),extra:1,mins:S.p.mins};X[s.id]=s;sheet(vSes(s.id))},
 extra:v=>sheet(vExtra(v)),extraort(v){ovs[ovs.length-1].st.ort=v;paint()},
 extrago(v){const{k,ort}=ovs[ovs.length-1].st,s=extraS(k,+v,ort);s.id='x-'+Date.now();s.extra=1;s.mins=+v;X[s.id]=s;sheet(vSes(s.id))},
 // Gleiche Einheit, anderer Ort
 ortw(v){const s=ses(v),o=s.ort==='gym'?'heim':'gym',n={...PLAN.session(s.extra?{...S.p,mins:s.mins,fix:1}:S.p,s.kind,S.plan.step??S.step,S.adj,s.v,s.tot,o),id:s.id,day:s.day};if(s.skip)n.skip=s.skip;if(s.extra){n.extra=1;n.mins=s.mins;X[v]=n}else{S.plan.ses[S.plan.ses.indexOf(s)]=n;save()}paint();toast(o==='gym'?'Umgestellt auf Studio':'Umgestellt auf zu Hause')},
 move(v){const[id,d]=v.split('|'),s=ses(id),o=S.plan.ses.find(q=>q.day===+d&&q!==s&&!isDone(q));if(o)o.day=Math.max(s.day,wd());s.day=+d;s.skip=false;S.plan.ses.sort((a,b)=>a.day-b.day);save();paint();toast(o?`Getauscht mit ${o.title}`:`Verschoben auf ${TAG[d]}`)},
 abhak(v){const s=ses(v);if(!weg0(s.kind))return A.abhakok(v);const q=PLAN.planT(s);ZE=(n,km)=>({kind:s.kind,min:n,km,met:q.met,gm:Math.round(q.gm*n/s.min*10)/10});
  dlg('Schon gemacht?',`<p style="margin:0">Wie lange warst du unterwegs?</p>${felder(s.min,0,1)}<p id="z-t" class="dim" style="margin:0" role="status">${kcalT(ZE(s.min,0))}</p><button class="btn gr" data-a="abhakok" data-v="${v}">Eintragen</button><button class="btn zwei" data-a="dzu">Abbrechen</button>`)},
 abhakok(v){const s=ses(v);F={ses:s,min:s.min,km:0,fb:0};if($('#z-min')){const z=lesZ();if(!z.min)return toast('Bitte gib die Minuten ein');Object.assign(F,ZE(z.min,z.km))}undlg();const a=buchen(F);closeAll();render();nach(F,a)},
 swap(v){const[id,i]=v.split('|');sheet(vSwap(id,+i))},
 swapto(v){const[id,i,n]=v.split('|'),s=ses(id),x=s.main[i],o=UEB[x.id],e=UEB[n];if(!s.extra){S.p.swap=S.p.swap||{};for(const k in S.p.swap)if(S.p.swap[k]===x.id)S.p.swap[k]=n;S.p.swap[x.id]=n;delete S.p.swap[n]}if(e.u!==o.u&&!s.rounds){if(e.u==='s'){x.s=30;delete x.r}else{x.r=10;delete x.s}}x.id=n;if(e.h)x.halt=PLAN.hl(e,x.halt??PLAN.halt(S.p,S.step,S.adj.bal||0));else delete x.halt;s.min=PLAN.minutes(s);save();close();toast(`${e.n} ist jetzt im Plan`)},
 neu(v){if(S.neu.done[v])delete S.neu.done[v];else S.neu.done[v]=1;save();const y=scrollY;render();scrollTo(0,y)},
 filt(v){filt=v;const x=$('.quer')?.scrollLeft||0;render();const q=$('.quer');if(q)q.scrollLeft=x},
 logd(v){const l=S.log.find(x=>x.t===+v);ZE=(n,km)=>({...l,min:n,km:km||undefined,gm:l.gm?Math.round(l.gm*n/l.min*10)/10:undefined});dlg(esc(l.title),`<p style="margin:0">${dat(l.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>${felder(l.min,l.km,weg0(l.kind))}<p id="z-t" class="dim" style="margin:0" role="status">${kcalT(l)}</p><button class="btn" data-a="logsp" data-v="${v}">Fertig</button><button class="btn zwei" data-a="logweg" data-v="${v}">${l.kind==='frei'?'Eintrag':'Training'} löschen</button>`)},
 // Startseite: was heute geschafft ist
 logh(){const L=()=>TRN().filter(l=>l.d===today()),M=L();if(M.length===1)return A.logd(M[0].t);sheet(()=>['Heute geschafft',L().length?`<p class="dim">Tipp auf ein Training, um es zu ändern oder zu löschen.</p><ul class="bahn">${L().map(logz).join('')}</ul>`:'<p>Für heute ist nichts mehr eingetragen.</p>'])},
 logsp(v){const z=lesZ(),l=S.log.find(x=>x.t===+v);if(!z.min)return toast('Bitte gib die Minuten ein');if(z.min!==l.min||z.km!==(l.km||0)){Object.assign(l,ZE(z.min,z.km));save();toast('Gespeichert')}undlg();frisch()},
 // Mit dem Training verschwindet auch, was es am Plan und an den Bestwerten geändert hat
 logweg(v){const l=S.log.find(x=>x.t===+v),k=l.kind,a0=S.adj[k],W=Object.keys(l.w||{});S.log=S.log.filter(x=>x!==l);if(a0!=null)S.adj[k]=PLAN.clamp(a0-(l.a??(l.fb||0)*.5),-2,3);W.forEach(bestw);save();undlg();frisch();
  toast(`${k==='frei'?'Eintrag':'Training'} gelöscht`,()=>{S.log.push(l);S.log.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t);if(a0!=null)S.adj[k]=a0;W.forEach(bestw);save();frisch()})},
 ics(){kalender('avoki-training.ics',ics())},
 install:()=>sheet(vInst),instweg(){S.set.inst=1;save();render()},async prompt(){deferred?.prompt();const r=await deferred?.userChoice;if(r?.outcome==='accepted'){S.set.inst=1;save()}deferred=null;close()},
 schenk:()=>sheet(vSchenk),schenkt(){const f=$('#g-f').value.trim(),v=$('#g-v').value.trim();if(!f)return toast('Für wen ist das Geschenk?');share(`${f}, ich hab was für dich: Avoki, deine eigene Trainerin fürs neue Jahr.`,base()+'#fuer='+encodeURIComponent(f)+(v?'&von='+encodeURIComponent(v):''))},
 sichern:()=>sheet(vSich),wieder:()=>sheet(vSich),
 async slink(){const c=await pack();share('Meine Sicherung von Avoki',base()+'#sicherung='+c)},
 async sdatei(){share('Avoki Sicherung','',new File([JSON.stringify({...S,cur:undefined,bilder:await BILD.alle()})],`avoki-${today()}.json`,{type:'application/json'}))},
 async srein(){try{restore(await unpack($('#s-in').value.trim().split('sicherung=').pop()))}catch{toast('Dieser Link enthält keine Sicherung')}},
 rja(){const b=pend.bilder;S=lade(pend);delete S.cur;delete S.bilder;pend=null;if(b)BILD.rein(b).then(n=>n&&ruhig()&&render()).catch(()=>toast('Die Fotos konnten nicht übernommen werden'));O=null;TGB.reset();mig();gross();save();undlg();closeAll();go('heute');toast('Willkommen zurück, '+S.p.name)},
 loesch(){dlg('Wirklich alles löschen?','<p>Plan, Erfolge, Gewicht, Körpermaße, Essen, Fasten, Fotos und Medikamente sind dann weg. Das lässt sich nicht rückgängig machen.</p><button class="btn zwei" data-a="dzu">Behalten</button><button class="btn" data-a="loeschja">Alles löschen</button>')},
 loeschja(){BILD.leer();S=lade();TGB.reset();gross();tab='heute';try{for(const k of[KEY,...ALT])localStorage.removeItem(k);sessionStorage.removeItem('avoki-frage');history.replaceState(history.state,'',base())}catch{}undlg();closeAll();O=null;render();scrollTo(0,0)},
 // Player
 plnext:()=>TR.next(),plback:()=>TR.back(),plpause:()=>TR.pause(),plus:()=>TR.plus(),
 ton(){S.set.voice=!S.set.voice;save();if(!S.set.voice)STIMME.still();TR.draw();toast(S.set.voice?'Ansagen an':'Ansagen aus')},
 kg(v){const e=TR.p.steps[TR.p.i].id,l=HK2.lift(e),W=PLAN.gewichte(UEB[e],sesP()),gr=TR.p.ses.ort==='gym'||/gym|lh/.test(UEB[e].g),st=gr?2.5:1;if(W.length){const n=v>0?(l.kg?W.find(x=>x>l.kg):W[Math.round((W.length-1)*({squat:.5,hinge:.6,lunge:.3,push:.4,pull:.5,core:.5}[UEB[e].m]||0))]):[...W].reverse().find(x=>x<l.kg);if(n)l.kg=n;else if(v>0)toast('Das ist dein schwerstes Gewicht')}else l.kg=Math.max(0,(l.kg||(v>0?(gr?(/kh|kb/.test(UEB[e].g)?5.5:17.5):4):0))+st*v);save();TR.draw()},
 plzu(){if(!TR.on)return;if(!TR.p.paused)TR.pause();const m=Math.round(TR.sek/60);dlg('Training beenden?',`<button class="btn" data-a="plweiter">Weitermachen</button>${m>=3?`<button class="btn zwei" data-a="plsave">Beenden und ${m} Minuten speichern</button>`:''}<button class="btn zwei" data-a="plweg">Verwerfen</button>`)},
 plhilf(){const s=TR.p?.steps[TR.p.i],id=TR.hilf();if(!id)return;if(!TR.p.paused&&s.t!=='wdh')TR.pause();dlg(UEB[id].n,`${paarT(id)}${wegT(id)}<button class="btn" data-a="plweiter">Weiter trainieren</button>`);$('#dlg>div').scrollTop=0},
 plweiter(){undlg();if(TR.p.paused)TR.pause()},plsave(){undlg();fertig(TR.stop())},plweg(){undlg();if(TR.on)TR.stop();unplay();render()},
 fb(v,el){F.fb=+v;for(const b of document.querySelectorAll('[data-a=fb]'))b.setAttribute('aria-pressed',b===el)},pain(_,el){F.pain=!F.pain;el.classList.toggle('an',F.pain);el.setAttribute('aria-pressed',F.pain)},
 fbok(){if($('#z-min')){const z=lesZ();if(!z.min)return toast('Bitte gib die Minuten ein');Object.assign(F,ZE(z.min,z.km))}const o=F,a=buchen(o);unplay();render();scrollTo(0,0);nach(o,a)},
 prahl(){share(prahl)}
};
Object.assign(A,FRG.A,TGB.A,SCAN.A,SUPS.A,CHECK.A,MASS.A,AVO.A,HILFE.A,HEUTE.A,MEDI.A,FAST.A,BILD.A,STIMME.A);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;A[b.dataset.a]?.(b.dataset.v,b)});
document.addEventListener('input',e=>{if(TGB.tippt(e))return;if(/^z-(min|km)$/.test(e.target.id))zeigZ();FRG.tippt(e);if(e.target.id==='such'){such=e.target.value;$('#kach').innerHTML=kach()}if(e.target.id==='zeit'&&e.target.value){S.set.zeit=e.target.value;save()}});
document.addEventListener('change',async e=>{if(e.target.id==='s-f'&&e.target.files[0])try{restore(JSON.parse(await e.target.files[0].text()))}catch{toast('Diese Datei enthält keine Sicherung')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(HILFE.an)return A.tourx();if($('#dlg'))return A.dzu();if(ovs.length)close();else if(TR.on)A.plzu()}if(e.key==='Enter'&&e.target.matches('input')){if(TGB.enter(e))return e.preventDefault();if(O)A.onext();else if(e.target.id==='kg')A.kgneu();else if(e.target.id==='wg-v')$('#dlg .btn').click();else if(e.target.id.startsWith('mb-')){const n=e.target.closest('.mbr')?.nextElementSibling;n?.matches('.mbr')?n.querySelector('input').focus():e.target.blur()}else if(e.target.id==='scode')A.scodeok();else if(e.target.id==='ckn')A.ckok();else if(/^schk?$/.test(e.target.id))A.schok()}});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
// Steht auf der Startseite schon etwas in einem Feld, wird sie nicht neu gezeichnet
const getippt=()=>['sch','schk','kg'].some(i=>$('#'+i)?.value);
let tagDa=today();const ruhig=()=>S.p&&!O&&!ovs.length&&!$('#player')&&!$('#dlg')&&!HILFE.an;document.addEventListener('visibilitychange',()=>{if(document.hidden)return;const neu=tagDa!==today();if(neu){tagDa=today();TGB.reset()}if(ruhig()&&(neu||tab==='heute'&&S.med.length&&!getippt())){const y=scrollY;render();scrollTo(0,neu?0:y)}});
async function hash(){
 const h=location.hash.slice(1);if(!h)return;if(h.startsWith('sicherung=')){try{history.replaceState(null,'',base())}catch{}try{restore(await unpack(h.slice(10)))}catch{toast('Dieser Link enthält keine Sicherung')}return}
 if(h.startsWith('fuer=')){const q=new URLSearchParams(h);gift={fuer:(q.get('fuer')||'').slice(0,24),von:(q.get('von')||'').slice(0,24)};return}
 if(h==='ueben'||TABS.some(t=>t[0]===h))tab=h}
addEventListener('hashchange',async()=>{const t=tab;await hash();if(!ovs.length&&!O&&!$('#player')&&(t!==tab||!S.p))render()});
hash();gross();mig();if(S.cur&&Date.now()-S.cur.at<108e5)tab='heute';render();BILD.start();STIMME.start();
// Stimme für die nächsten zwei Trainings. Ist die Woche fast vorbei, auch schon für das erste der nächsten Woche
const montag=()=>{const due=S.plan.ses.filter(s=>!s.skip);return PLAN.week(S.p,S.step+(due.length&&due.filter(isDone).length*2>=due.length?1:0),S.adj,addD(S.plan.wk,7)).ses.slice(0,1)};
setTimeout(()=>{if(!S.p||!S.plan)return;const L=open(),W=L.filter(s=>s.day>=wd()).slice(0,2);holS(...W,...W.length?[]:L.slice(-1),...W.length<2?montag():[]);FAST.hol()},6000);
if(S.p&&!/Firefox/.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{});if(mem)toast('Dein Browser speichert gerade nichts. Öffne die Seite nicht im privaten Modus.');
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
