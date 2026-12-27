// Wiegetag und Körpermaße: einmal pro Woche wiegen, alle vier Wochen abmessen, wer mag. Jeder Verlauf als Kurve, jeder Eintrag lässt sich ändern
// S.w = [{d, kg}], S.mass = [{d, br, ar, ta, ba, hu, os, wa}] in cm, S.set.wieg = Wiegetag 0 bis 6 oder 'aus', S.set.wiex = ausgelassener Wiegetag, S.set.wiek = Wochentag im Kalender
const MASS=(()=>{
const diff=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5),wt=k=>(new Date(k+'T12:00').getDay()+6)%7,r1=x=>Math.round(x*10)/10;
const vz=x=>(x=r1(x))>0?'+'+num(x):x<0?'−'+num(-x):'±0',jahr=k=>diff(today(),k)>300?{year:'numeric'}:{},fest=t=>t.replace(/ /g,'\u00a0'),LT=k=>fest(dat(k,{day:'numeric',month:'long',...jahr(k)})),KT=k=>fest(dat(k,{day:'numeric',month:'short',...jahr(k)}));
const cmT=x=>r1(x)?vz(x)+'\u00a0cm':'gleich';
const lies=t=>{t=String(t??'').trim().replace(/\s*(kg|cm)$/i,'').replace(',','.');return/^\d{1,3}(\.\d*)?$/.test(t)?r1(+t):NaN},jung=()=>PLAN.food(S.p).young;
// Stellen am Körper: Name, wo das Band liegt, glaubwürdige Werte in cm. Die Bilder dazu zeichnet FIG.mass
const T={
br:{n:'Brust',h:'Rund um die stärkste Stelle, hinten gerade über den Rücken. Die Arme hängen locker.',z:[50,200]},
ar:{n:'Oberarm',h:'In der Mitte zwischen Schulter und Ellbogen. Der Arm hängt locker.',z:[12,80]},
ta:{n:'Taille',h:'An der schmalsten Stelle, etwas über dem Nabel.',z:[40,220]},
ba:{n:'Bauch',h:'In der Mitte zwischen unterster Rippe und Hüftknochen, etwa beim Nabel. Nicht einziehen.',z:[40,220]},
hu:{n:'Hüfte',h:'An der stärksten Stelle vom Po. Die Füße stehen zusammen.',z:[50,220]},
os:{n:'Oberschenkel',h:'An der dicksten Stelle, knapp unter dem Po.',z:[25,120]},
wa:{n:'Wade',h:'An der dicksten Stelle. Steh dabei auf beiden Beinen.',z:[15,80]}};
const nm=k=>k==='kg'?'Gewicht':T[k].n,eh=k=>k==='kg'?'kg':'cm',grz=k=>k==='kg'?[35,250]:T[k].z;
// Eine Reihe: alle Einträge zu Gewicht oder einer Stelle, älteste zuerst
const R=k=>k==='kg'?gewL().map(x=>({d:x.d,v:x.kg})):S.mass.filter(x=>x[k]!=null).map(x=>({d:x.d,v:x[k]})).sort((a,b)=>a.d<b.d?-1:1);
// Eintrag setzen, ohne Wert löschen. Das Gewicht im Profil ist immer das vom letzten Tag
function setz(k,d,v){
 if(k==='kg'){S.w=S.w.filter(x=>x.d!==d);if(v!=null)S.w.push({d,kg:v});const l=gewL().pop();if(l)S.p.kg=l.kg}
 else{let e=S.mass.find(x=>x.d===d);if(!e&&v!=null)S.mass.push(e={d});if(e){if(v==null)delete e[k];else e[k]=v}S.mass=S.mass.filter(x=>Object.keys(x).length>1).sort((a,b)=>a.d<b.d?-1:1)}
 save()}

// ---------- Wiegetag. Ohne eigene Wahl der Wochentag vom ersten Eintrag, unter 18 und in der Schwangerschaft nur auf Wunsch
const tag=()=>{const w=S.set.wieg,l=gewL()[0];return w==='aus'?null:w??(l&&!jung()?wt(l.d):null)};
// Letzter Wiegetag, für den noch nichts eingetragen ist. ohne: Einträge von heute zählen nicht mit
function faellig(ohne){const t=tag(),h=today();if(t==null)return'';const k=addD(h,-((wt(h)-t+7)%7)),l=gewL().filter(x=>x.d<h||!ohne&&x.d===h).pop();if(S.set.wiex>=k)return'';return!l?ohne?'':k:l.d<k&&diff(k,l.d)>=4?k:''}
const geschafft=()=>!!faellig(1)&&S.w.some(x=>x.d===today()),da=()=>!!faellig()||geschafft();
// Ein Satz zum Verlauf, freundlich und ohne Druck. Gewarnt wird nur, wenn es wirklich schnell geht
function satz(){
 const p=S.p,L=gewL(),l=L[L.length-1],v=L[L.length-2],B=PLAN.BMI(p).b,z=PLAN.zielG(p),vor=n=>[...L].reverse().find(x=>diff(l.d,x.d)>=n);
 if(p.preg)return'Dein Gewicht besprichst du am besten bei deinen Untersuchungen. Iss dich satt und trink genug.';
 if(p.age<18)return'Du wächst noch. Dass dein Gewicht steigt, gehört dazu.';
 if(!v)return'Das ist dein Start. Mit jedem Wiegetag wächst hier deine Kurve.';
 const d=r1(l.kg-v.kg),a=vor(21),b=vor(56),mx=Math.max(...L.filter(x=>diff(l.d,x.d)<=183).map(x=>x.kg)),runter=!a||l.kg<a.kg-.5;
 // Mehr als 5 Prozent in sechs Monaten ohne Absicht gehört abgeklärt (GLIM-Kriterien)
 if(z!=='ab'&&l.kg<mx*.95&&runter)return'Du hast in den letzten Monaten mehr als 5 Prozent abgenommen. War das keine Absicht, sprich bitte in deiner Arztpraxis darüber.';
 if(B<18.5)return d>0?'Schön, es geht nach oben. Iss dich weiter satt.':'Dein Gewicht liegt unter dem Normalbereich. Iss dich satt, gern auch öfter am Tag. Nimmst du weiter ab, lass dich bitte in deiner Arztpraxis beraten.';
 if(z==='ab'&&a&&diff(l.d,a.d)<=45&&(a.kg-l.kg)/diff(l.d,a.d)*7>Math.max(1,l.kg*.01))return'Das geht sehr schnell, mehr als 1 kg pro Woche. Auf Dauer verlierst du so auch Muskeln. Iss dein Tagesziel ruhig ganz auf.';
 if(-d>l.kg*.03&&diff(l.d,v.d)<=14)return'Das ist viel auf einmal. Ein Teil davon ist meist Wasser. Iss dich satt und trink genug. Geht es so weiter, frag bitte in deiner Arztpraxis nach.';
 if(Math.abs(d)<.3)return'Dein Gewicht ist gleich geblieben. '+{ab:'Das gehört dazu, es geht nicht jede Woche nach unten.',zu:'Eine Portion mehr am Tag hilft beim Zunehmen.',halten:'Genau so soll es sein.'}[z];
 if(z==='ab')return d>0?'Etwas mehr als beim letzten Mal. Oft ist das nur Wasser oder ein spätes Abendessen. Schau auf die Kurve, nicht auf einen Tag.':PLAN.food(p).cut?'Schön, das geht in deine Richtung. Bleib dabei, ohne zu hungern.':'Achte jetzt auf genug Eiweiß, damit deine Muskeln bleiben.';
 if(z==='zu')return d>0?'Schön, das geht in deine Richtung.':'Etwas weniger als beim letzten Mal. Iss ruhig eine Portion mehr, am besten mit viel Eiweiß.';
 if(B>=25&&b&&l.kg>b.kg*1.03)return'Seit ein paar Wochen geht es langsam nach oben. Willst du das ändern, stell in den Einstellungen dein Ziel auf Abnehmen. Ich helfe dir dabei.';
 return'Ein bisschen rauf und runter ist normal, oft ist es nur Wasser.'}
const feld=x=>`<div class="row"><input class="in" id="kg" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="Gewicht heute in kg" placeholder="Heute, in kg"><button class="btn ${x} fix" style="width:auto" data-a="kgneu">Eintragen</button></div>`;
// Startseite: nur sichtbar, wenn Wiegetag ist, und danach bis zum Abend mit Haken
function karte(){
 if(geschafft())return`<div class="hz">${hG('Wiegetag',1)}<button class="lk" data-a="wgauf" data-v="kg">Verlauf</button></div>${werte('kg')}<p style="margin:12px 0 0">${satz()}</p>${!jung()&&!nochM()?'<button class="lk" data-a="mbneu">Auch den Körper abmessen</button>':''}`;
 const k=faellig(),l=gewL().pop();return`<div class="hz wr"><h2>Wiegetag</h2><button class="chip" data-a="wgtag">Jeden ${TAG[tag()]}</button></div>${feld('gr')}<p class="dim" style="margin:10px 0 0">${k<today()?`Dran war ${TAG[wt(k)]}, heute passt es auch noch. `:''}${l?`Zuletzt ${num(l.kg)} kg am ${LT(l.d)}. `:''}Am besten morgens, vor dem Frühstück.</p><button class="lk" data-a="wgaus">Diese Woche auslassen</button>`}
function vTag(){const t=tag();dlg('An welchem Tag willst du dich wiegen?',`<p style="margin:0">Einmal pro Woche reicht. Nimm immer denselben Tag, am besten morgens vor dem Frühstück. Dann steht auf deiner Startseite ein Feld zum Eintragen.</p><div class="chips tage" style="margin:8px 0 6px">${TG.map((n,i)=>`<button class="chip" data-a="wgwahl" data-v="${i}" aria-pressed="${t===i}" aria-label="${TAG[i]}">${n}</button>`).join('')}</div>${t==null?'':`${S.set.wiek!=null&&S.set.wiek!==t?`<p class="dim" style="margin:0 0 8px">In deinem Kalender steht vielleicht noch ${TAG[S.set.wiek]}. Lösch den Termin dort und trag den neuen ein.</p>`:''}<button class="btn zwei" data-a="wgkal">Im Kalender erinnern</button>${kalT('stell dir einen Wecker.')}`}<button class="btn gr" style="margin-top:6px" data-a="dzu">Fertig</button>${t==null?'':'<button class="lk" style="justify-self:center" data-a="wgwahl" data-v="aus">Nicht mehr erinnern</button>'}`)}
// Termin jede Woche um 8 Uhr
function ics(){const t=tag(),h=today(),T='Wiegetag mit Avoki',jetzt=new Date();let d=addD(h,(t-wt(h)+7)%7);if(d===h&&jetzt.getHours()>=8)d=addD(d,7);
 return`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Avoki//DE\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\nBEGIN:VEVENT\r\nUID:avoki-wiegetag@avoki\r\nDTSTAMP:${jetzt.toISOString().replace(/[-:]|\.\d+/g,'')}\r\nSEQUENCE:${Math.floor(Date.now()/6e4)-29e6}\r\nDTSTART:${d.replace(/-/g,'')}T080000\r\nDURATION:PT5M\r\nRRULE:FREQ=WEEKLY;BYDAY=${['MO','TU','WE','TH','FR','SA','SU'][t]}\r\nSUMMARY:${T}\r\nTRANSP:TRANSPARENT\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${T}\r\nTRIGGER:PT0S\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`}

// ---------- Kurve. Tippen oder mit dem Finger entlangfahren zeigt einzelne Tage
const zr={},ZR=[['m',92,'3 Monate'],['j',366,'1 Jahr'],['',0,'Alles']];
const skala=(a,b)=>{if(b-a<4){const m=(a+b)/2;a=m-2;b=m+2}const s=[1,2,5,10,20,25,50,100].find(s=>(b-a)/s<=3.2);return[Math.floor(a/s)*s,Math.ceil(b/s)*s,s]};
const kur=k=>{const D=R(k),n=D.length>3?diff(D[D.length-1].d,D[0].d):0,Z=ZR.filter(z=>!z[1]||n>z[1]*1.1),w=Z.some(z=>z[0]===zr[k])?zr[k]:'';
 return`${Z.length>1?`<div class="chips zr" role="group" aria-label="Zeitraum">${Z.map(z=>`<button class="chip" data-a="wgzr" data-v="${k}|${z[0]}" aria-pressed="${w===z[0]}">${z[2]}</button>`).join('')}</div>`:''}<svg class="kur" data-k="${k}" data-z="${w}" role="img"></svg><p class="dim kurt" role="status"></p>`};
function mal(s,sel){
 const k=s.dataset.k,A=R(k),ab=ZR.find(z=>z[0]===s.dataset.z)[1],F=ab?A.filter(x=>diff(today(),x.d)<=ab):A,D=F.length>1?F:A.slice(-2),n=D.length;if(!n)return;
 const W=s.clientWidth||340,g=fz(),H=Math.round(172+24*g),E=k==='kg'?etappe():null,Z=E?.ziel,l=D[n-1],i=sel??n-1,q=D[i],V=[...D.map(x=>x.v),...Z?[Z]:[]],[lo,hi,st]=skala(Math.min(...V),Math.max(...V));
 const t=x=>+new Date(x.d+'T12:00'),a=t(D[0]),b=t(l),x0=g*(7.6*String(hi).length+8),X=x=>n<2?(x0+W)/2:x0+10+(t(x)-a)/(b-a)*(W-x0-20),y0=32*g,y1=H-30*g,Y=v=>y0+(hi-v)/(hi-lo)*(y1-y0),P=D.map(x=>[X(x),Y(x.v)]),bw=g*(8.6*num(q.v).length+26),bh=15*g,m=Math.max(3,Math.ceil(200/n)),txt=(x,y,an,gr,f,T,m='')=>`<text x="${r1(x)}" y="${r1(y)}" text-anchor="${an}" font-size="${r1(gr*g)}" fill="var(--${f})"${m}>${T}</text>`,HOF=' paint-order="stroke" stroke="var(--bg)" stroke-width="5" stroke-linejoin="round"';
 // Zahl und Ziel stehen dort, wo sie die Linie am wenigsten verdecken
 const K=[];for(let j=1;j<n;j++)for(let c=0;c<=m;c++)K.push([P[j-1][0]+(P[j][0]-P[j-1][0])*c/m,P[j-1][1]+(P[j][1]-P[j-1][1])*c/m]);
 const im=(x,y,b,h)=>K.filter(p=>Math.abs(p[0]-x)<b/2+2&&Math.abs(p[1]-y)<h/2+3).length,beste=L=>L.sort((a,b)=>a[0]-b[0])[0];
 const[,cx,cy]=beste([[0,-1],[0,1],[1,-1],[-1,-1],[1,1],[-1,1]].map(([u,o],r)=>{const x=Math.min(W-bw/2,Math.max(x0+bw/2,P[i][0]+u*(bw/2+3))),y=P[i][1]+o*(bh/2+11);return[r*.6+im(x,y,bw,bh)+(y-bh/2<0||y+bh/2>y1+5?99:0)+(Z&&Math.abs(Y(Z)-y)<bh/2+2?2:0),x,y]}));
 const zb=Z?g*7*(num(Z).length+8):0,[,zr1,zy]=Z?beste([[1,-1],[0,-1],[1,1],[0,1]].map(([re,o],r)=>{const x=re?W-zb/2:x0+4+zb/2,y=Y(Z)+(o<0?-6-5*g:5+6*g);return[r*.6+im(x,y,zb,12*g)+(Math.abs(x-cx)<(zb+bw)/2&&Math.abs(y-cy)<20*g?99:0)+(o>0&&y+6*g>y1+4?99:0),re,y]})):[];
 let N='';for(let v=lo;v<=hi;v+=st)N+=`<path d="M${r1(x0)} ${r1(Y(v))}H${W}" stroke="var(--line)"/>`+txt(x0-7,Y(v)+4.4*g,'end',12.5,'dim',v);
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.style.height=H+'px';s.setAttribute('aria-label',`${nm(k)}: ${num(D[0].v)} ${eh(k)} am ${LT(D[0].d)}${n>1?`, ${num(l.v)} ${eh(k)} am ${LT(l.d)}`:''}${Z?`, Ziel ${num(Z)} kg`:''}`);
 s.innerHTML=N+(Z?`<path d="M${r1(x0)} ${r1(Y(Z))}H${W}" stroke="var(--dim)" stroke-width="1.500" stroke-dasharray="6 4"/>`+txt(zr1?W:x0+4,zy+5*g,zr1?'end':'start',14,'dim',`Ziel ${num(Z)} kg`,HOF):'')+(n>1?`<polyline points="${D.map(x=>r1(X(x))+','+r1(Y(x.v))).join(' ')}" fill="none" stroke="var(--rot)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`:'')+D.map((x,j)=>j===i||n<16?`<circle cx="${r1(X(x))}" cy="${r1(Y(x.v))}" r="${j===i?6:4}" fill="var(--rot)" stroke="var(--bg)" stroke-width="2"/>`:'').join('')+txt(cx,cy+6*g,'middle',17,'ink',`${num(q.v)} ${eh(k)}`,' font-weight="600"'+HOF)+txt(n<2?X(l):x0,H-5,n<2?'middle':'start',13.5,'dim',KT(D[0].d))+(n>1?txt(W,H-5,'end',13.5,'dim',KT(l.d)):'');
 s.nextElementSibling.textContent=sel==null?(n>2?'Tipp auf die Kurve, um einzelne Tage zu sehen.':''):`${dat(q.d,{day:'numeric',month:'long',year:'numeric'})}: ${num(q.v)} ${eh(k)}`;
 const wo=e=>{const x=e.clientX-s.getBoundingClientRect().left,j=D.reduce((m,p,j)=>Math.abs(X(p)-x)<Math.abs(X(D[m])-x)?j:m,0);if(j!==sel)mal(s,j)};
 s.onclick=wo;s.onpointerdown=e=>s.x0=e.clientX;s.onpointermove=e=>{if(e.pointerType==='mouse'||Math.abs(e.clientX-s.x0)>8)wo(e)}}
const malen=()=>document.querySelectorAll('.kur').forEach(s=>mal(s));addEventListener('resize',malen);
// Kleine Kurve in einer Zeile
const funke=k=>{const D=R(k).slice(-12),V=D.map(x=>x.v),a=Math.min(...V),b=Math.max(...V),m=(a+b)/2,h=Math.max(b-a,2),t=x=>+new Date(x.d),t0=t(D[0]),t1=t(D[D.length-1]),P=D.map(x=>[r1(4+(t(x)-t0)/(t1-t0||1)*56),r1(14-(x.v-m)/h*18)]);return D.length<2?'<span></span>':`<svg class="funke" viewBox="0 0 64 28" aria-hidden="true"><polyline points="${P.join(' ')}" fill="none" stroke="var(--rot)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${P[P.length-1][0]}" cy="${P[P.length-1][1]}" r="3.500" fill="var(--rot)"/></svg>`};
function werte(k){const D=R(k),l=D[D.length-1],v=D[D.length-2],a=D[0];return D.length<2?'':`<div class="werte drei"><div><b>${num(l.v)} ${eh(k)}</b>${l.d===today()?'heute':'am '+KT(l.d)}</div><div><b>${vz(l.v-v.v)}</b>seit ${KT(v.d)}</div>${D.length>2?`<div><b>${vz(l.v-a.v)}</b>seit ${KT(a.d)}</div>`:''}</div>`}

// ---------- Erfolge
function erf(){const t=tag(),n=S.w.length;return`<div class="hz wr"><h2>Gewicht</h2><button class="chip" data-a="wgtag">${t==null?'Wiegetag wählen':'Wiegetag: '+TAG[t]}</button></div>${kur('kg')}${werte('kg')}${n<2?`<p class="dim">${satz()}</p>`:`<p style="margin:14px 0 0">${satz()}</p>`}${etappeT()}<div style="height:16px"></div>${feld('')}<button class="lk" style="margin-top:4px" data-a="wgauf" data-v="kg">Alle Einträge ansehen und ändern</button>`}
const messD=()=>S.mass[S.mass.length-1]?.d,nochM=()=>S.mass.length&&diff(today(),messD())<26;
const alleS=()=>{const L=Object.values(T).map(t=>t.n);return L.slice(0,-1).join(', ')+' und '+L[L.length-1]};
function erfM(){
 const K=Object.keys(T).filter(k=>R(k).length),l=messD();
 if(!K.length)return jung()?'':`<h2>Körpermaße</h2><div class="mbs"><div class="mbb">${FIG.mass('','Person mit Maßband an sieben Stellen')}</div><div><p>Die Waage zeigt nicht alles. Wenn du magst, miss dich alle vier Wochen mit dem Maßband ab.</p><p class="dim">Möglich sind ${alleS()}. Du misst nur, was du willst.</p></div></div><button class="btn zwei" data-a="mbneu">Körper abmessen</button>`;
 return`<h2>Körpermaße</h2>${K.map(k=>{const D=R(k),e=D[D.length-1],a=D[0];return`<button class="mbz" data-a="wgauf" data-v="${k}"><span><b>${T[k].n}</b><small>${D.length>1?`${cmT(e.v-a.v)} seit ${KT(a.d)}`:'am '+KT(e.d)}</small></span>${funke(k)}<b class="mbw">${num(e.v)} <small>cm</small></b>${ic('vor')}</button>`}).join('')}<p class="dim" style="margin:12px 0">Gemessen am ${LT(l)}. ${nochM()?`Das nächste Mal lohnt es sich ab ${LT(addD(l,28))}.`:'Zeit für das nächste Mal, wenn du magst.'}</p><button class="btn zwei" data-a="mbneu">Neu abmessen</button>`}
// Unter 18 und in der Schwangerschaft steht das Abmessen nur ganz unten
const knopfM=()=>jung()&&!S.mass.length?`<button data-a="mbneu"><b>Körper abmessen</b>${ic('vor')}</button>`:'';

// ---------- Ein Verlauf mit allen Einträgen
// Ab wann der Bauch das Risiko erhöht (WHO). Gilt für Erwachsene, nicht in der Schwangerschaft
function grenze(){const p=S.p,G={w:[80,88,'Frauen'],m:[94,102,'Männern']}[p.sex],l=R('ba').pop();return!G||!l||jung()?'':`<div class="info g" style="margin-top:18px"><p>${l.v<=G[0]?`Bis ${G[0]} cm ist der Bauch bei ${G[2]} gut für Herz und Kreislauf. Das passt.`:`Über ${G[0]} cm steigt bei ${G[2]} das Risiko für Herzkrankheiten und Diabetes, ab ${G[1]} cm deutlich. Jeder Zentimeter weniger hilft. Bist du unsicher, frag in deiner Arztpraxis.`}</p></div>`}
function vVerlauf(st){const k=st.k,D=R(k),n=D.length;return[nm(k),`${k==='kg'?'':`<div class="mbs"><div class="mbb">${FIG.mass(k)}</div><p>${T[k].h}</p></div>`}${n?kur(k)+werte(k):'<p>Hier ist noch nichts eingetragen.</p>'}${k==='ba'?grenze():''}${n?`<h2>Alle Einträge</h2><p class="dim">Tipp auf einen Eintrag, um ihn zu ändern oder zu löschen.</p>${D.map((x,i)=>`<button class="wgz" data-a="wgein" data-v="${k}|${x.d}"><span>${LT(x.d)}</span><small>${i?vz(x.v-D[i-1].v):''}</small><b>${num(x.v)} <small>${eh(k)}</small></b>${ic('vor')}</button>`).reverse().join('')}`:''}<div class="fuss"><button class="btn zwei" data-a="wgein" data-v="${k}|">Eintrag für einen anderen Tag</button></div>`]}
function vEin(k,d){const e=R(k).find(x=>x.d===d);dlg(`${nm(k)} ${e?'ändern':'eintragen'}`,`<div class="row wgd"><label class="fe"><span>Tag</span><input class="in" type="date" id="wg-d" max="${today()}" value="${e?d:addD(today(),-7)}"></label><label class="fe"><span>${eh(k)}</span><input class="in" id="wg-v" inputmode="decimal" maxlength="7" autocomplete="off" value="${e?num(e.v):''}"></label></div><p class="fehler" id="wg-f" role="alert"></p><button class="btn gr" data-a="wgsp" data-v="${k}|${e?d:''}">Speichern</button>${e&&(k!=='kg'||S.w.length>1)?`<button class="btn zwei" data-a="wgweg" data-v="${k}|${d}">Eintrag löschen</button>`:''}<button class="btn zwei" data-a="dzu">Abbrechen</button>`);$('#dlg').dataset.still=1}

// ---------- Körper abmessen. ent merkt sich Getipptes, falls das Fenster zugeht
let ent={};
const tippM=L=>S.mass.length?`<div class="mehr" style="margin-top:0"><details><summary><b>So misst du richtig</b>${ic('vor')}</summary>${L}</details></div>`:AVO.sagt('plan',`<p><b>So misst du richtig</b></p>${L}`);
function vMess(st){
 if(st.d)return ergebnis(st);const h=S.mass.find(x=>x.d===today())||{};
 return['Körper abmessen',`${tippM(`<ul class="mbt"><li>Am besten morgens, direkt auf der Haut.</li><li>Das Band liegt rundherum gerade und eng an, schneidet aber nicht ein.</li><li>Steh locker und atme normal aus.</li><li>Nimm bei Arm und Bein immer dieselbe Seite.</li></ul>`)}<p style="margin:16px 0 4px">Trag nur ein, was du messen willst.</p>
 ${Object.entries(T).map(([k,t])=>{const l=R(k).filter(x=>x.d<today()).pop();return`<div class="mbr"><div class="mbb">${FIG.mass(k)}</div><div><label for="mb-${k}">${t.n}</label><small>${t.h}</small><div class="mbe"><input class="in" id="mb-${k}" inputmode="decimal" maxlength="7" autocomplete="off" enterkeyhint="${k==='wa'?'done':'next'}" ${l?`placeholder="zuletzt ${num(l.v)}"`:''} value="${esc(ent[k]??(h[k]!=null?num(h[k]):''))}"><span aria-hidden="true">cm</span></div></div></div>`}).join('')}
 <label class="fe" style="margin-top:20px"><span>Gemessen am</span><input class="in" type="date" id="mb-d" max="${today()}" value="${today()}"></label><p class="fehler" id="mb-f" role="alert"></p><div class="fuss"><button class="btn gr" data-a="mbok">Speichern</button></div>`]}
function ergebnis(st){const E=S.mass.find(x=>x.d===st.d)||{},K=Object.keys(T).filter(k=>E[k]!=null),vor=k=>R(k).filter(x=>x.d<st.d).pop(),alt=K.some(vor);
 return[alt?'Dein Vergleich':'Dein Start',`${AVO.sagt(alt?'ok':'jubel',`<p>${jung()?'Dein Körper verändert sich gerade von selbst. Die Zahlen sind nur zur Info.':alt?'Ein Zentimeter rauf oder runter kann auch am Band liegen. Wichtig ist, wohin es über Monate geht. Mehr an Arm und Bein sind oft Muskeln.':'Gut gemacht! In vier Wochen misst du wieder an denselben Stellen. Dann siehst du, was sich getan hat.'}</p>`)}<div style="height:12px"></div>
 ${K.map(k=>{const v=vor(k),a=R(k)[0];return`<div class="ckz"><div><b>${T[k].n}</b>${v?`<small>${cmT(E[k]-v.v)} seit ${KT(v.d)}${a.d<v.d?`, ${cmT(E[k]-a.v)} seit ${KT(a.d)}`:''}</small>`:'<small>Zum ersten Mal gemessen</small>'}</div><div><b>${num(E[k])} cm</b></div></div>`}).join('')}<p class="dim" style="margin:16px 0">Alle Verläufe findest du bei Erfolge.</p><div class="fuss"><button class="btn gr" data-a="zu">Fertig</button></div>`]}
document.addEventListener('input',e=>{const m=/^mb-([a-z]{2})$/.exec(e.target.id);if(m)ent[m[1]]=e.target.value});

const A={
 wgtag:vTag,wgwahl(v){delete S.set.wiex;S.set.wieg=v==='aus'?v:+v;save();undlg();frisch();if(v!=='aus')return vTag();toast(S.set.wiek!=null?'Gut, ich erinnere dich nicht mehr. Den Termin im Kalender löschst du dort.':'Gut, ich erinnere dich nicht mehr');delete S.set.wiek;save()},
 wgkal(){kalender('avoki-wiegetag.ics',ics());S.set.wiek=tag();save();vTag()},
 wgaus(){const alt=S.set.wiex;S.set.wiex=faellig();save();frisch();toast('Gut, dann nächste Woche',()=>{S.set.wiex=alt;save();frisch()})},
 kgneu(ja){const e=$('#kg'),k=lies(e?.value),l=gewL().filter(x=>x.d!==today()).pop();if(!(k>=35&&k<=250))return toast('Bitte gib dein Gewicht in kg ein');
  // Vertippt? Lieber einmal nachfragen, sonst stimmen Kurve und Tagesziel nicht
  if(ja!=='1'&&l&&Math.abs(k-l.kg)>l.kg*(diff(today(),l.d)<=21?.06:.15)){dlg('Stimmt die Zahl?',`<p style="margin:0">Das sind ${num(Math.abs(k-l.kg))} kg ${k>l.kg?'mehr':'weniger'} als am ${LT(l.d)}.</p><button class="btn gr" data-a="dzu">Zahl ändern</button><button class="btn zwei" data-a="kgneu" data-v="1">Ja, ${num(k)} kg eintragen</button>`);$('#dlg').dataset.still=1;return}
  undlg();const E=etappe();setz('kg',today(),k);const N=etappe();frisch();if(E&&!E.fertig&&N&&(N.fertig||N.n>E.n))dlg('Etappe geschafft!',`<p style="margin:0">${num(E.ziel)} kg erreicht. Das hast du dir verdient.${N.fertig?'':` Die nächste Etappe ist ${num(N.ziel)} kg. Du kannst aber auch eine Weile bleiben, wo du bist.`}</p><button class="btn" data-a="dzu">Weiter</button>`);else if(tab==='heute'&&!ovs.length)$('[data-b=wie]')?.scrollIntoView({block:'nearest'});else toast('Eingetragen')},
 wgauf(k){const st={k},g=()=>vVerlauf(st);g.st=st;sheet(g)},wgzr(v){const[k,z]=v.split('|');zr[k]=z;frisch()},wgein(v){vEin(...v.split('|'))},
 wgsp(v){const[k,alt]=v.split('|'),d=$('#wg-d').value,w=lies($('#wg-v').value),[a,b]=grz(k),f=t=>{$('#wg-f').textContent=t};if(!d||d>today()||d<'1950')return f('Bitte wähle einen Tag bis heute.');if(!(w>=a&&w<=b))return f(`Bitte gib eine Zahl von ${a} bis ${b} ein.`);if(d!==alt&&R(k).some(x=>x.d===d))return f('Für diesen Tag gibt es schon einen Eintrag. Tipp ihn in der Liste an.');
  if(alt&&alt!==d)setz(k,alt);setz(k,d,w);undlg();frisch();toast('Gespeichert')},
 wgweg(v){const[k,d]=v.split('|'),e=R(k).find(x=>x.d===d);setz(k,d);undlg();frisch();toast('Eintrag gelöscht',()=>{setz(k,d,e.v);frisch()})},
 mbneu(){const st={},g=()=>vMess(st);g.st=st;sheet(g)},
 mbok(){const st=ovs[ovs.length-1].st,d=$('#mb-d').value,E={},f=(t,e)=>{$('#mb-f').textContent=t;e?.focus();e?.scrollIntoView({block:'center'})},h=S.mass.find(x=>x.d===d);if(!d||d>today()||d<'1950')return f('Bitte wähle einen Tag bis heute.');
  for(const k in T){const e=$('#mb-'+k),x=lies(e.value),[a,b]=T[k].z;if(!e.value.trim()){if(h&&d===today()&&h[k]!=null)E[k]=null;continue}if(!(x>=a&&x<=b))return f(`Bitte prüfe die Zahl bei ${T[k].n}. Möglich sind ${a} bis ${b} cm.`,e);E[k]=x}
  if(!Object.values(E).some(x=>x!=null)&&!Object.keys(E).length)return f('Trag mindestens eine Zahl ein.',$('#mb-br'));for(const k in E)setz(k,d,E[k]);ent={};if(!S.mass.some(x=>x.d===d)){close();return toast('Gelöscht')}st.d=d;paint();$('.sh').scrollTop=0;toast('Gespeichert')}};
return{A,T,R,tag,da,faellig,geschafft,satz,karte,erf,erfM,knopfM,malen,ics,setz}})();
