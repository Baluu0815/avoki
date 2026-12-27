// Essen: Tagebuch, Lebensmittel-Suche, Produkte mit Strichcode, eigene Gerichte, Rezepte.
// Ein Eintrag: {i Kennung, m Mahlzeit, q Lebensmittel, n Name, b Marke, u g|ml|p, x [Anzahl, Einheit, g je Einheit], v Werte je 100 (oder je Portion), t Uhrzeit}
// Werte immer in der Reihenfolge: kcal, Eiweiß, Kohlenhydrate, Fett, Zucker, Ballaststoffe, gesättigt, Salz. null heißt unbekannt.
const TGB=(()=>{
const SN={f:'Frühstück',m:'Mittagessen',a:'Abendessen',s:'Snacks'},SE={...SN,s:'Snack'},RZ=Object.fromEntries(REZ.map(r=>[r.id,r]));
let tag=null,tabE='tag',woM=null,rezF='alle',einkT=3,TMP={},LC=null,cache={};
const jung=()=>PLAN.food(S.p).young,an=()=>!!S.p.tb&&S.p.tb!=='nein'&&!jung(),mz=()=>S.p.tb!=='liste',kc=()=>!jung()&&(an()||S.set.kcal),ziel=()=>PLAN.food(S.p,an()?1:0);
// Ziel und Ideen für einen Tag. An Fastentagen ist beides kleiner
const zielT=d=>FAST.fuer(d,ziel()),mahl=d=>FAST.mahl(d)||PLAN.meals(S.p,d,S.eat[d]?.sw,an()?1:0);
const zahl=t=>{const n=parseFloat(String(t??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)&&n>=0?n:null},r1=(x,n=1)=>x==null?null:Math.round(x*10**n)/10**n;
const uhr=()=>new Date().toTimeString().slice(0,5),diff=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5);
const tn=d=>({0:'Heute','-1':'Gestern',1:'Morgen'}[diff(d,today())]||dat(d,{weekday:'long',day:'numeric',month:'short'}));
const jetztM=()=>{const h=new Date().getHours()+new Date().getMinutes()/60;return h>=4&&h<10.5?'f':h>=11&&h<14.5?'m':h>=17.5&&h<21.5?'a':'s'};
// Blätter mit eigenem Zustand, damit man beliebig tief gehen und zurück kann
const blatt=(st,f)=>{const g=()=>f(st);g.st=st;return g},auf=(st,f)=>sheet(blatt(st,f)),hier=()=>ovs[ovs.length-1]?.st,ersetz=(st,f)=>{ovs[ovs.length-1]=blatt(st,f);paint()};

// ---------- Rechnen
const fak=(u,x)=>x[0]*x[2]/(u==='p'?1:100),wert=e=>e.v.map(q=>q==null?null:q*fak(e.u,e.x));
const summe=L=>L.reduce((s,e)=>{wert(e).forEach((q,i)=>s[i]+=q||0);return s},[0,0,0,0,0,0,0,0]);
const eint=d=>S.tb[d]?.e||[],tagS=d=>S.tb[d]?.s||(eint(d).length?summe(eint(d)):null);
const sport=d=>HEUTE.trk(d)+HEUTE.kcal(d),zT=d=>d>=today()||!S.tb[d]?.z?zielT(d).kcal:S.tb[d].z;
const gerV=g=>summe(g.z).map((q,i)=>i>5&&g.z.some(z=>z.v[i]==null)?null:r1(q/(g.p||1),i>6?2:1));
const prod=p=>p.pt?p:{...p,pt:[...(p.po?[['Portion',p.po]]:[]),...(p.pk?[['Packung',p.pk]]:[])]};
// Große Liste mit fast allen Lebensmitteln (naehrwerte.js): wird erst geladen, wenn jemand sucht
let BL=0;
const gross=()=>{if(typeof BLS!=='undefined')return true;if(BL)return false;BL=1;const x=document.createElement('script'),neu=()=>{const st=hier();if(st&&'q'in st&&$('#lerg'))$('#lerg').innerHTML=erg(st)};x.src='naehrwerte.js';x.onload=neu;x.onerror=()=>{BL=2;x.remove();setTimeout(()=>{BL=0},1e4);neu()};document.head.append(x);return false};
function nahr(id){if(!id)return null;const p=S.prod[id]||TMP[id],k=id.slice(2);if(p)return prod(p);
 if(id[0]==='l')return LM[k]||null;
 if(id[0]==='b')return typeof BLS==='undefined'?null:BLS.hol(k);
 if(id[0]==='r'&&RZ[k]){const c=PLAN.calc(RZ[k]);return{id,n:RZ[k].n,u:'p',v:[c.k,c.e,c.c,c.f,c.z,c.b,null,null],pt:[['Portion',1]],rez:k}}
 if(id[0]==='g'&&S.ger[k])return{id,n:S.ger[k].n||'Mein Gericht',u:'p',v:gerV(S.ger[k]),pt:[['Portion',1]],ger:k};
 return null}
const einh=f=>[...f.pt,...(f.u==='p'?(f.pt.length?[]:[['Portion',1]]):f.u==='ml'?[['ml',1],['Liter',1000]]:[['g',1]])];
const PL={Scheibe:'Scheiben',Portion:'Portionen',Glas:'Gläser',Packung:'Packungen',Dose:'Dosen',Flasche:'Flaschen',Schale:'Schalen',Kugel:'Kugeln',Schüssel:'Schüsseln',Filet:'Filets',Zehe:'Zehen',Stange:'Stangen',Rippe:'Rippen',Tafel:'Tafeln',Tasse:'Tassen',Spalte:'Spalten'};
const mg=(u,x)=>{const[n,l,g]=x,z=num(n,2);if(l==='g'||l==='ml')return num(n)+'\u00a0'+l;if(l==='Liter')return z+'\u00a0l';const a=/^\d|^fürs/.test(l)?(n===1?l:z+' × '+l):z+' '+(n>1&&PL[l]||l);return u==='p'?a:a+', '+num(n*g,n*g<10?1:0)+'\u00a0'+u};
// Zuletzt gegessen, neueste zuerst
const letzt=()=>{if(LC)return LC;LC=new Map();for(const d of Object.keys(S.tb).filter(d=>S.tb[d].e).sort().reverse().slice(0,60))for(const e of[...S.tb[d].e].reverse())if(e.q&&!LC.has(e.q)&&nahr(e.q))LC.set(e.q,e);return LC};
const vor=f=>{const e=letzt().get(f.id);if(e&&e.u===f.u)return[...e.x];const p=f.pt[0];
 // Ganze Packung nur bei kleinen Sachen vorschlagen (Riegel, Dose), sonst 100 g oder ein Glas
 if(p&&p[0]==='Packung'&&p[1]>(f.u==='ml'?500:60))return[f.u==='ml'?250:100,f.u,1];
 return p?[1,p[0],p[1]]:f.u==='p'?[1,'Portion',1]:[100,f.u,1]};
const merk=f=>{if(!f.id||S.prod[f.id])return;if(TMP[f.id])S.prod[f.id]=TMP[f.id];else if(f.id[0]==='b')S.prod[f.id]={id:f.id,n:f.n,u:f.u,pt:f.pt,v:f.v}};
function dazu(f,x,d,m){merk(f);const e={i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),m,q:f.id||undefined,n:f.n,b:f.b||undefined,u:f.u,x:[...x],v:[...f.v],t:d===today()?uhr():undefined},T=S.tb[d]=S.tb[d]?.e?S.tb[d]:{e:[]};T.e.push(e);if(!T.z||d===today())T.z=zielT(d).kcal;LC=null;save();return e}
const weg=(d,i)=>{const T=S.tb[d],k=T?.e.findIndex(e=>e.i===i);if(!(k>=0))return;const[e]=T.e.splice(k,1);if(!T.e.length)delete S.tb[d];LC=null;save();return[e,k]};
const zurueck=(d,e,k)=>{const T=S.tb[d]=S.tb[d]?.e?S.tb[d]:{e:[],z:zielT(d).kcal};T.e.splice(k??T.e.length,0,e);LC=null;save()};
const frisch=()=>{if(ovs.length)paint();else{const y=scrollY;render();scrollTo(0,y)}};
// Sehr alte Tage nur noch als Summe behalten, damit der Speicher nie voll wird
function sparen(g=400){const a=addD(today(),-g);let n=0;for(const d in S.tb)if(d<a&&S.tb[d].e){S.tb[d]={z:S.tb[d].z,s:summe(S.tb[d].e).map(x=>Math.round(x))};n++}return n}

function schlank(g=14){const a=addD(today(),-g),tb={},q=new Set(Object.keys(S.fav));for(const d in S.tb){const T=S.tb[d];if(d<a&&T.e)tb[d]={z:T.z,s:summe(T.e).map(x=>Math.round(x))};else{tb[d]=T;(T.e||[]).forEach(e=>q.add(e.q))}}for(const k in S.ger)S.ger[k].z.forEach(z=>q.add(z.q));return{...S,tb,prod:Object.fromEntries(Object.entries(S.prod).filter(([k,p])=>p.q==='eig'||q.has(k)))}}

// ---------- Bausteine
const plus=(a,v,l)=>`<button class="plus" data-a="${a}" data-v="${v}" aria-label="${l}">${ic('plus')}</button>`;
const kz=k=>`<span class="kz">${num(k,0)} <small>kcal</small></span>`;
const favK=id=>id[0]==='r'?id.slice(2):id;
const herz=id=>{const k=favK(id);return`<button class="ib herz" data-a="fav" data-v="${esc(k)}" aria-pressed="${!!S.fav[k]}" aria-label="${S.fav[k]?'Aus Favoriten entfernen':'Als Favorit speichern'}">${ic('herz')}</button>`};
const kreis=(p,w,r,b,u)=>`<path d="${b}" fill="none" stroke="${u?'var(--fig-on2)':'var(--hellg2)'}" stroke-width="${w}" stroke-linecap="round"/>${p>.004?`<path d="${b}" fill="none" stroke="${u?'var(--bahn)':'var(--gras)'}" stroke-width="${w}" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.min(100,p*100)} 200"/>`:''}`;
const makros=(s,F)=>`<div class="makros">${[['Eiweiß',s[1],F.e,'e'],['Kohlenh.',s[2],F.c,'k'],['Fett',s[3],F.f,'f']].map(m=>`<div><span>${m[0]}</span><div class="balk ${m[3]}" role="img" aria-label="${m[0]}: ${num(m[1],0)} von ${m[2]} Gramm"><i style="width:${Math.min(100,m[1]/m[2]*100)}%"></i></div><small><b>${num(m[1],0)}</b> / ${m[2]} g</small></div>`).join('')}</div>`;
const leerS=[0,0,0,0,0,0,0,0];
// Karte mit dem Tageskreis (Startseite)
function karte(d=today()){
 const F=zielT(d),s=tagS(d)||leerS,sp=sport(d),z=zT(d),g=Math.round(s[0]),r=z+sp-g,p=g/(z+sp),B='M43.4 156.600A80 80 0 1 1 156.600 156.600';
 return`<section class="pane tagk" aria-label="Dein Essen heute"><div class="tkk"><h2>Dein Tag</h2><button class="lk" data-a="ziel">Details</button></div>
 <div class="ring"><div><b>${num(g,0)}</b><small>gegessen</small><b>${Math.round(p*100)} %</b><small>erreicht</small></div>
 <button class="rm" data-a="tbauf" aria-label="${r>=0?`${num(r,0)} Kilokalorien übrig`:`${num(-r,0)} Kilokalorien über dem Ziel`}. Tagebuch öffnen"><svg viewBox="0 0 200 176" aria-hidden="true">${kreis(p,16,80,B,r<-z*.1)}</svg><span><b>${num(Math.abs(r),0)}</b><small>${r>=0?'kcal übrig':'kcal darüber'}</small></span></button>
 <div><b>${num(sp,0)}</b><small>verbrannt</small><b>${num(z,0)}</b><small>Ziel</small></div></div>
 ${makros(s,F)}<div class="row" style="margin-top:16px"><button class="btn gr" data-a="add" data-v="${jetztM()}|${d}">Essen eintragen</button><button class="btn zwei fix scb" data-a="scan" aria-label="Strichcode scannen">${ic('scan')}</button></div></section>`}
const streifen=D=>{const m=PLAN.monday(new Date(D+'T12:00')),t=today();return`<div class="wstr">${TG.map((n,i)=>{const d=addD(m,i),s=tagS(d),p=s?s[0]/(zT(d)+sport(d)):0,x=diff(d,t)>6;return`<button data-a="td" data-v="${d}" class="${d===t?'jetzt':''}" ${d===D?'aria-current="date"':''} ${x?'disabled':''} aria-label="${TAG[i]}, ${dat(d,{day:'numeric',month:'long'})}${s?`, ${num(s[0],0)} Kilokalorien`:''}"><small>${n}</small><span><svg viewBox="0 0 40 40" aria-hidden="true">${kreis(p,3,18.5,'M20 1.5A18.5 18.5 0 1 1 19.99 1.5',0)}</svg><b>${+d.slice(8)}</b></span></button>`}).join('')}</div>`};
const zeile=(e,d,B)=>`<button class="ez${B?' mb':''}" data-a="ez" data-v="${d}|${e.i}">${B?BILD.mini(e.q,e.n):''}<span><b>${esc(e.n)}</b><small>${mz()||!e.t?'':e.t+' Uhr, '}${e.b?esc(e.b)+', ':''}${mg(e.u,e.x)}</small></span>${kz(wert(e)[0])}${ic('vor')}</button>`;

// ---------- Reiter Essen
function vEssen(){
 const T=an()?[['tag','Tagebuch'],['wo','Woche'],['rez','Rezepte']]:[['tag','Ideen'],['rez','Rezepte']];if(!T.some(t=>t[0]===tabE))tabE='tag';
 return head('Essen')+`<div class="w"><div class="seg" style="grid-template-columns:repeat(${T.length},1fr)" role="group" aria-label="Ansicht">${T.map(x=>`<button data-a="esst" data-v="${x[0]}" aria-pressed="${tabE===x[0]}">${x[1]}</button>`).join('')}</div>${tabE==='rez'?vRezepte():tabE==='wo'?vWoche():an()?vTagebuch():vIdeen()}</div>`}
const tagnav=(D,min)=>{const n=diff(D,today());return`<div class="tagw"><button class="ib" data-a="td" data-v="${addD(D,-1)}" ${n>min?'':'disabled'} aria-label="Tag zurück">${ic('zur')}</button>${n?`<button class="tagm" data-a="td" data-v="${today()}"><h3>${tn(D)}</h3><small>Zurück zu heute</small></button>`:`<h3>${tn(D)}</h3>`}<button class="ib" data-a="td" data-v="${addD(D,1)}" ${n<6?'':'disabled'} aria-label="Tag vor">${ic('vor')}</button></div>`};
const idee=(s,D,m)=>m?`<button class="idee" data-a="rez" data-v="${s}|${D}"><small><i>Idee: ${m.r.n}</i><span>, ${m.v.k} kcal</span></small>${ic('vor')}</button>`:'';
const fasK=()=>FAST.darf()?`<button data-a="fast"><b>Intervallfasten</b>${ic('vor')}</button>`:'';
function vTagebuch(){
 const D=tag||today(),n=diff(D,today()),E=eint(D),F=zielT(D),s=tagS(D)||leerS,sp=sport(D),z=zT(D),r=z+sp-Math.round(s[0]),M=n>=0?mahl(D):{},L=S.log.filter(l=>l.d===D),alt=S.tb[D]?.s,B=E.some(e=>BILD.da(e.q));
 const rech=`<div class="rech" role="group" aria-label="Kalorien an diesem Tag"><div><b>${num(s[0],0)}</b><small>gegessen</small></div><div><b>${num(sp,0)}</b><small>verbrannt</small></div><div class="erg${r<-z*.1?' zuv':''}"><b>${num(Math.abs(r),0)}</b><small>${r>=0?'übrig von':'über'} ${num(z,0)}</small></div></div>`;
 const block=(t,l,v,x,k)=>`<section class="mz"><div class="mzk"><h3>${t}</h3>${l.length?kz(summe(l)[0]):'<span></span>'}${plus('add',v,`${t}: Essen eintragen`)}</div>${l.map(e=>zeile(e,D,B)).join('')}${l.length?'':k||''}</section>`;
 const liste=alt?'<p class="dim">Für diesen Tag ist nur noch die Summe gespeichert.</p>':mz()?Object.keys(SN).map(k=>block(SN[k],E.filter(e=>e.m===k),k+'|'+D,0,idee(k,D,M[k]))).join(''):block(n===0?'Heute gegessen':'Gegessen',E,jetztM()+'|'+D,0,'<p class="dim nach">Noch nichts eingetragen.</p>');
 return`${tagnav(D,-400)}${streifen(D)}${FAST.zeile(D)}
 ${rech}${makros(s,F)}
 <div class="row tasten"><button class="btn gr" data-a="scan">${ic('scan')}Scannen</button><button class="btn zwei" data-a="add" data-v="${jetztM()}|${D}">${ic('lupe')}Suchen</button></div>
 ${n<0&&!E.length&&!alt?'<p class="dim nach">Vergessen? Du kannst jederzeit nachtragen.</p>':''}
 ${liste}
 <section class="mz"><div class="mzk"><h3>Bewegung</h3>${sp?kz(sp):'<span></span>'}${n>0?'<span></span>':plus('bew',D,'Bewegung eintragen')}</div>${L.map(l=>`<button class="ez" data-a="logd" data-v="${l.t}"><span><b>${esc(l.title)}</b><small>${l.min} Min.${l.km?', '+num(l.km,2)+' km':''}</small></span>${kz(PLAN.burn(l,S.p.kg))}${ic('vor')}</button>`).join('')}${n>0?'':HEUTE.hat(D)?`<button class="ez" data-a="schr" data-v="${D}"><span><b>Schritte</b><small>${S.schritt[D]?num(S.schritt[D],0):'kcal selbst eingetragen'}</small></span>${kz(HEUTE.kcal(D))}${ic('vor')}</button>`:`<button class="idee" data-a="schr" data-v="${D}"><small><i>Schritte von deiner Uhr eintragen</i></small>${ic('vor')}</button>`}</section>
 <div class="mehr">${mz()||n<0?'':`<details><summary><b>Ideen für ${n?'diesen Tag':'heute'}</b>${ic('vor')}</summary>${Object.keys(SN).map(k=>idee(k,D,M[k])).join('')}</details>`}<button data-a="ziel"><b>Tagesziel und Makros</b>${ic('vor')}</button>${fasK()}<button data-a="eink"><b>Einkaufsliste</b>${ic('vor')}</button><button data-a="sup"><b>Supplemente: Was bringt etwas?</b>${ic('vor')}</button></div>
 <p class="dim" style="margin:22px 0 8px">Ansicht</p><div class="chips">${[['mz','Nach Mahlzeiten'],['liste','Einfach als Liste']].map(q=>`<button class="chip" data-a="tbart" data-v="${q[0]}" aria-pressed="${S.p.tb===q[0]}">${q[1]}</button>`).join('')}</div>`}
function vIdeen(){
 const D=tag&&tag>=today()?tag:today(),M=mahl(D),F=ziel(),fa=FAST.mahl(D);
 return`${tagnav(D,0)}${FAST.zeile(D)}${Object.keys(SN).filter(s=>!fa||M[s]).map(s=>{const m=M[s];return m?`<div class="essz"><button data-a="rez" data-v="${s}|${D}"><small>${FAST.mzT(s,D,SE[s])}</small><b>${m.r.n}</b><small>${m.r.m} Min., ${kc()?m.v.k+' kcal, ':''}${m.v.e} g Eiweiß</small></button><span></span><button class="ib" data-a="wahl" data-v="${s}|${D}" aria-label="${SE[s]} tauschen">${ic('tausch')}</button></div>`:`<div class="essz"><div><small>${SE[s]}</small><br>Dafür fehlt ein Rezept, das zu deinen Angaben passt.</div></div>`}).join('')}
 <div class="mehr"><button data-a="eink"><b>Einkaufsliste</b>${ic('vor')}</button><button data-a="ziel"><b>${F.young?'Mein Tagesziel':'Tagesziel und Makros'}</b>${ic('vor')}</button>${fasK()}<button data-a="sup"><b>Supplemente: Was bringt etwas?</b>${ic('vor')}</button></div>
 ${F.young?`<p class="dim" style="margin-top:20px">${S.p.preg?'Kalorien zählen gibt es in der Schwangerschaft und Stillzeit nicht. Dein Körper braucht jetzt genug von allem.':'Kalorien zählen gibt es hier erst ab 18. Du wächst noch und brauchst genug von allem.'}</p>`:`<div style="height:14px"></div>${AVO.sagt('koch','<p><b>Willst du mitschreiben, was du isst?</b> Mit Strichcode-Scanner und Suche. Du kannst es jederzeit wieder ausschalten.</p><button class="lk" data-a="tbart" data-v="mz">Tagebuch einschalten</button>')}`}`}
function vWoche(){
 const m=woM||PLAN.monday(),t=today(),F=ziel(),T=Array.from({length:7},(_,i)=>{const d=addD(m,i),s=tagS(d);return{d,s,z:zT(d)+sport(d)}}),V=T.filter(x=>x.s),mx=Math.max(F.kcal*1.15,...T.map(x=>Math.max(x.s?x.s[0]*1.08:0,x.s?x.z:0))),zi=V.length?V.reduce((a,x)=>a+x.z,0)/V.length:F.kcal,mi=i=>V.reduce((a,x)=>a+x.s[i],0)/(V.length||1),k=mi(0),df=Math.round((k-zi)/10)*10;
 const W=S.w.filter(w=>w.d>=addD(m,-1)&&w.d<=addD(m,7)).sort((a,b)=>a.d<b.d?-1:1),dw=W.length>1?W[W.length-1].kg-W[0].kg:null;
 const txt=!V.length?'In dieser Woche ist nichts eingetragen.':V.length<3?'Ab drei eingetragenen Tagen siehst du hier, wie gut es zu deinem Ziel passt.':k<zi*.75?'Das ist wenig. Iss genug, damit du Kraft und Muskeln behältst.':Math.abs(df)<=zi*.08?'Das passt gut zu deinem Ziel.':df>0?`Das sind etwa ${num(df,0)} kcal mehr als dein Ziel. Oft hilft es schon, bei Getränken und Snacks zu sparen.`:`Das sind etwa ${num(-df,0)} kcal weniger als dein Ziel.${F.cut?' Bleib nicht dauerhaft so tief.':''}`;
 return`<div class="tagw"><button class="ib" data-a="wo" data-v="${addD(m,-7)}" aria-label="Woche zurück">${ic('zur')}</button><h3>${m===PLAN.monday()?'Diese Woche':`${dat(m)} bis ${dat(addD(m,6))}`}</h3><button class="ib" data-a="wo" data-v="${addD(m,7)}" ${m<PLAN.monday()?'':'disabled'} aria-label="Woche vor">${ic('vor')}</button></div>
 <div class="wob"><div class="zl" style="bottom:${zi/mx*100}%"><span>Ziel ${num(zi,0)}</span></div>${T.map((x,i)=>`<button data-a="wotag" data-v="${x.d}" ${x.d>t?'disabled':''} aria-label="${TAG[i]}: ${x.s?num(x.s[0],0)+' Kilokalorien':'nichts eingetragen'}">${x.s?`<small>${num(x.s[0],0)}</small><i style="height:${Math.max(1.5,x.s[0]/mx*100)}%"></i>`:''}</button>`).join('')}</div><div class="wot">${T.map((x,i)=>`<span class="${x.d===t?'jetzt':''}">${TG[i]}</span>`).join('')}</div>
 ${V.length?`<h2>Im Schnitt pro Tag</h2><div class="werte"><div><b>${num(k,0)}</b>kcal</div><div><b>${num(mi(1),0)} g</b>Eiweiß</div><div><b>${num(mi(2),0)} g</b>Kohlenh.</div><div><b>${num(mi(3),0)} g</b>Fett</div></div>`:''}
 <p style="margin:18px 0 0">${V.length?`Eingetragen an ${V.length} ${V.length===1?'Tag':'Tagen'}. `:''}${txt}</p>${dw!=null?`<p style="margin:10px 0 0">Gewicht in dieser Woche: ${dw>0?'+':dw<0?'−':'±'}${num(Math.abs(dw))} kg.</p>`:''}
 ${V.length?`<div class="mehr"><details><summary><b>Alle Tage als Tabelle</b>${ic('vor')}</summary><table class="nwt"><tr><th></th><th>kcal</th><th>Eiweiß</th><th>KH</th><th>Fett</th></tr>${T.map((x,i)=>x.s?`<tr><td>${TG[i]}</td>${[0,1,2,3].map(j=>`<td>${num(x.s[j],0)}</td>`).join('')}</tr>`:'').join('')}</table></details></div>`:''}`}
const rz=(r,a,v)=>{const n=PLAN.calc(r);return`<div class="essz"><button data-a="${a}" data-v="${v}"><b>${r.n}</b><small>${r.m} Min., ${kc()?n.k+' kcal, ':''}${n.e} g Eiweiß</small></button><span></span>${herz('r:'+r.id)}</div>`};
const gz=g=>`<div class="essz"><button data-a="ger" data-v="${g.id}"><b>${esc(g.n||'Neues Gericht')}</b><small>Dein Gericht, ${kc()?num(gerV(g)[0],0)+' kcal, ':''}${num(gerV(g)[1],0)} g Eiweiß pro Portion</small></button><span></span>${herz('g:'+g.id)}</div>`;
function vRezepte(){
 const FI={fav:['Favoriten',r=>S.fav[r.id]],alle:['Alle',()=>1],f:['Frühstück',r=>r.t==='f'],h:['Hauptgerichte',r=>r.t==='h'],s:['Snacks',r=>r.t==='s'],eig:['Eigene',()=>0]},L=REZ.filter(r=>PLAN.fits(r,S.p)&&FI[rezF][1](r)),G=Object.values(S.ger),g=rezF==='eig'?G:rezF==='fav'?G.filter(x=>S.fav['g:'+x.id]):[];
 return`<div class="chips quer">${Object.entries(FI).map(([k,f])=>`<button class="chip" data-a="rezf" data-v="${k}" aria-pressed="${rezF===k}">${f[0]}</button>`).join('')}</div>${g.map(gz).join('')}${L.map(r=>rz(r,'rez','x|'+r.id)).join('')}${rezF==='fav'&&!L.length&&!g.length?'<div class="leerf">'+ic('herz')+'<h3>Noch keine Favoriten</h3><p>Tippe bei einem Rezept auf das Herz. Dann findest du es hier wieder.</p><button class="btn zwei" data-a="rezf" data-v="alle">Rezepte ansehen</button></div>':''}${rezF==='eig'?`${g.length?'':'<p style="margin:10px 0 18px">Speichere hier deine eigenen Gerichte. Du wählst die Zutaten, die Nährwerte rechnet die App aus.</p>'}<button class="btn gr" style="margin-top:16px" data-a="gerneu">Neues Gericht anlegen</button>`:''}${rezF!=='fav'&&rezF!=='eig'&&!L.length?'<p>Dafür gibt es gerade kein Rezept, das zu deinen Angaben passt.</p>':''}<div class="mehr"><button data-a="eink"><b>Einkaufsliste</b>${ic('vor')}</button></div>`}

// ---------- Suche
// Schreibweisen angleichen: Umlaute, doppelte Buchstaben, th, ph, gh, ck
const norm=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/([aou])e/g,'$1').replace(/cch?|ck/g,'k').replace(/([gt])h/g,'$1').replace(/ph/g,'f').replace(/([a-z])\1+/g,'$1');
// "250 g Topfen" oder "2 Eier": die Menge steckt schon im Suchwort
const mengeQ=q=>{const m=/^(\d+(?:[.,]\d+)?)\s*(kg|g|gramm|ml|l|liter|stk|stück|x)?\s+([^%\d].+)$/i.exec((q||'').trim());if(!m)return null;const n=zahl(m[1]),u=(m[2]||'').toLowerCase();return n>0?{n:u==='kg'||u==='l'||u==='liter'?n*1000:n,g:/^(kg|g|gramm|ml|l|liter)$/.test(u),r:m[3]}:null};
const vorQ=f=>{const M=mengeQ(hier()?.q);if(!M)return vor(f);if(f.u!=='p'&&(M.g||M.n>=30))return[M.n,f.u,1];const p=f.pt[0];return M.g?vor(f):p?[M.n,p[0],p[1]]:f.u==='p'?[M.n,'Portion',1]:vor(f)};
const dist=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i),pp;for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}pp=p;p=c}return p[b.length]};
let IDX=null;
// Die Liste steht nach Gruppen, das Übliche zuerst: bei Gleichstand zählt diese Reihenfolge
const alle=()=>{IDX=IDX||[...Object.values(LM).map((f,i)=>[f.id,norm(f.n),norm(f.s||''),i*.0015]),...REZ.map(r=>['r:'+r.id,norm(r.n),'',.5])];return[...Object.values(S.ger).map(g=>['g:'+g.id,norm(g.n||''),'']),...Object.values(S.prod).filter(p=>p.id[0]!=='l').map(p=>[p.id,norm(p.n),norm((p.b||'')+' '+(p.c||''))]),...IDX]};
function finde(q){
 let T=norm(mengeQ(q)?.r??q).split(/[\s,()-]+/).filter(Boolean);const W=T.filter(t=>!/^(mit|und|ohne|in|im|vom|von|der|die|das|ein|eine|oder)$/.test(t)),l=letzt(),A0=alle();if(W.length)T=W;if(!T.length)return[];
 // Bei zusammengesetzten Wörtern zählt das Ende: Rotwein ist ein Wein, Weintrauben sind keiner
 const erst=(x,t)=>!x?0:x===t?10:t.length>2&&x.startsWith(t)&&x.length-t.length<3?9:t.length>3&&x.endsWith(t)?7.5:x.length>3&&t.startsWith(x)&&t.length-x.length<3?7.4:t.length>4&&t.endsWith('n')&&x.endsWith(t.slice(0,-1))?7.1:x.startsWith(t)?7:0;
 const go=(un,teil)=>A0.map(([id,n,s,o])=>{const w=n.split(/[\s,()-]+/),v=s.split(/[\s,()-]+/),kl=/\(([^\s,)]+)/.exec(n)?.[1];let p=0,z=0;for(const t of T){const g=Math.max(erst(w[0],t),erst(kl,t)-.3,v.includes(t)?7.2:0)||(w.includes(t)?6:w.some(x=>x.startsWith(t))?5:v.some(x=>x.startsWith(t))?3.5:t.length>2&&n.includes(t)?2:t.length>3&&s.includes(t)?1:un&&t.length>3&&[...w,...v].some(x=>x.length>3&&dist(t,x.slice(0,t.length+(x.length===t.length+1?1:0)))<=(t.length>6?2:1))?1:0);if(!g){if(teil)continue;return null}if(teil&&g<5)continue;p+=g;z++}
  return z?[id,p-n.split(' (')[0].length*.001-(o||0)+(l.has(id)?4:0)+(S.fav[favK(id)]?3:0)+(id[0]==='p'||id[0]==='g'?1.5:0)-(id[0]==='r'?1.5:0)]:null}).filter(Boolean).sort((a,b)=>b[1]-a[1]).slice(0,30).map(x=>nahr(x[0])).filter(Boolean);
 let L=go(0);if(!L.length)L=go(1);return L.length||T.length<2?L:go(0,1)}
const lz=(f,_,L)=>{const x=vorQ(f),w=wert({v:f.v,u:f.u,x}),B=L?.some(y=>BILD.da(y.id));return`<div class="essz lz${B?' mb':''}"><button data-a="prod" data-v="${esc(f.id)}">${B?BILD.mini(f.id,f.n):''}<b>${esc(f.n)}</b><small>${f.b?esc(f.b)+', ':f.ger?'Dein Gericht, ':f.rez?'Rezept, ':''}${mg(f.u,x)}</small></button>${kz(w[0])}${plus('schnell',esc(f.id),esc(f.n)+' gleich eintragen')}</div>`};
const titel=st=>st.typ==='ger'?'Zutat hinzufügen':(mz()?SN[st.m]:'Essen eintragen')+(st.d===today()?'':', '+tn(st.d));
function vAdd(st){return[titel(st),`<div class="suchz"><input class="in" type="search" id="lsuch" enterkeyhint="search" autocomplete="off" autocapitalize="off" placeholder="Apfel, Brot, Joghurt …" aria-label="Lebensmittel suchen" value="${esc(st.q||'')}"><button class="scb" data-a="scan" aria-label="Strichcode scannen">${ic('scan')}</button></div><div id="lerg">${erg(st)}</div><div class="fuss"><button class="btn zwei" data-a="zu">Fertig</button></div>`]}
function erg(st){
 const q=(st.q||'').trim();
 if(q.length>1){const L=finde(q),o=st.on,g=gross(),w=g?BLS.such(mengeQ(q)?.r??q,30,c=>L.some(f=>f.id==='b:'+c)).map(c=>nahr('b:'+c)):[],a=st.mehr?30:8,b=st.mehr?30:L.length?5:10;
  return`${L.slice(0,a).map(lz).join('')}${w.length?(L.length?'<h2>Weitere Lebensmittel</h2>':'')+w.slice(0,b).map(lz).join(''):''}${!L.length&&!w.length?`<p style="margin:16px 0">${g||BL!==1?`In der eingebauten Liste ist „${esc(q)}“ nicht dabei.`:'Suche läuft …'}</p>`:''}${L.length>a||w.length>b?`<button class="btn zwei" style="margin-top:14px" data-a="mehrl">Mehr zeigen</button>`:''}
  ${o?.lade?'<p class="dim" style="margin:18px 0">Suche läuft …</p>':o?.L?`<h2>Produkte aus dem Internet</h2>${o.L.map(id=>nahr(id)).filter(Boolean).map(lz).join('')||'<p>Dazu gibt es auch dort nichts Passendes.</p>'}<p class="dim" style="margin-top:14px">Daten: <a href="https://at.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a></p>`:o?.fehler?`<p style="margin:18px 0 8px">${o.fehler}</p>`:''}
  ${o?.L||o?.lade?'':`<button class="btn zwei" style="margin-top:16px" data-a="online">Markenprodukte im Internet suchen</button>`}
  <p style="margin:12px 0 0;text-align:center"><button class="lk" data-a="pneu">Nicht dabei? Selbst anlegen</button></p>`}
 const T=st.typ==='tag',E=T?eint(st.d).filter(e=>!mz()||e.m===st.m):[],g=addD(st.d||today(),-1),G=T&&!E.length?eint(g).filter(e=>!mz()||e.m===st.m):[],R=[...letzt().keys()].slice(0,25).map(nahr).filter(Boolean),V=Object.keys(S.fav).map(k=>nahr(/^[lpgb]:/.test(k)?k:'r:'+k)).filter(Boolean),P=[...Object.values(S.ger).map(x=>nahr('g:'+x.id)),...Object.values(S.prod).filter(p=>p.q==='eig').map(p=>nahr(p.id))];
 const t=st.t||(R.length?'zu':V.length?'fav':'zu'),L={zu:R,fav:V,eig:P}[t],leer={zu:'Was du einträgst, findest du hier beim nächsten Mal sofort wieder.',fav:'Tippe bei einem Lebensmittel oder Rezept auf das Herz, dann steht es hier.',eig:'Hier stehen deine eigenen Produkte und Gerichte.'}[t];
 return`${E.length?`<p class="drin"><b>Schon drin:</b> ${E.map(e=>esc(e.n)).join(', ')} (${num(summe(E)[0],0)} kcal)</p>`:''}
 <button class="btn gr" style="margin:14px 0 4px" data-a="scan">${ic('scan')}Strichcode scannen</button>
 ${G.length?`<button class="hak" data-a="gestern"><span class="plus" aria-hidden="true">${ic('plus')}</span><span><b style="font-weight:600">${mz()?SN[st.m]+' wie':'Alles wie'} ${st.d===today()?'gestern':'am Tag davor'}</b><br><small>${G.map(e=>esc(e.n)).join(', ')}</small></span></button>`:''}
 <div class="chips" style="margin:16px 0 6px">${[['zu','Zuletzt'],['fav','Favoriten'],['eig','Eigene']].map(c=>`<button class="chip" data-a="addt" data-v="${c[0]}" aria-pressed="${t===c[0]}">${c[1]}</button>`).join('')}</div>${L.map(lz).join('')||`<p class="dim" style="margin:14px 0">${leer}</p>`}
 <div class="mehr"><button data-a="pneu"><b>Eigenes Produkt anlegen</b>${ic('vor')}</button>${st.typ==='tag'?`<button data-a="gerneu"><b>Eigenes Gericht aus Zutaten</b>${ic('vor')}</button><button data-a="kcal"><b>Nur Kalorien eintragen</b>${ic('vor')}</button>`:''}</div>`}

// ---------- Produktseite
const gk=x=>x==null?'–':num(x)+'\u00a0g',kach4=w=>`<div><b>${num(w[0],0)}</b>kcal</div><div><b>${gk(w[3])}</b>Fett</div><div><b>${gk(w[2])}</b>Kohlenh.</div><div><b>${gk(w[1])}</b>Eiweiß</div>`;
function tabelle(f,x){const w=wert({v:f.v,u:f.u,x}),F=ziel(),Z=[F.kcal,F.e,F.c,F.f,F.zu,F.ba,F.gs,F.sa],g=(q,i)=>q==null?'<span class="dim">k. A.</span>':i?num(q,i===7?2:1)+' g':num(q,0)+' kcal';
 return`<table class="nwt"><tr><th></th>${f.u==='p'?'':`<th>pro 100 ${f.u}</th>`}<th>${f.u==='p'?mg('p',x):'deine Menge'}</th><th>vom Ziel</th></tr>${[[0,'Energie'],[3,'Fett'],[6,'davon gesättigt',1],[2,'Kohlenhydrate'],[4,'davon Zucker',1],[5,'Ballaststoffe'],[1,'Eiweiß'],[7,'Salz']].map(([i,n,k])=>`<tr><td${k?' class="ein"':''}>${n}</td>${f.u==='p'?'':`<td>${g(f.v[i],i)}${i?'':`<br><small>${num(f.v[0]*4.184,0)} kJ</small>`}</td>`}<td>${g(w[i],i)}</td><td>${w[i]==null?'':Math.round(w[i]/Z[i]*100)+' %'}</td></tr>`).join('')}</table>`}
const komisch=f=>{const[k,e,c,t,,b]=f.v;if(f.u==='p'||/^[lb]:/.test(f.id||'')&&f.q!=='eig')return false;if(f.q==='eig'&&!e&&!c&&!t)return false;const m=e*4+c*4+t*9+(b||0)*2;return k>925||e+c+t>104||(k>25&&(m<k*.62&&f.u!=='ml'||m>k*1.4))};
function vProd(st){
 const f=st.f,x=st.x,U=einh(f),n=x[1];if(!U.some(q=>q[0]===n))U.unshift([n,x[2]]);const inG=st.typ==='ger',w=wert({v:f.v,u:f.u,x}),pk=f.id?.[0]==='p'?f.pt:[];
 const foto=f.id&&(f.id[0]==='p'||S.prod[f.id]?.q==='eig');
 return[esc(f.n),`<div class="pkopf${foto?' mf':''}">${foto?BILD.kachel(f.id):''}<p class="dim">${esc(f.b||'')||(f.ger?'Dein Gericht':f.rez?'Rezept aus Avoki':/^[lb]:/.test(f.id||'')&&f.q!=='eig'?'Durchschnittswerte':'')}</p>${f.id?herz(f.id):''}</div>
 ${komisch(f)?'<div class="info"><p>Diese Werte passen nicht gut zusammen. Vergleiche sie bitte mit der Packung und korrigiere sie unten.</p></div>':''}
 <div class="werte" id="pw">${kach4(w)}</div>
 <p style="font-weight:600;margin:22px 0 8px">Wie viel?</p><div class="menge"><button class="rund2" data-a="mw" data-v="-1" aria-label="Weniger">−</button><input class="in" id="menge" inputmode="decimal" maxlength="6" autocomplete="off" aria-label="Menge" value="${String(r1(x[0],2)).replace('.',',')}"><button class="rund2" data-a="mw" data-v="1" aria-label="Mehr">+</button></div>
 <div class="chips" style="margin-top:12px" role="group" aria-label="Einheit">${U.map((q,i)=>`<button class="chip" data-a="me" data-v="${i}" aria-pressed="${q[0]===n}">${esc(q[0])}${f.u==='p'||['g','ml','Liter'].includes(q[0])?'':` <small>&nbsp;${num(q[1],1)} ${f.u}</small>`}</button>`).join('')}</div>
 ${!inG&&mz()?`<p style="font-weight:600;margin:22px 0 8px">Wofür?${st.d===today()?'':` <span class="dim" style="font-weight:400">(${tn(st.d)})</span>`}</p><div class="chips">${Object.entries(SN).map(([k,t])=>`<button class="chip" data-a="mm" data-v="${k}" aria-pressed="${st.m===k}">${t}</button>`).join('')}</div>`:''}
 ${!st.ed&&!inG&&pk.length?`<h2>Schneller Eintrag</h2>${pk.map((q,i)=>{const y=wert({v:f.v,u:f.u,x:[1,q[0],q[1]]});return`<div class="essz lz"><div><b style="font-weight:600">${q[0]==='Packung'?'Ganze Packung':q[0]} (${num(q[1],1)} ${f.u})</b><small>${y[1]==null&&y[2]==null?'':`${gk(y[3])} Fett, ${gk(y[2])} KH, ${gk(y[1])} Eiweiß`}</small></div>${kz(y[0])}${plus('pq',i,q[0]+' eintragen')}</div>`}).join('')}`:''}
 <h2>Nährwerte</h2><div id="pt">${tabelle(f,x)}</div>
 ${f.q==='off'?'<p class="dim" style="margin-top:12px">Daten: <a href="https://at.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>. Dort tragen Freiwillige die Werte ein.</p>':/^[lb]:/.test(f.id||'')&&f.q!=='eig'?`<p class="dim" style="margin-top:12px">${f.bl||f.id[0]==='b'?'Durchschnittswerte aus dem Bundeslebensmittelschlüssel (Max Rubner-Institut), gerundet.':'Übliche Richtwerte.'} Beim Kochen und je nach Marke weichen sie etwas ab.</p>`:''}
 <div class="mehr">${f.rez?`<button data-a="rez" data-v="x|${f.rez}"><b>Rezept ansehen</b>${ic('vor')}</button>`:f.ger?`<button data-a="ger" data-v="${f.ger}"><b>Gericht bearbeiten</b>${ic('vor')}</button>`:`<button data-a="pkorr"><b>Werte korrigieren</b>${ic('vor')}</button>`}${inG||f.ger?'':`<button data-a="pger"><b>Zu einem Gericht hinzufügen</b>${ic('vor')}</button>`}${f.id?.[0]==='p'&&S.prod[f.id]?.q==='eig'&&!st.ed?`<button data-a="pweg"><b>Eigenes Produkt löschen</b>${ic('vor')}</button>`:''}</div>
 <div class="fuss">${st.ed?`<button class="btn gr" data-a="ein">Änderung speichern</button><p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="ezweg">Eintrag löschen</button></p>`:`<button class="btn gr" data-a="ein">${inG?'Zum Gericht geben':'Eintragen'}</button>`}</div>`]}
// Nur die Zahlen neu zeichnen, damit das Eingabefeld seinen Fokus behält
const neuW=st=>{const w=wert({v:st.f.v,u:st.f.u,x:st.x});$('#pw').innerHTML=kach4(w);$('#pt').innerHTML=tabelle(st.f,st.x)};
const oeff=(f,c,x)=>auf({...c,f,x:x||vor(f)},vProd);
const ctx=()=>{for(let i=ovs.length-1;i>=0;i--){const s=ovs[i].st;if(s?.typ)return{typ:s.typ,d:s.d,m:s.m,id:s.id}}return{typ:'tag',d:tab==='essen'&&tag?tag:today(),m:jetztM()}};

// ---------- Eigenes Produkt
const FE=[[0,'kcal','Energie in kcal','Pflicht'],[3,'fett','Fett in g'],[6,'ges','davon gesättigte Fettsäuren'],[2,'kh','Kohlenhydrate in g'],[4,'zuck','davon Zucker'],[5,'bal','Ballaststoffe'],[1,'eiw','Eiweiß in g'],[7,'salz','Salz in g']];
function vNeu(st){const p=st.p,z=v=>v==null?'':String(v).replace('.',',');
 return[st.alt?'Werte korrigieren':'Eigenes Produkt',`${st.hin?`<div class="info g"><p>${st.hin}</p></div>`:''}${p.c?`<p class="dim">Strichcode ${esc(p.c)}. Beim nächsten Scan wird das Produkt gleich gefunden.</p>`:''}
 ${st.alt?'':`<div class="pkopf" style="margin-bottom:14px">${BILD.kachel(0,st.bild)}<p class="dim">Mach ein Foto, wenn du magst. Es bleibt bei diesem Produkt gespeichert.</p></div>`}
 <label class="fe"><span>Name</span><input class="in" id="n-n" maxlength="60" autocomplete="off" value="${esc(p.n||'')}"></label><label class="fe"><span>Marke (wenn du magst)</span><input class="in" id="n-b" maxlength="40" autocomplete="off" value="${esc(p.b||'')}"></label>
 <p style="font-weight:600;margin:20px 0 8px">Die Werte gelten pro</p><div class="chips">${[['g','100 g'],['ml','100 ml (Getränke)']].map(q=>`<button class="chip" data-a="nu" data-v="${q[0]}" aria-pressed="${p.u===q[0]}">${q[1]}</button>`).join('')}</div>
 <p class="dim" style="margin:14px 0 12px">Schreib die Zahlen einfach vom Etikett ab. Pflicht ist nur die Energie. Was du nicht weißt, bleibt leer.</p>
 <div class="nform">${FE.map(q=>`<label class="fe${[6,4].includes(q[0])?' ein':''}"><span>${q[2]}</span><input class="in" id="n-${q[1]}" inputmode="decimal" maxlength="6" autocomplete="off" value="${z(p.v?.[q[0]])}"></label>`).join('')}</div>
 <h2>Größe (wenn du magst)</h2><div class="row" style="align-items:end"><label class="fe"><span>Ganze Packung in ${p.u}</span><input class="in" id="n-pk" inputmode="decimal" maxlength="6" value="${z(p.pk)}"></label><label class="fe"><span>Eine Portion in ${p.u}</span><input class="in" id="n-po" inputmode="decimal" maxlength="6" value="${z(p.po)}"></label></div>
 <p class="fehler" id="n-f" role="alert"></p><div class="fuss"><button class="btn gr" data-a="nok">Speichern</button></div>`]}
function lies(st){const p=st.p,g=i=>zahl($('#n-'+i)?.value);p.n=$('#n-n').value.trim();p.b=$('#n-b').value.trim();p.v=p.v||Array(8).fill(null);for(const q of FE)p.v[q[0]]=g(q[1]);p.pk=g('pk')||undefined;p.po=g('po')||undefined}
function pruef(p){const v=p.v;if(!p.n)return'Gib dem Produkt einen Namen.';if(v[0]==null)return'Die Energie in kcal fehlt noch. Achte darauf, nicht die kJ zu nehmen.';if(v[0]>902)return'Mehr als 900 kcal pro 100 g gibt es nicht. Vielleicht sind das die kJ?';if((v[1]||0)+(v[2]||0)+(v[3]||0)>(p.u==='ml'?140:101))return'Fett, Kohlenhydrate und Eiweiß ergeben zusammen mehr als 100 g. Schau bitte noch einmal auf das Etikett.';if(v[6]>v[3])return'Die gesättigten Fettsäuren können nicht mehr sein als das Fett.';if(v[4]>v[2])return'Der Zucker kann nicht mehr sein als die Kohlenhydrate.';return''}
function vKcal(st){const v=st.v||[];const z=x=>x==null?'':String(r1(x)).replace('.',',');return['Nur Kalorien',`<p>Für alles, was du nur ungefähr weißt, zum Beispiel ein Essen im Gasthaus.</p><label class="fe"><span>Was war es?</span><input class="in" id="k-n" maxlength="50" autocomplete="off" placeholder="Schneller Eintrag" value="${esc(st.n||'')}"></label><label class="fe"><span>Energie in kcal</span><input class="in" id="k-k" inputmode="numeric" maxlength="5" value="${z(v[0])}"></label><div class="row" style="align-items:end">${[['e','Eiweiß g',1],['c','Kohlenh. g',2],['f','Fett g',3]].map(q=>`<label class="fe"><span>${q[1]}</span><input class="in" id="k-${q[0]}" inputmode="decimal" maxlength="4" value="${z(v[q[2]])}"></label>`).join('')}</div><p class="fehler" id="k-f" role="alert"></p><div class="fuss"><button class="btn gr" data-a="kok">${st.ed?'Änderung speichern':'Eintragen'}</button>${st.ed?'<p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="ezweg">Eintrag löschen</button></p>':''}</div>`]}

// ---------- Open Food Facts: nur Strichcode oder Suchwort werden gesendet
const FELD='code,product_name,product_name_de,brands,nutriments,serving_quantity,serving_size,product_quantity,product_quantity_unit,quantity';
async function hol(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{return await fetch(u,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'})}finally{clearTimeout(t)}}
function vonOff(p,code){
 const n=p.nutriments||{},z=(k,d=1)=>{const v=parseFloat(n[k+'_100g']);return Number.isFinite(v)&&v>=0?r1(v,d):null};let k=z('energy-kcal',0);const kj=z('energy-kj',0)??z('energy',0);if(k==null&&kj!=null)k=Math.round(kj/4.184);
 const m=Array.isArray(p.brands)?p.brands[0]:String(p.brands||'').split(',')[0],q=[p.product_quantity_unit&&'1 '+p.product_quantity_unit,p.quantity,p.serving_size].join(' '),u=/^(ml|g)$/.test(p.product_quantity_unit)?p.product_quantity_unit:/\d\s*(ml|cl|dl|l|liter|litre)\b/i.test(q)&&!/\d\s*(g|kg)\b/i.test(q)?'ml':'g',pq=parseFloat(p.product_quantity),sq=parseFloat(p.serving_quantity),nm=String(p.product_name_de||p.product_name||'').trim(),b=String(m||'').replace(/^\w\w:/,'').trim();
 let sa=z('salt',2);if(sa==null){const na=parseFloat(n.sodium_100g);if(Number.isFinite(na))sa=r1(na*2.5,2)}
 return{id:'p:'+(p.code||code),c:String(p.code||code),n:(nm||b||'Produkt ohne Namen').slice(0,70),b:nm?b.slice(0,40):'',u,v:[k,z('proteins'),z('carbohydrates'),z('fat'),z('sugars'),z('fiber'),z('saturated-fat'),sa],pk:pq>0&&pq<2e4?r1(pq):undefined,po:sq>0&&sq<2e3&&sq!==pq?r1(sq):undefined,q:'off'}}
async function codeDa(c,k){
 const o=hier(),b={typ:k.typ,d:k.d,m:k.m,id:k.id},zeigt=o&&(o.scan||o.c)?ersetz:auf,p=Object.values(S.prod).find(p=>p.c===c);if(p){const f=prod(p);return zeigt({...b,f,x:vor(f)},vProd)}
 const st={...b,c,lade:1};zeigt(st,vCode);const zeig=()=>{if(hier()===st)paint()};
 if(vorschau){st.lade=0;st.vs=1;return zeig()}
 try{const r=await hol(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${FELD}`);st.lade=0;if(r.status===404){st.leer=1;return zeig()}if(!r.ok){st.netz=r.status===429?'Das waren viele Abfragen auf einmal. Warte eine Minute und versuch es noch einmal.':1;return zeig()}
  const j=await r.json();if(!j.product||j.status===0){st.leer=1;return zeig()}const f=vonOff(j.product,c);f.c=c;f.id='p:'+c;if(hier()!==st)return;
  if(f.v[0]==null){f.q='eig';return ersetz({...b,p:f,hin:'Dieses Produkt ist bekannt, aber die Nährwerte fehlen noch. Schreib sie bitte vom Etikett ab.'},vNeu)}
  TMP[f.id]=f;const g=prod(f);ersetz({...b,f:g,x:vor(g)},vProd)}
 catch{st.lade=0;st.netz=1;zeig()}}
function vCode(st){return['Strichcode',st.lade?`<p style="margin-top:30px;text-align:center">Suche das Produkt …</p><p class="dim" style="text-align:center">${esc(st.c)}</p>`:`<h2 style="margin-top:10px">${st.netz?'Gerade keine Verbindung':'Noch nicht bekannt'}</h2><p>${st.netz?(typeof st.netz==='string'?st.netz:'Die Produktdaten kommen aus dem Internet. Du kannst das Produkt auch gleich selbst anlegen.'):st.vs?'In dieser Vorschau ist die Suche im Internet noch aus. Selbst anlegen geht schon.':'Dieses Produkt kennt noch niemand. Leg es einmal an, dann findet es der Scanner beim nächsten Mal sofort.'}</p><p class="dim">Strichcode ${esc(st.c)}</p><button class="btn gr" data-a="pneu" data-v="${esc(st.c)}">Selbst anlegen</button>${st.netz?`<button class="btn zwei" style="margin-top:10px" data-a="nochmal" data-v="${esc(st.c)}">Noch einmal suchen</button>`:''}<button class="btn zwei" style="margin-top:10px" data-a="scan">Anderen Code scannen</button>`]}
async function online(st){
 const q=(st.q||'').trim(),zeig=()=>{if(hier()===st&&$('#lerg'))$('#lerg').innerHTML=erg(st)};if(q.length<2||st.on?.lade)return;
 if(vorschau){st.on={fehler:'Die Suche nach Markenprodukten geht in der fertigen App. In dieser Vorschau ist sie noch aus.'};return zeig()}
 if(cache[q]){st.on={L:cache[q]};return zeig()}st.on={lade:1};zeig();const mein=st.on;
 try{const w=q.replace(/[^\p{L}\p{N}\s]/gu,' ').trim(),r=await hol('https://search.openfoodfacts.org/search?q='+encodeURIComponent(`${w} countries:("en:austria" OR "en:germany" OR "en:switzerland")`)+'&langs=de&page_size=24&fields='+FELD);if(!r.ok)throw r.status;const j=await r.json();
  const L=[];for(const h of j.hits||[]){const f=vonOff(h,h.code);if(!h.code||f.v[0]==null||f.v[1]==null&&f.u!=='ml'||komisch(f)||L.some(i=>TMP[i].n===f.n&&TMP[i].b===f.b))continue;TMP[f.id]=S.prod[f.id]||f;L.push(f.id)}cache[q]=L;if(st.on===mein)st.on={L}}
 catch(e){if(st.on===mein)st.on={fehler:e===429?'Das waren viele Abfragen auf einmal. Warte bitte eine Minute.':'Gerade keine Verbindung zur Produktsuche. Versuch es später noch einmal oder leg das Produkt selbst an.'}}
 zeig()}

// ---------- Eigene Gerichte
function vGer(st){const g=S.ger[st.gid];if(!g)return['Gericht','<p>Dieses Gericht gibt es nicht mehr.</p>'];const w=gerV(g);
 return[g.n?esc(g.n):'Neues Gericht',`<div class="pkopf unten">${BILD.kachel('g:'+st.gid)}<label class="fe"><span>Name</span><input class="in" id="g-n" maxlength="50" autocomplete="off" value="${esc(g.n)}" placeholder="Zum Beispiel Omas Gulasch"></label></div>
 <p style="font-weight:600;margin:18px 0 8px">Reicht für</p><div class="menge"><button class="rund2" data-a="gp" data-v="-1" aria-label="Weniger Portionen">−</button><b>${g.p} ${g.p===1?'Portion':'Portionen'}</b><button class="rund2" data-a="gp" data-v="1" aria-label="Mehr Portionen">+</button></div>
 <h2>Zutaten</h2>${g.z.map((z,i)=>`<div class="essz lz"><button data-a="gz" data-v="${i}"><b>${esc(z.n)}</b><small>${mg(z.u,z.x)}</small></button>${kz(wert(z)[0])}<button class="ib" data-a="gzweg" data-v="${i}" aria-label="${esc(z.n)} entfernen">${ic('zu')}</button></div>`).join('')||'<p class="dim">Noch keine Zutaten.</p>'}<button class="btn zwei" style="margin-top:14px" data-a="gadd">Zutat hinzufügen</button>
 ${g.z.length?`<h2>Pro Portion</h2><div class="werte">${kach4(w)}</div><div style="margin-top:14px">${tabelle({v:w,u:'p'},[1,'Portion',1])}</div>`:''}
 <h2>Zubereitung</h2><textarea class="in" id="g-s" rows="5" maxlength="3000" placeholder="Wenn du magst: Schritt für Schritt, eine Zeile pro Schritt">${esc(g.s||'')}</textarea>
 <p style="margin:16px 0 0"><button class="lk" data-a="gweg">Gericht löschen</button></p>
 <div class="fuss">${an()&&g.z.length?'<div class="row"><button class="btn zwei" data-a="zu">Fertig</button><button class="btn gr" data-a="gein">Eintragen</button></div>':'<button class="btn gr" data-a="zu">Speichern</button>'}</div>`]}
const vGw=st=>['Zu welchem Gericht?',`${Object.values(S.ger).map(g=>`<button class="ueb" style="grid-template-columns:minmax(0,1fr) auto;min-height:60px" data-a="gwahl" data-v="${g.id}"><span><b>${esc(g.n||'Neues Gericht')}</b><small>${g.z.length} ${g.z.length===1?'Zutat':'Zutaten'}</small></span><span class="ib">${ic('vor')}</span></button>`).join('')}<button class="btn gr" style="margin-top:18px" data-a="gwahl" data-v="neu">Neues Gericht</button>`];
const gNeu=()=>{const id=Date.now().toString(36);S.ger[id]={id,n:'',p:1,z:[],s:''};return id};
const leeren=()=>{for(const k in S.ger)if(!S.ger[k].n&&!S.ger[k].z.length&&!S.ger[k].s)delete S.ger[k]};

// ---------- Tagesziel
function vZiel(){
 const F=ziel(),p=S.p,B=PLAN.BMI(p),Z=F.voll,s=tagS(today()),a={ab:'Abnehmen',halten:'Halten',zu:'Zunehmen'}[F.z];
 if(F.young)return['Mein Tagesziel',`<p>${F.e} g Eiweiß, viel Gemüse und ${num(F.water,2)} Liter Wasser am Tag. Ein Kalorienziel gibt es für dich nicht, iss dich satt.</p>`];
 const j=[.4,.55,.75][p.job??0]+1;
 return['Mein Tagesziel',`<div class="werte" style="margin:4px 0 18px"><div><b>${num(F.kcal,0)}</b>kcal</div><div><b>${F.e} g</b>Eiweiß</div><div><b>${F.c} g</b>Kohlenh.</div><div><b>${F.f} g</b>Fett</div></div>
 <h2>So ist es gerechnet</h2><table><tr><td>Grundumsatz<br><small>so viel braucht dein Körper in Ruhe</small></td><td><b>${num(F.bmr,0)}</b></td></tr><tr><td>Mit deinem Alltag${an()?'':' und Training'}<br><small>${['meist sitzend','gemischt','körperlich'][p.job??0]}</small></td><td><b>${num(Z,0)}</b></td></tr><tr><td>Dein Ziel: ${a}</td><td><b>${F.auto-Z>0?'+':F.auto<Z?'−':''}${num(Math.abs(F.auto-Z),0)}</b></td></tr>${p.eig?`<tr><td>Von dir festgelegt</td><td><b>${num(F.kcal,0)}</b></td></tr>`:''}</table>
 ${F.kein==='alt'?'<div class="info g"><p>Ab 65 rechnen wir nur mit einem Minus, wenn der BMI über 30 liegt. Beim Abnehmen gehen sonst schnell Muskeln verloren, und die brauchst du. Bewegung und genug Eiweiß bringen dir mehr.</p></div>':F.kein?'<div class="info g"><p>Dein Gewicht ist schon niedrig. Deshalb rechnen wir ohne Minus.</p></div>':''}${F.cut&&F.alt?'<div class="info"><p>Sprich das Abnehmen bitte mit deiner Ärztin oder deinem Arzt ab. Mit über 65 ist es wichtig, dabei Muskeln zu behalten.</p></div>':''}
 ${an()?'<p class="dim" style="margin-top:14px">Sport zählt dazu, sobald du ihn gemacht hast. Wir rechnen ihn vorsichtig, damit du dich nicht verschätzt.</p>':''}${FAST.zielT()?`<div class="info g"><p>${FAST.zielT()}</p></div>`:''}
 ${s?`<h2>Heute gegessen</h2>${tabelle({v:s,u:'p'},[1,'Heute',1]).replace('1 Heute','heute')}<p class="dim" style="margin-top:10px">Zucker, Salz und gesättigte Fettsäuren sind nur so genau wie die Angaben der Produkte.</p>`:''}
 <h2>Dein BMI: ${num(B.b)}</h2><p>${B.t?`Das liegt ${B.t}${B.b>=18.5&&B.b<25?'':' (18,5 bis 24,9)'}. `:''}${p.age>=65?'Im Alter darf er ruhig etwas höher sein. ':''}Der BMI kennt nur Größe und Gewicht. Muskeln sieht er nicht.</p>
 <h2>Eigenes Ziel festlegen</h2><p class="dim">Zum Beispiel, wenn du eine Vorgabe von deiner Ernährungsberatung hast.</p><div class="row"><input class="in" id="z-k" inputmode="numeric" maxlength="4" aria-label="Eigenes Ziel in kcal" placeholder="kcal pro Tag" value="${p.eig||''}"><button class="btn fix" style="width:auto" data-a="zok">Übernehmen</button></div><p class="fehler" id="z-f" role="alert"></p>${p.eig?'<button class="lk" data-a="zauto">Zurück zum berechneten Ziel</button>':''}
 <h2>Eiweiß, Kohlenhydrate und Fett</h2><p class="dim">Das sind die Makros. Die Automatik passt für die meisten.</p><div class="chips">${[['auto','Automatisch'],['e','Mehr Eiweiß'],['k','Weniger Kohlenhydrate'],['eig','Selbst festlegen']].map(q=>`<button class="chip" data-a="mak" data-v="${q[0]}" aria-pressed="${F.mak===q[0]}">${q[1]}</button>`).join('')}</div>${F.mak==='eig'?`<div class="row" style="align-items:end;margin-top:14px"><label class="fe"><span>Eiweiß in g</span><input class="in" id="m-e" inputmode="numeric" maxlength="3" value="${F.e}"></label><label class="fe"><span>Fett in g</span><input class="in" id="m-f" inputmode="numeric" maxlength="3" value="${F.f}"></label></div><p id="m-c" role="status">Der Rest sind ${F.c} g Kohlenhydrate.</p><p class="fehler" id="m-x" role="alert"></p><button class="btn zwei" data-a="makok">Übernehmen</button>`:F.mak==='auto'?'':`<p style="margin:12px 0 0">Das sind ${F.e} g Eiweiß, ${F.c} g Kohlenhydrate und ${F.f} g Fett.</p>`}${F.mak!=='auto'&&(F.alt||p.health)?'<div class="info"><p>Mit einer Nierenerkrankung oder Diabetes besprich die Aufteilung bitte zuerst ärztlich.</p></div>':''}
 <p class="dim" style="margin:26px 0 34px">Alle Werte sind Schätzungen. Dein Hunger und dein Gefühl zählen mehr als eine Zahl. Wenn dich das Zählen stresst, schalte das Tagebuch in den Einstellungen aus.</p>`]}

// ---------- Rezepte und Einkauf
const meng=(z,g)=>{const F=/milch$/.test(z)?'ml':'g';if(z==='ei'){const n=Math.max(1,Math.round(g/60));return n+(n>1?' Eier':' Ei')}if(z==='oel'){const t=Math.max(.5,Math.round(g/4.5*2)/2);return num(t)+' TL'}return(g>=1000?num(g/1000,1)+(F==='g'?' kg':' l'):(g<20?Math.round(g):Math.round(g/5)*5)+' '+F)};
const vRez=(slot,x)=>()=>{let r,f=1;const frei=slot==='x';if(frei)r=RZ[x];else{const m=mahl(x)[slot]||PLAN.meals(S.p,x,S.eat[x]?.sw,an()?1:0)[slot];r=m.r;f=m.f}
 const v=PLAN.calc(r,f),al=[['g','Gluten'],['d','Milch'],['n','Nüsse'],['e','Ei'],['s','Soja'],['f','Fisch']].filter(a=>v.tags.includes(a[0])).map(a=>a[1]);
 const plan=r.t==='h'?`<p style="margin:0 0 8px;font-weight:500;text-align:center">Heute einplanen als</p><div class="row"><button class="btn zwei" data-a="einplan" data-v="m|${r.id}">Mittagessen</button><button class="btn zwei" data-a="einplan" data-v="a|${r.id}">Abendessen</button></div>`:`<button class="btn zwei" data-a="einplan" data-v="${r.t}|${r.id}">Heute einplanen</button>`;
 return[r.n,`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><p class="dim" style="margin:0">${r.m} Minuten, 1 Portion</p><button class="chip herz" data-a="fav" data-v="${r.id}" aria-pressed="${!!S.fav[r.id]}">${ic('herz')}${S.fav[r.id]?'Gespeichert':'Speichern'}</button></div>
 <h2>Nährwerte</h2><table class="nw">${[kc()&&['Energie',num(v.k)+' kcal'],['Eiweiß',v.e+' g'],['Kohlenhydrate',v.c+' g'],['davon Zucker',v.z+' g',1],['Ballaststoffe',v.b+' g'],['Fett',v.f+' g']].filter(Boolean).map(q=>`<tr><td${q[2]?' style="padding-left:18px"':''}>${q[0]}</td><td><b>${q[1]}</b></td></tr>`).join('')}</table>
 <h2>Zutaten</h2><table>${Object.entries(r.z).map(([z,g])=>`<tr><td>${ZUT[z][0]}</td><td>${meng(z,g*f)}</td></tr>`).join('')}</table>${r.w?`<p class="dim" style="margin-top:10px">Außerdem: ${r.w}</p>`:''}
 <h2>Zubereitung</h2>${AVO.sagt('koch',`<ol class="sch">${r.s.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>${liesB('r_'+r.id)}`,{s:'un',c:'neben'})}
 <p class="dim" style="margin:16px 0 0">${al.length?`Enthält ${al.join(', ')}. `:''}Nährwerte sind geschätzt. Bei Allergien immer die Packung prüfen.</p>${!frei?`<p style="margin:14px 0 0"><button class="lk" data-a="wahl" data-v="${slot}|${x}">Anderes Gericht vorschlagen</button></p>`:''}
 <div class="fuss">${an()?`<button class="btn gr" data-a="rezein" data-v="${r.id}|${frei?'':slot}|${frei?'':x}|${f}">Eintragen</button>${frei?`<p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="planen" data-v="${r.id}">Für heute einplanen</button></p>`:''}`:frei?plan:`<button class="btn zwei" data-a="zu">Fertig</button>`}</div>`]};
const vPlanen=id=>()=>{const r=RZ[id];return['Heute einplanen',`<p>${r.n} steht dann als Idee bei der Mahlzeit und kommt auf die Einkaufsliste.</p>${Object.entries(SE).filter(([k])=>r.t==='h'?'ma'.includes(k):k===r.t).map(([k,t])=>`<button class="btn zwei" style="margin-top:10px" data-a="einplan" data-v="${k}|${id}">${t}</button>`).join('')}`]};
const vWahl=(slot,d)=>()=>{const t=slot==='m'||slot==='a'?'h':slot,L=FAST.mahl(d)?FAST.leicht().map(x=>x.r):REZ.filter(r=>r.t===t&&PLAN.fits(r,S.p)),A=L.filter(r=>S.fav[r.id]),B=L.filter(r=>!S.fav[r.id]),z=r=>rz(r,'nimm',`${slot}|${d}|${r.id}`);return[SE[slot]+' wählen',(A.length?`<h2 style="margin-top:8px">Deine Favoriten</h2>${A.map(z).join('')}<h2>Weitere Rezepte</h2>`:'')+B.map(z).join('')+'<div style="height:30px"></div>']};
const vEink=()=>{const T={};for(let i=0;i<einkT;i++){const d=addD(today(),i),M=mahl(d);for(const s in M)if(M[s])for(const z in M[s].r.z)T[z]=(T[z]||0)+M[s].r.z[z]*M[s].f}
 const G=[['Obst und Gemüse',['beeren','banane','apfel','brok','papr','tomate','spinat','gurke','karotte','zwiebel','zucchini','salat','avo','kart','suess']],['Kühlregal',['milch','hafermilch','skyr','quark','joghurt','sojajog','huetten','feta','mozza','ei','huhn','rind','pute','lachs','tofu','raucht','hummus']],['Vorrat',Object.keys(ZUT)]],seen=new Set();
 return['Einkaufsliste',`<p class="dim">Für die vorgeschlagenen Gerichte.</p><div class="chips" style="margin-bottom:8px">${[1,3,7].map(n=>`<button class="chip" data-a="einkt" data-v="${n}" aria-pressed="${einkT===n}">${n===1?'Heute':n+' Tage'}</button>`).join('')}</div>${G.map(g=>{const L=g[1].filter(z=>T[z]&&!seen.has(z));L.forEach(z=>seen.add(z));return L.length?`<h2>${g[0]}</h2>${L.map(z=>`<button class="hak ${S.shop[z]?'an':''}" data-a="kauf" data-v="${z}" aria-pressed="${!!S.shop[z]}">${HK}<span style="flex:1">${ZUT[z][0]}</span><span class="dim">${meng(z,T[z])}</span></button>`).join('')}`:''}).join('')}<div class="fuss row"><button class="btn zwei" data-a="einkneu">Haken löschen</button><button class="btn" data-a="einkteil">Teilen</button></div>`,T]};
// ---------- Andere Bewegung
const vBew=st=>['Bewegung eintragen',`<p>Alles zählt: Spazieren, Garten, Schwimmen.</p><div class="chips">${BEW.map((b,i)=>st.mehr||i<9||st.b===i?`<button class="chip" data-a="bw" data-v="${i}" aria-pressed="${st.b===i}">${b[0]}</button>`:'').join('')}${st.mehr?'':'<button class="chip" data-a="bwm">Mehr …</button>'}</div><p style="font-weight:600;margin:24px 0 8px">Wie lange?</p><div class="chips">${[15,30,45,60,90,120].map(m=>`<button class="chip" data-a="bmin" data-v="${m}" aria-pressed="${st.min===m}">${m} Min.</button>`).join('')}</div><label class="fe" style="margin-top:14px"><span>Oder genau, in Minuten</span><input class="in" id="b-m" inputmode="numeric" maxlength="3" value="${st.min||''}"></label><p class="fehler" id="b-f" role="alert"></p><div class="fuss"><button class="btn gr" data-a="bok">Eintragen${st.b!=null&&st.min?` (${num(PLAN.burn({met:BEW[st.b][1],min:st.min},S.p.kg),0)} kcal)`:''}</button></div>`];

// ---------- Aktionen
const gesagt=(d,e,t)=>toast(t,()=>{weg(d,e.i);frisch()});
const A={
 td(v){tag=v===today()?null:v;tabE='tag';const y=scrollY;render();scrollTo(0,y)},wo(v){woM=v;render()},wotag(v){tag=v;tabE='tag';render();scrollTo(0,0)},
 tbauf(){tag=null;tabE='tag';go('essen')},esst(v){tabE=v;render()},rezf(v){rezF=v;render()},
 tbart(v){S.p.tb=v;(S.p.fr=S.p.fr||{}).tb=1;save();if(ovs.length)paint();else{const y=scrollY;render();if(tab==='essen'&&y>300)scrollTo(0,y)}},
 ziel:()=>sheet(vZiel),
 zok(){const k=zahl($('#z-k').value),F=ziel();if(!k)return $('#z-f').textContent='Bitte gib eine Zahl ein.';if(k<F.mind)return $('#z-f').textContent=`Unter ${num(F.mind,0)} kcal geht es nicht. So viel braucht dein Körper schon in Ruhe.`;if(k>6500)return $('#z-f').textContent='Das ist sehr viel. Bitte prüfe die Zahl.';S.p.eig=Math.round(k/10)*10;save();paint();toast('Dein Ziel ist gespeichert')},
 zauto(){delete S.p.eig;save();paint()},
 mak(v){const F=ziel();if(v==='auto')delete S.p.mak;else S.p.mak=v==='eig'?{a:v,e:F.e,f:F.f}:{a:v};save();paint()},
 makok(){const e=zahl($('#m-e').value),f=zahl($('#m-f').value),F=ziel(),x=!e||!f?'Bitte gib beide Zahlen ein.':e<F.emin?`Unter ${F.emin} g Eiweiß verliert dein Körper Muskeln.`:e>F.emax?`Mehr als ${F.emax} g Eiweiß bringt dir nichts mehr.`:f<F.fmin?`Unter ${F.fmin} g Fett fehlen deinem Körper wichtige Fettsäuren.`:f>F.fmax?`Mehr als ${F.fmax} g Fett passt nicht in dein Tagesziel.`:e*4+f*9>F.kcal*.95?'Eiweiß und Fett ergeben zusammen schon mehr als dein Tagesziel.':'';if(x)return $('#m-x').textContent=x;S.p.mak={a:'eig',e:Math.round(e),f:Math.round(f)};save();paint();toast('Deine Aufteilung ist gespeichert')},
 add(v){const[m,d]=v.split('|');auf({typ:'tag',m,d,q:''},vAdd)},addt(v){hier().t=v;paint()},
 online(){online(hier())},mehrl(){const st=hier();st.mehr=1;$('#lerg').innerHTML=erg(st)},
 prod(v){const f=nahr(v);if(f)oeff(f,ctx(),vorQ(f))},
 schnell(v){const f=nahr(v),c=ctx();if(!f)return;const x=vorQ(f);if(c.typ==='ger'){S.ger[c.id].z.push({q:f.id,n:f.n,b:f.b,u:f.u,x,v:[...f.v]});merk(f);save();toast(`${f.n} ist dabei`)}else{const e=dazu(f,x,c.d,c.m);gesagt(c.d,e,`${f.n} eingetragen`)}const st=hier();if(st&&'q'in st){st.q='';st.on=null}paint()},
 gestern(){const st=hier(),L=eint(addD(st.d,-1)).filter(e=>!mz()||e.m===st.m),N=L.map(e=>dazu({id:e.q,n:e.n,b:e.b,u:e.u,v:e.v},e.x,st.d,e.m));close();toast(`${N.length} ${N.length===1?'Eintrag':'Einträge'} übernommen`,()=>{N.forEach(e=>weg(st.d,e.i));frisch()})},
 ez(v){const[d,i]=v.split('|'),e=eint(d).find(e=>e.i===i);if(!e)return;if(!e.q)return auf({typ:'tag',d,m:e.m,ed:i,n:e.n,v:wert(e)},vKcal);const g=nahr(e.q);auf({typ:'tag',d,m:e.m,ed:i,x:[...e.x],f:{...(g||{}),id:e.q,n:e.n,b:e.b,u:e.u,v:e.v,pt:g?.pt||[]}},vProd)},
 mw(v){const st=hier(),x=st.x,l=x[1],g=l==='g'||l==='ml',s=+v;x[0]=g?Math.max(5,Math.round((x[0]+s*(x[0]+(s<0?-1:0)<50?5:10))*10)/10):l==='Liter'?Math.max(.1,r1(x[0]+s*.1)):s>0?(x[0]<.5?.5:x[0]<1?1:Math.floor(x[0]+1.001)):x[0]>1?Math.max(1,Math.ceil(x[0]-1.001)):x[0]>.5?.5:.25;$('#menge').value=String(r1(x[0],2)).replace('.',',');neuW(st)},
 me(v){const st=hier(),U=einh(st.f);if(!U.some(q=>q[0]===st.x[1]))U.unshift([st.x[1],st.x[2]]);const q=U[v],g=st.x[0]*st.x[2],gr=q[1]===1&&st.f.u!=='p'||q[0]==='Liter';if(q[0]===st.x[1])return;let n=gr?g/q[1]:Math.round(g/q[1]*4)/4;st.x=[gr?r1(n,q[0]==='Liter'?2:0):n>0&&Math.abs(n*q[1]-g)<g*.12?n:1,q[0],q[1]];st.alt1=null;paint()},
 mm(v){hier().m=v;paint()},
 ein(){const st=hier(),n=zahl($('#menge').value);if(!n)return toast('Wie viel war es? Bitte gib eine Menge ein.');if(n*st.x[2]>(st.f.u==='p'?50:2e4))return toast('Das ist sehr viel. Bitte prüfe die Menge.');st.x[0]=n;
  if(st.typ==='ger'){const g=S.ger[st.id],z={q:st.f.id,n:st.f.n,b:st.f.b,u:st.f.u,x:st.x,v:[...st.f.v]};merk(st.f);if(st.gi!=null)g.z[st.gi]=z;else g.z.push(z);save();return zurGer()}
  if(st.ed){const e=eint(st.d).find(e=>e.i===st.ed);if(e){e.x=st.x;e.m=st.m;e.v=[...st.f.v];e.n=st.f.n;LC=null;save()}close();return toast('Geändert')}
  const e=dazu(st.f,st.x,st.d,st.m),o=ovs[ovs.length-2]?.st;if(o&&'q'in o){o.q='';o.on=null}close();gesagt(st.d,e,`${st.f.n} eingetragen`)},
 pq(v){const st=hier(),p=st.f.pt[v],e=dazu(st.f,[1,p[0],p[1]],st.d,st.m);close();gesagt(st.d,e,`${st.f.n} eingetragen`)},
 ezweg(){const st=hier(),r=weg(st.d,st.ed);close();if(r)toast('Eintrag gelöscht',()=>{zurueck(st.d,...r);frisch()})},
 fav(v){if(S.fav[v])delete S.fav[v];else{S.fav[v]=1;const f=/^[lpgb]:/.test(v)&&nahr(v);if(f)merk(f)}save();frisch();toast(S.fav[v]?'In deinen Favoriten gespeichert':'Aus Favoriten entfernt')},
 // Produkte
 scan(){const k=ctx(),o=hier();SCAN.auf(k,o?.c&&!o.p)},nochmal(v){codeDa(v,ctx())},
 pneu(v){const st=hier(),k=ctx(),p={n:!v&&st?.q?st.q.trim().replace(/^./,c=>c.toUpperCase()):'',b:'',u:'g',v:Array(8).fill(null),c:v||undefined,q:'eig'};if(v)ersetz({...k,p,c:v},vNeu);else auf({...k,p},vNeu)},
 nu(v){const st=hier();lies(st);st.p.u=v;paint()},
 pkorr(){const st=hier(),f=st.f;auf({typ:st.typ,d:st.d,m:st.m,id:st.id,alt:st,p:{...f,v:[...f.v],pt:undefined}},vNeu)},
 nok(){const st=hier();lies(st);const p=st.p,f=pruef(p);if(f){$('#n-f').textContent=f;return}
  p.v=p.v.map((x,i)=>i>0&&i<4?x??0:x);const id=st.alt?.f.id||(p.c?'p:'+p.c:'p:e'+Date.now().toString(36)),alt=nahr(id);S.prod[id]={id,c:p.c,n:p.n,b:p.b||undefined,u:p.u,v:p.v,pk:p.pk,po:p.po,q:'eig',...(/^[lb]/.test(id)?{pt:p.u===alt?.u?alt.pt:[],s:alt?.s}:{})};delete TMP[id];LC=null;save();if(st.bild)BILD.setz(id,st.bild).then(()=>{if(ovs.length)paint()}).catch(()=>toast('Das Foto konnte nicht gespeichert werden'));
  const g=nahr(id);if(st.alt){st.alt.f={...g};if(!einh(g).some(q=>q[0]===st.alt.x[1]&&q[1]===st.alt.x[2]))st.alt.x=vor(g);close();return toast('Danke, gespeichert')}ersetz({typ:st.typ,d:st.d,m:st.m,id:st.id,f:g,x:vor(g)},vProd);toast('Produkt gespeichert')},
 pweg(){const f=hier().f;BILD.weg(f.id);delete S.prod[f.id];delete S.fav[f.id];LC=null;save();close();toast('Produkt gelöscht')},
 kcal(){const st=hier();auf({typ:'tag',d:st.d,m:st.m},vKcal)},
 kok(){const st=hier(),k=zahl($('#k-k').value);if(!k||k>9000)return $('#k-f').textContent='Wie viele Kalorien ungefähr?';const n=$('#k-n').value.trim()||'Schneller Eintrag',v=[k,zahl($('#k-e').value)||0,zahl($('#k-c').value)||0,zahl($('#k-f').value)||0,null,null,null,null];if(st.ed){const e=eint(st.d).find(e=>e.i===st.ed);Object.assign(e,{n,v,x:[1,'Portion',1],u:'p'});save();close();return toast('Geändert')}const e=dazu({n,u:'p',v},[1,'Portion',1],st.d,st.m);close();gesagt(st.d,e,'Eingetragen')},
 // Gerichte
 gerneu(){auf({gid:gNeu()},vGer)},ger(v){auf({gid:v},vGer)},
 gp(v){const g=S.ger[hier().gid];g.p=Math.min(20,Math.max(1,g.p+ +v));save();paint()},
 gadd(){auf({typ:'ger',id:hier().gid,q:''},vAdd)},gz(v){const st=hier(),z=S.ger[st.gid].z[v],g=nahr(z.q);auf({typ:'ger',id:st.gid,gi:+v,x:[...z.x],f:{...(g||{}),id:z.q,n:z.n,b:z.b,u:z.u,v:z.v,pt:g?.pt||[]}},vProd)},
 gzweg(v){const g=S.ger[hier().gid],[z]=g.z.splice(v,1);save();paint();toast('Entfernt',()=>{g.z.splice(v,0,z);save();frisch()})},
 gweg(){const id=hier().gid;dlg('Gericht löschen?','<p style="margin:0">Einträge im Tagebuch bleiben erhalten.</p><button class="btn zwei" data-a="dzu">Behalten</button><button class="btn" data-a="gwegja" data-v="'+id+'">Löschen</button>')},gwegja(v){BILD.weg('g:'+v);delete S.ger[v];delete S.fav['g:'+v];LC=null;save();undlg();close();toast('Gericht gelöscht')},
 gein(){const id=hier().gid,g=S.ger[id];if(!g.n)return toast('Gib dem Gericht zuerst einen Namen');oeff(nahr('g:'+id),{typ:'tag',d:tag||today(),m:jetztM()},[1,'Portion',1])},
 pger(){const st=hier(),n=zahl($('#menge').value);if(n)st.x[0]=n;auf({f:st.f,x:[...st.x]},vGw)},
 gwahl(v){const st=hier(),id=v==='neu'?gNeu():v;merk(st.f);S.ger[id].z.push({q:st.f.id,n:st.f.n,b:st.f.b,u:st.f.u,x:st.x,v:[...st.f.v]});save();ersetz({gid:id},vGer);toast(`${st.f.n} ist dabei`)},
 // Rezepte
 rez(v){const[s,x]=v.split('|');sheet(vRez(s,x))},wahl(v){const[s,d]=v.split('|');sheet(vWahl(s,d))},planen:v=>sheet(vPlanen(v)),
 rezein(v){const[id,s,d,f]=v.split('|'),g=nahr('r:'+id);if(!s)return oeff(g,{typ:'tag',d:tag||today(),m:jetztM()},[1,'Portion',1]);const e=dazu(g,[+f,'Portion',1],d,s);closeAll();render();gesagt(d,e,`${g.n} eingetragen`)},
 nimm(v){const[s,d,id]=v.split('|');(S.eat[d]=S.eat[d]||{sw:{}}).sw[s]=id;save();closeAll();render();toast('Eingeplant')},
 einplan(v){const[s,id]=v.split('|'),d=today();(S.eat[d]=S.eat[d]||{sw:{}}).sw[s]=id;save();closeAll();tag=null;tabE='tag';go('essen');toast(`Heute als ${SE[s]} eingeplant`)},
 eink:()=>sheet(vEink),einkt(v){einkT=+v;paint()},kauf(v){S.shop[v]=!S.shop[v];save();paint()},einkneu(){S.shop={};save();paint()},einkteil(){const T=vEink()[2];share('Einkaufsliste\n'+Object.keys(T).filter(z=>!S.shop[z]).map(z=>`${ZUT[z][0]}: ${meng(z,T[z])}`).join('\n'))},
 // Bewegung
 bew(v){auf({bd:v||today(),b:null,min:30},vBew)},bw(v){const st=hier(),m=zahl($('#b-m').value);if(m)st.min=m;st.b=+v;paint()},bmin(v){hier().min=+v;paint()},bwm(){const st=hier(),m=zahl($('#b-m').value);if(m)st.min=m;st.mehr=1;paint()},
 bok(){const st=hier(),m=Math.round(zahl($('#b-m').value)||0);if(st.b==null)return $('#b-f').textContent='Was hast du gemacht?';if(!(m>0&&m<=900))return $('#b-f').textContent='Wie viele Minuten?';const l={t:Date.now(),d:st.bd,kind:'frei',title:BEW[st.b][0],min:m,met:BEW[st.b][1]};S.log.push(l);S.log.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t);save();close();toast(`${l.title} eingetragen`,()=>{S.log=S.log.filter(x=>x!==l);save();frisch()})}};
// Nach einer Zutat zurück zum Gericht, auch wenn dazwischen die Suche offen ist
function zurGer(){let n=0;for(let i=ovs.length-1;i>=0&&!ovs[i].st?.gid;i--)n++;if(n<2)return close();ovs.splice(-n);paint.f=null;paint();try{if(history.state?.ov){closeAll.skip=1;history.go(-n)}}catch{}}
// ---------- Eingaben
// Wer bei "Stück" 250 eintippt, meint Gramm: Einheit von selbst umstellen und wieder zurück, wenn die Zahl kleiner wird
function gramm(st,n){const u=st.f.u,g=st.x[1]==='g'||st.x[1]==='ml';if(u==='p')return;if(n>=30&&!g){st.alt1=st.x;st.x=[n,u,1]}else if(n<30&&g&&st.alt1){st.x=[n,st.alt1[1],st.alt1[2]];st.alt1=null}else return;
 const U=einh(st.f);if(!U.some(q=>q[0]===st.x[1]))U.unshift([st.x[1],st.x[2]]);document.querySelectorAll('[data-a="me"]').forEach((b,i)=>b.setAttribute('aria-pressed',U[i]?.[0]===st.x[1]))}
function tippt(e){const i=e.target.id,st=hier(),v=e.target.value;
 if(i==='lsuch'&&st){st.q=v;st.on=null;st.mehr=0;$('#lerg').innerHTML=erg(st);return true}
 if(i==='m-e'||i==='m-f'){const F=ziel(),c=Math.round((F.kcal-(zahl($('#m-e').value)||0)*4-(zahl($('#m-f').value)||0)*9)/4);$('#m-c').textContent=c>0?`Der Rest sind ${c} g Kohlenhydrate.`:'Das ist mehr als dein Tagesziel.';return true}
 if(i==='menge'&&st){const n=zahl(v);if(n!=null){st.x[0]=n;gramm(st,n);neuW(st)}return true}
 if(i==='g-n'||i==='g-s'){const g=S.ger[st?.gid];if(g){g[i==='g-n'?'n':'s']=v;save()}return true}}
const enter=e=>{const i=e.target.id;if(i==='lsuch'){e.target.blur();online(hier());return true}if(i==='menge'){e.target.blur();return true}};
return{A,merk,lies,SN,an,mz,kc,ziel,mahl,karte,vEssen,tagS,sport,tippt,enter,sparen,schlank,leeren,nahr,codeDa,vonOff,finde,norm,wert,mg,komisch,pruef,sieh(v){tag=v},get tag(){return tag},reset(){LC=null;tag=null}}})();
