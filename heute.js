// Startseite „Heute“: Bereiche zum Verschieben und Ausblenden, dazu Wasser und Schritte
const HEUTE=(()=>{
const bleib=()=>{const y=scrollY;render();scrollTo(0,y)};

// ---------- Wasser. Gespeichert wird in Einheiten zu 0,25 Liter, gezeigt in der eigenen Glasgröße
const GL={250:'Glas mit 0,25 Liter',330:'Glas mit 0,33 Liter',500:'Flasche mit 0,5 Liter',1000:'Flasche mit 1 Liter'},fl=k=>k>=500;
const gk=()=>GL[S.set.glas]?+S.set.glas:250,ml=k=>k===330?1000/3:k,soll=k=>Math.max(1,Math.ceil(PLAN.food(S.p).water*1000/ml(k)-.15)),gn=(n,k)=>n+' '+(fl(k)?n===1?'Flasche':'Flaschen':n===1?'Glas':'Gläser');
function wasser(){
 const k=gk(),g=ml(k),F=PLAN.food(S.p),L=(S.water[today()]||0)*250,v=L/g,n=soll(k),da=Math.max(n,Math.ceil(v-.02)+(v>=n-.02&&L<3500?1:0));
 return`<div class="hz"><h2>Wasser</h2><button class="chip" data-a="glasw" aria-label="Größe ändern, gerade ${GL[k]}">${fl(k)?'Flasche':'Glas'}: ${num(k/1000,2)} l</button></div><div class="glas g${k}" role="group" aria-label="Wasser">${Array.from({length:da},(_,i)=>{const f=Math.max(0,Math.min(1,v-i)),an=f>.98;return`<button class="${an?'an':''}" ${f>.02&&!an?`style="background-size:100% ${Math.round(f*82)}%"`:''} data-a="glas" data-v="${i+1}" aria-label="${fl(k)?'Flasche':'Glas'} ${i+1}" aria-pressed="${an}"></button>`}).join('')}</div><p class="dim" style="margin-top:10px">${num(L/1000,2)} von ${num(F.water,2)} Litern. Dein Ziel ${n===1?'ist':'sind'} ${gn(n,k)} am Tag, beim Sport und bei Hitze gern mehr.</p>`}
const vGlas=()=>dlg('Woraus trinkst du?',`<p style="margin:0">Ich rechne dir aus, wie viele es am Tag sind.</p><div>${Object.entries(GL).map(([k,t])=>`<button class="opt" data-a="glasg" data-v="${k}" aria-pressed="${gk()===+k}"><span><b>${t}</b><small>${gn(soll(+k),+k)} am Tag</small></span></button>`).join('')}</div><button class="btn zwei" data-a="dzu">Fertig</button>`);

// ---------- Schritte von der Uhr, von Hand eingetragen. S.schritt = {Tag: Anzahl}
// Schritte pro Minute, die schon in eingetragenem Laufen und Gehen stecken
const TAKT={lauf:135,geh:108},FREI={Spazieren:105,'Zügig gehen':115,Wandern:100,Laufen:155};
const imTr=d=>S.log.filter(l=>l.d===d).reduce((a,l)=>a+(TAKT[l.kind]?(l.gm||l.min)*TAKT[l.kind]:l.kind==='frei'?l.min*(FREI[l.title]||0):0),0);
function zaehl(d,n=S.schritt[d]||0){const g=PLAN.GRUND[S.p.job??0],t=imTr(d);return{n,g,t:Math.round(t/100)*100,k:PLAN.schrittK(S.p,n-g-t),km:n*PLAN.schrittL(S.p)/1000}}
const kcal=d=>S.schritt[d]?zaehl(d).k:0;
const warum=z=>!z.n||!TGB.kc()?'':`Rund ${num(z.g,0)} Schritte${z.t?` gehören zu deinem Alltag und ${num(z.t,0)} zu deinem Training`:' gehören zu deinem normalen Alltag'}. Die sind schon eingerechnet, ${z.k?'alles darüber zählt dazu.':'deshalb kommt noch nichts dazu.'}`;
const zahlen=z=>`<div class="werte drei"><div><b>${num(z.n,0)}</b>Schritte</div><div><b>${num(z.km,1)}</b>Kilometer</div>${TGB.kc()?`<div><b>${z.k?'+':''}${num(z.k,0)}</b>kcal</div>`:''}</div>`;
let auf=false;
const eingabe=(d,n)=>`<div class="row"><input class="in" id="sch" data-d="${d}" inputmode="numeric" maxlength="7" autocomplete="off" placeholder="Anzahl" aria-label="Schritte" value="${n||''}"><button class="btn gr fix" style="width:auto" data-a="schok">Eintragen</button></div>`;
function schritte(){const d=today(),n=S.schritt[d],z=zaehl(d),zu=n&&!auf;return`<div class="hz"><h2>Schritte</h2>${zu?'<button class="lk" data-a="schauf">Ändern</button>':''}</div>${zu?`${zahlen(z)}${warum(z)?`<p class="dim" style="margin-top:10px">${warum(z)}</p>`:''}`:eingabe(d,n)+'<p class="dim" style="margin-top:8px">Die Zahl steht auf deiner Uhr oder in der Gesundheits-App am Handy.</p>'}`}
const vSchritt=st=>{const z=zaehl(st.d);return['Schritte',`<p>${st.d===today()?'Heute':dat(st.d,{weekday:'long',day:'numeric',month:'long'})}</p>${eingabe(st.d,z.n)}${z.n?`<div style="height:18px"></div>${zahlen(z)}<p class="dim" style="margin-top:12px">${warum(z)}</p>`:''}<div style="height:22px"></div>${AVO.sagt('zeig','<p><b>Wo steht die Zahl?</b></p><p>Auf deiner Uhr oder in ihrer App. Auch das Handy zählt mit, wenn du es eingesteckt hast: am iPhone in der App Health, bei Android zum Beispiel in Google Fit oder Samsung Health.</p>')}<div style="height:30px"></div>`]};

// ---------- Bereiche: Name, Erklärung, wann es etwas zu zeigen gibt, wo man es einrichtet
const neue=()=>{const d=Math.max(0,Math.round((new Date(today()+'T12:00')-new Date((S.neu.start||today())+'T12:00'))/864e5)),L=PLAN.gentle(S.p)||S.p.age>=65?NEUSANFT:NEUSTART,a=d-d%30,n=Object.keys(S.neu.done).filter(k=>k>=a&&k<a+30).length,k=S.neu.done[d];return`<h2>Kleine Aufgabe für heute</h2><button class="hak ${k?'an':''}" data-a="neu" data-v="${d}" aria-pressed="${!!k}">${HK}<span><b style="font-weight:600">${L[d%30]}</b><br><small>Tag ${d%30+1} von 30, ${n} geschafft</small></span></button>`};
const tipp=()=>{const L=tipps();return`<div class="tipz">${AVO.kopf()}<p><b>Mein Tipp:</b> ${L[Math.floor(new Date(today()+'T12:00')/864e5)%L.length]}</p></div>`};
const B={
 tr:{n:'Training',s:'Deine Einheit für heute'},
 med:{n:'Medikamente',s:'Mit Uhrzeit zum Abhaken',da:()=>S.med.length,a:'med',z:()=>MEDI.karte()},
 tag:{n:'Dein Tag',s:'Kalorien und Makros',da:()=>TGB.an(),a:'tagan',z:()=>TGB.karte()},
 sup:{n:'Supplemente',s:'Zum Abhaken',da:()=>S.sup.length,a:'sup',z:()=>SUPS.karte()},
 was:{n:'Wasser',s:'Gläser zählen',z:wasser},
 sch:{n:'Schritte',s:'Von deiner Uhr',z:schritte},
 auf:{n:'Kleine Aufgabe',s:'Jeden Tag eine andere',da:()=>!HILFE.ruht(),z:neue},
 tip:{n:'Mein Tipp',s:'Kurz und nützlich',z:tipp}};
const STD=Object.keys(B),weg=k=>(S.set.aus||[]).includes(k),geht=k=>B[k]&&(k!=='tag'||!PLAN.food(S.p).young);
// Eigene Reihenfolge. Was später neu dazukommt, steht hinter seinem üblichen Vorgänger
function ord(){const o=(S.set.ord||[]).filter(geht);STD.forEach((k,i)=>{if(o.includes(k)||!geht(k))return;const v=STD.slice(0,i).reverse().find(x=>o.includes(x));o.splice(v?o.indexOf(v)+1:0,0,k)});return o}
const zeigt=()=>ord().filter(k=>!weg(k)&&(!B[k].da||B[k].da()));

function sicht(){
 const p=S.p,x=nextSes(),s=x.s,due=S.plan.ses.filter(q=>!q.skip),d=due.filter(isDone).length,cur=S.cur&&Date.now()-S.cur.at<108e5?S.cur:null;let f;
 if(HILFE.ruht())f=`<div class="big">Pause</div><p>bis ${HILFE.bis()}</p><button class="btn weiss" data-a="pausex">Bin wieder fit</button>`;
 else if(cur)f=`<p>Angefangen</p><div class="big">${esc(cur.ses.title)}</div><button class="btn weiss" data-a="fort">Weitermachen</button>`;
 else if(x.done)f=`<div class="big">Geschafft!</div><p>${s?`Weiter geht es am ${TAG[s.day]}:<br>${s.title}`:'Genieß die Erholung.'}</p>`;
 else if(x.rest)f=`<div class="big">Ruhetag</div><p>${s?`${TAG[s.day]}: ${s.title}`:`Neue Woche ab Montag`}</p><button class="btn weiss" data-a="${TRN().length?'ruhe':s?'ses':'frueh'}" data-v="${s?s.id:''}">${TRN().length?'10 Min. dehnen':'Heute starten'}</button>`;
 else f=`<p>${x.w==='offen'?`Noch offen vom ${TAG[s.day]}`:'Heute für dich'}</p><div class="big">${s.title}</div><p>${s.min} Minuten${ortT(s)}</p><button class="btn weiss" data-a="ses" data-v="${s.id}">Ansehen</button>`;
 const L=zeigt(),oben=L[0]==='tr',bahn=`<div class="oval">${oval()}<div class="feld">${f}</div></div>`,h=new Date().getHours(),ne=today().slice(5),gr=ne==='12-31'?'Guten Rutsch':ne==='01-01'?'Prosit Neujahr':h<11?'Guten Morgen':h<18?'Hallo':'Guten Abend';
 return`<div class="held"><div class="w top"><div><p style="margin:0">${gr}, ${esc(p.name)}</p><h1 style="font-size:1.76rem">${new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</h1></div><button class="ib" data-a="einst" aria-label="Einstellungen">${ic('zahn')}</button></div><div class="w">${oben?bahn:''}${HILFE.gruss(x,d,due.length,cur)}</div></div>
 <div class="w">${hinweis()}${L.map(k=>k==='tr'?oben?'':`<section class="held innen" aria-label="Training">${bahn}</section>`:`<section class="ber" data-b="${k}">${B[k].z()}</section>`).join('')}
 <p style="text-align:center;margin:30px 0 6px"><button class="chip" data-a="anp">${ic('zahn')}&nbsp;Startseite anpassen</button></p></div>`}

// ---------- Startseite anpassen: ziehen, Pfeile, ein und aus
const PF={h:'<path d="M12 19V5M6 11l6-6 6 6"/>',r:'<path d="M12 5v14M6 13l6 6 6-6"/>'},pf=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${PF[k]}</svg>`;
function vAnp(){const L=ord();return['Startseite anpassen',`<p>Zieh die Bereiche am Griff nach oben oder unten, oder tipp auf die Pfeile. Mit dem Haken blendest du sie ein und aus.</p><ul class="anp" id="anp">${L.map((k,i)=>{const b=B[k],an=!weg(k),da=!b.da||b.da(),a=b.a;return`<li data-k="${k}"><button class="anh ${an?'an':''}" data-a="anpein" data-v="${k}" aria-pressed="${an}" aria-label="${b.n} ${an?'ausblenden':'einblenden'}">${HK}</button><div><b>${b.n}</b><small>${da||!a?b.s:`<button class="lk" data-a="${a}">Erst einrichten</button>`}</small></div><button class="ib" data-a="anph" data-v="${k}" ${i?'':'disabled'} aria-label="${b.n} nach oben">${pf('h')}</button><button class="ib" data-a="anpr" data-v="${k}" ${i<L.length-1?'':'disabled'} aria-label="${b.n} nach unten">${pf('r')}</button><span class="griff" aria-hidden="true"><i></i><i></i><i></i></span></li>`}).join('')}</ul><p style="margin:16px 0 0"><button class="lk" data-a="anpneu">So wie am Anfang</button></p><div class="fuss"><button class="btn" data-a="zu">Fertig</button></div>`]}
const setz=o=>{S.set.ord=o;save()};
const schieb=(k,n)=>{const o=ord(),i=o.indexOf(k),j=Math.max(0,Math.min(o.length-1,i+n));if(i===j)return;o.splice(i,1);o.splice(j,0,k);setz(o);paint();document.querySelector(`#anp [data-k="${k}"] [data-a="${n<0?'anph':'anpr'}"]:not(:disabled)`)?.focus({preventScroll:true})};
// Ziehen am Griff: Die anderen Zeilen machen Platz, gespeichert wird beim Loslassen
let zug=null;
document.addEventListener('pointerdown',e=>{const g=e.target.closest?.('#anp .griff');if(!g||zug)return;e.preventDefault();const li=g.parentElement,U=[...li.parentElement.children],sh=li.closest('.sh');zug={li,U,sh,i:U.indexOf(li),j:U.indexOf(li),y:e.clientY,l:e.clientY,s:sh.scrollTop,id:e.pointerId,M:U.map(u=>u.offsetTop+u.offsetHeight/2),H:li.offsetHeight};li.classList.add('zieht');try{g.setPointerCapture(e.pointerId)}catch{}lauf()});
const setzZ=()=>{const z=zug,d=z.l-z.y+z.sh.scrollTop-z.s,m=z.M[z.i]+d;z.li.style.transform=`translateY(${d}px)`;let j=z.i;while(j<z.U.length-1&&m>z.M[j+1])j++;while(j>0&&m<z.M[j-1])j--;z.j=j;z.U.forEach((u,n)=>{if(u!==z.li)u.style.transform=n>z.i&&n<=j?`translateY(${-z.H}px)`:n<z.i&&n>=j?`translateY(${z.H}px)`:''})};
// Am Rand rollt die Liste mit
const lauf=()=>{if(!zug)return;const r=zug.sh.getBoundingClientRect(),v=zug.l<r.top+90?-7:zug.l>r.bottom-110?7:0;if(v&&Math.abs(zug.l-zug.y)>12){zug.sh.scrollTop+=v;setzZ()}requestAnimationFrame(lauf)};
document.addEventListener('pointermove',e=>{if(!zug||e.pointerId!==zug.id)return;e.preventDefault();zug.l=e.clientY;setzZ()});
const los=e=>{if(!zug||e.pointerId!==zug.id)return;const z=zug;zug=null;const o=ord(),[k]=o.splice(z.i,1);if(e.type==='pointerup')o.splice(z.j,0,k);else o.splice(z.i,0,k);setz(o);if($('#anp'))paint()};
document.addEventListener('pointerup',los);document.addEventListener('pointercancel',los);

const A={
 glas(v){const g=ml(gk()),t=today(),j=(S.water[t]||0)*250/g,n=Math.abs(j-v)<.02?v-1:+v;S.water[t]=Math.round(n*g/250*1000)/1000;save();bleib()},
 glasw:vGlas,glasg(v){S.set.glas=+v;save();undlg();bleib()},
 schauf(){auf=true;bleib();$('#sch')?.focus({preventScroll:true})},
 schok(){const e=$('#sch'),t=e.value.trim(),n=parseInt(t.replace(/[^\d]/g,''),10),d=e.dataset.d;if(t&&!(n>=0))return toast('Bitte gib eine Zahl ein');if(n>120000)return toast('Das sind sehr viele Schritte. Bitte prüfe die Zahl.');if(n)S.schritt[d]=n;else delete S.schritt[d];auf=false;save();if(ovs.length)close();else bleib();toast(n?`${num(n,0)} Schritte eingetragen`:'Schritte gelöscht')},
 schr(v){const st={d:v||today()},g=()=>vSchritt(st);g.st=st;sheet(g)},
 tagan:()=>dlg('Willst du mitschreiben, was du isst?','<p style="margin:0">Mit Strichcode-Scanner und Suche. Dann siehst du hier, wie viele Kalorien noch übrig sind. Du kannst es jederzeit wieder ausschalten.</p><button class="btn gr" data-a="tagja" data-v="mz">Ja, nach Mahlzeiten</button><button class="btn gr" data-a="tagja" data-v="liste">Ja, als einfache Liste</button><button class="btn zwei" data-a="dzu">Nein, danke</button>'),tagja(v){undlg();TGB.A.tbart(v)},
 anp:()=>sheet(vAnp),anph:k=>schieb(k,-1),anpr:k=>schieb(k,1),anpneu(){delete S.set.ord;S.set.aus=[];save();paint();toast('Alles wieder wie am Anfang')},
 anpein(k){const a=S.set.aus||[];S.set.aus=a.includes(k)?a.filter(x=>x!==k):[...a,k];save();paint()}};
return{A,sicht,kcal,zaehl,ord,zeigt,soll}})();
