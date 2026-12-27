// Medikamente: eigene Liste mit Uhrzeit, Haken auf der Startseite, Erinnerung über das Handy. Alles bleibt auf dem Gerät.
// S.med = [{i, n Name, z [Uhrzeiten], r tag|woche|pille, w [Wochentage], s erster Tag}], S.medd = {Tag: {"i|Uhrzeit": genommen um}}
const MEDI=(()=>{
const nr=k=>Math.round(new Date(k+'T12:00')/864e5),wt=k=>(new Date(k+'T12:00').getDay()+6)%7,uhr=()=>new Date().toTimeString().slice(0,5);
const VOR=['Pille','Allergietablette','Blutdrucktablette','Schilddrüsentablette'];
// Pille mit Pause: 21 Tage nehmen, 7 Tage nicht, gezählt ab dem ersten Tag der Packung
const zyk=(m,d)=>((nr(d)-nr(m.s))%28+28)%28;
const dran=(m,d)=>d>=m.s&&(m.r==='woche'?m.w.includes(wt(d)):m.r==='pille'?zyk(m,d)<21:true);
const weiter=(m,d)=>m.r==='pille'&&(d<m.s?m.s:zyk(m,d)>=21?addD(d,28-zyk(m,d)):'');
const liste=L=>L.join(', ').replace(/, ([^,]*)$/,' und $1');
const wann=m=>`${m.r==='woche'?'Jeden '+liste(m.w.map(i=>TAG[i])):m.r==='pille'?'21 Tage, dann 7 Tage Pause,':'Jeden Tag'} um ${liste(m.z)} Uhr`;
const offen=(d,E=S.medd[d]||{})=>S.med.filter(m=>dran(m,d)).flatMap(m=>m.z.map(z=>({m,z,k:m.i+'|'+z,da:E[m.i+'|'+z]}))).sort((a,b)=>a.z<b.z?-1:1);
function karte(){
 const d=today(),j=uhr(),g=addD(d,-1),reihe=(x,t,D)=>`<button class="hak ${x.da?'an':''}" data-a="medok" data-v="${D}|${x.k}" aria-pressed="${!!x.da}">${HK}<span><b style="font-weight:600">${esc(x.m.n)}</b><br><small ${x.da||!t[1]?'':'class="rt"'}>${t[0]}</small></span></button>`;
 // Vom Vorabend vergessen: bis Mittag noch zeigen
 const G=j<'12:00'?offen(g).filter(x=>!x.da&&x.m.c<=g):[],H=offen(d),P=S.med.filter(m=>weiter(m,d));
 return`<div class="hz">${hG('Medikamente',H.length&&!G.length&&H.every(x=>x.da))}<button class="lk" data-a="med">Bearbeiten</button></div>${G.map(x=>reihe(x,[`Gestern um ${x.z} Uhr nicht abgehakt`,1],g)).join('')}${H.map(x=>reihe(x,x.da?[`Genommen um ${x.da} Uhr`]:x.z<=j?[`Seit ${x.z} Uhr offen`,1]:[`Um ${x.z} Uhr`],d)).join('')}${P.map(m=>`<p class="dim" style="margin:8px 0">${esc(m.n)}: Pause. Weiter geht es am ${dat(weiter(m,d),{weekday:'long',day:'numeric',month:'long'})}.</p>`).join('')}${G.length||H.length||P.length?'':'<p class="dim">Heute ist nichts dran.</p>'}`}

const kalK=()=>`<button class="btn zwei" data-a="medkal">In meinen Kalender eintragen</button>${kalT('nimm die App Health oder einen Wecker.')}<button class="hak ${S.set.medn?'an':''}" style="margin-top:8px" data-a="setz" data-v="medn" aria-pressed="${!!S.set.medn}">${HK}<span><b style="font-weight:600">Namen im Kalender zeigen</b><br><small>Sonst steht dort nur „Erinnerung von Avoki“. Den Text sieht man auch am Sperrbildschirm.</small></span></button>`;
const health=`<ol class="sch"><li><span>Öffne die App <b>Health</b> und such nach <b>Medikamente</b>.</span></li><li><span>Tippe auf <b>Medikament hinzufügen</b>.</span></li><li><span>Wähl aus, wie oft und wann. Dann meldet sich dein iPhone jeden Tag von selbst.</span></li></ol>`;
function sicht(){const n=S.med.length;return['Medikamente',`<p>Trag ein, was du regelmäßig nimmst, zum Beispiel die Pille oder eine Allergietablette. Auf der Startseite hakst du es ab und siehst sofort, ob noch etwas offen ist.</p>
 ${S.med.map(m=>`<button class="ueb zl1" data-a="medauf" data-v="${m.i}"><span><b>${esc(m.n)}</b><small>${wann(m)}</small></span><span class="ib">${ic('vor')}</span></button>`).join('')}<button class="btn gr" style="margin-top:16px" data-a="medauf">${n?'Noch etwas eintragen':'Medikament eintragen'}</button>
 ${n?`<h2>Damit dein Handy klingelt</h2><p>Ist Avoki zu, kann ich dich nicht rufen. Dein Handy kann das aber.</p>${ios()?`<h3 style="margin-top:18px">Am besten mit der App Health</h3>${health}<h3 style="margin:18px 0 10px">Oder mit dem Kalender</h3>${kalK()}`:`${kalK()}<p class="dim" style="margin-top:12px">Oder stell dir einfach einen Wecker, der sich jeden Tag wiederholt.</p>`}`:''}
 <div class="info" style="margin-top:24px"><p>Vergessen? Schau in die Packungsbeilage oder frag in der Apotheke. Verlass dich bei wichtigen Medikamenten nicht nur auf eine App.</p></div><p class="dim" style="margin-bottom:34px">Die Liste bleibt nur auf diesem Gerät.</p>`]}

// ---------- Eintragen und ändern
const kopie=m=>({...m,z:[...m.z],w:[...(m.w||[])]});
const lies=st=>{const m=st.m,n=$('#me-n');if(!n)return;m.n=n.value.trim();m.z=[...document.querySelectorAll('.me-z')].map(e=>e.value||'08:00');const s=$('#me-s')?.value;if(s)m.s=s};
function vMed(st){const m=st.m,neu=!st.alt;return[neu?'Medikament eintragen':'Medikament ändern',`<label class="fe"><span>Name</span><input class="in" id="me-n" maxlength="30" autocomplete="off" value="${esc(m.n)}"></label>${neu?`<div class="chips" style="margin:-4px 0 20px">${VOR.map(v=>`<button class="chip" data-a="medn" data-v="${v}" aria-pressed="${m.n===v}">${v}</button>`).join('')}</div>`:''}
 <p style="font-weight:600;margin:20px 0 8px">Um wie viel Uhr?</p>${m.z.map((z,i)=>`<div class="row" style="margin-bottom:10px"><input class="in me-z" type="time" aria-label="Uhrzeit ${i+1}" value="${z}">${m.z.length>1?`<button class="ib fix" data-a="medzw" data-v="${i}" aria-label="Uhrzeit ${i+1} entfernen">${ic('zu')}</button>`:''}</div>`).join('')}${m.z.length<6?`<button class="lk" data-a="medzn">${ic('plus')}Weitere Uhrzeit</button>`:''}
 <p style="font-weight:600;margin:20px 0 8px">Wie oft?</p>${[['tag','Jeden Tag','Auch bei der Pille ohne Pause'],['pille','21 Tage, dann 7 Tage Pause','Für die Pille mit Pause'],['woche','An bestimmten Tagen','Zum Beispiel einmal pro Woche']].map(q=>`<button class="opt" data-a="medr" data-v="${q[0]}" aria-pressed="${m.r===q[0]}"><span><b>${q[1]}</b><small>${q[2]}</small></span></button>`).join('')}
 ${m.r==='woche'?`<div class="chips tage" style="margin-top:14px">${TG.map((t,i)=>`<button class="chip" data-a="medw" data-v="${i}" aria-pressed="${m.w.includes(i)}" aria-label="${TAG[i]}">${t}</button>`).join('')}</div>`:''}${m.r==='pille'?`<label class="fe" style="margin-top:14px"><span>Erster Tag der jetzigen Packung</span><input class="in" type="date" id="me-s" max="${addD(today(),28)}" value="${m.s}"></label>`:''}
 ${neu?'':verlauf(m)}<p class="fehler" id="me-f" role="alert"></p><div class="fuss"><button class="btn gr" data-a="medsp">Speichern</button>${neu?'':'<p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="medweg">Von der Liste nehmen</button></p>'}</div>`]}
const verlauf=m=>{const T=Array.from({length:7},(_,i)=>addD(today(),i-6)).filter(d=>d>=m.c);return T.length<2?'':`<h2>Letzte Tage</h2><table>${T.reverse().map(d=>{const E=S.medd[d]||{},L=dran(m,d)?m.z.map(z=>E[m.i+'|'+z]):[];return`<tr><td>${d===today()?'Heute':dat(d,{weekday:'long'})}</td><td>${!L.length?'<span class="dim">Pause</span>':L.map(x=>x?x+' Uhr':'<span class="dim">nicht abgehakt</span>').join('<br>')}</td></tr>`}).join('')}</table>`};
const auf=m=>{const st={m:kopie(m||{i:Date.now().toString(36),n:'',z:['08:00'],r:'tag',w:[wd()],s:today(),c:today()}),alt:!!m},g=()=>vMed(st);g.st=st;sheet(g)},hier=()=>ovs[ovs.length-1].st;

// ---------- Kalender: ein Termin je Uhrzeit, mit Alarm genau zu dieser Zeit
function ics(){
 const D=['MO','TU','WE','TH','FR','SA','SU'],e=[],st=new Date().toISOString().replace(/[-:]|\.\d+/g,''),sq=Math.floor(Date.now()/6e4)-29e6,t=s=>s.replace(/([\\;,])/g,'\\$1'),ab=(m,f)=>{let d=today()>m.s?today():m.s;while(!f(d))d=addD(d,1);return d};
 const ev=(id,d,z,r,n)=>{const T=t(S.set.medn?n:'Erinnerung von Avoki');e.push(`BEGIN:VEVENT\r\nUID:avoki-med-${id}@avoki\r\nDTSTAMP:${st}\r\nSEQUENCE:${sq}\r\nDTSTART:${d.replace(/-/g,'')}T${z.replace(':','')}00\r\nDURATION:PT5M\r\nRRULE:${r}\r\nSUMMARY:${T}\r\nTRANSP:TRANSPARENT\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${T}\r\nTRIGGER:PT0S\r\nEND:VALARM\r\nEND:VEVENT`)};
 for(const m of S.med)m.z.forEach((z,k)=>{const id=m.i+'-'+k;
  if(m.r==='pille')for(let i=0;i<21;i++){let d=addD(m.s,i);while(d<today())d=addD(d,28);ev(id+'-'+i,d,z,'FREQ=DAILY;INTERVAL=28',m.n)}
  else if(m.r==='woche')ev(id,ab(m,d=>dran(m,d)),z,'FREQ=WEEKLY;BYDAY='+m.w.map(i=>D[i]).join(','),m.n);
  else ev(id,ab(m,()=>true),z,'FREQ=DAILY',m.n)});
 return`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Avoki//DE\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n${e.join('\r\n')}\r\nEND:VCALENDAR\r\n`}

// Solange Avoki offen ist, meldet sie sich zur eingetragenen Zeit
let zuletzt=uhr();
setInterval(()=>{const j=uhr();if(j===zuletzt)return;const L=S.p&&S.med.length?offen(today()).filter(x=>!x.da&&x.z<=j&&x.z>zuletzt):[];zuletzt=j;if(!L.length)return;if(ruhig()&&tab==='heute'&&!$('#sch')?.value){const y=scrollY;render();scrollTo(0,y)}toast(`Es ist ${L[0].z} Uhr: ${liste([...new Set(L.map(x=>x.m.n))])}`)},1e4);

const A={
 med:()=>sheet(sicht),medauf(v){auf(S.med.find(m=>m.i===v))},
 medn(v){const st=hier();lies(st);st.m.n=v;if(v==='Pille'&&st.m.z.join()==='08:00')st.m.z=['20:00'];paint()},
 medr(v){const st=hier();lies(st);st.m.r=v;paint()},medw(v){const st=hier(),w=st.m.w;lies(st);st.m.w=(w.includes(+v)?w.filter(x=>x!==+v):[...w,+v]).sort();paint()},
 medzn(){const st=hier();lies(st);st.m.z.push(st.m.z.length>1?'20:00':'18:00');paint()},medzw(v){const st=hier();lies(st);st.m.z.splice(v,1);paint()},
 medsp(){const st=hier();lies(st);const m=st.m;if(!m.n)return $('#me-f').textContent='Wie heißt es?';if(m.r==='woche'&&!m.w.length)return $('#me-f').textContent='Wähle mindestens einen Tag.';m.z=[...new Set(m.z)].sort();if(m.r!=='pille'&&(!st.alt||m.s>today()))m.s=today();
  const i=S.med.findIndex(x=>x.i===m.i),neu=i<0;if(neu)S.med.push(m);else S.med[i]=m;save();
  // Beim ersten Mal gleich zur Liste, dort steht, wie das Handy erinnert
  if(neu&&ovs.length>1&&ovs[ovs.length-2]!==sicht)ovs[ovs.length-2]=sicht;close();toast(neu?`${m.n} steht jetzt auf der Startseite`:'Gespeichert')},
 medweg(){const m=hier().m,i=S.med.findIndex(x=>x.i===m.i),[alt]=S.med.splice(i,1);save();close();toast(`${alt.n} ist von der Liste`,()=>{S.med.splice(i,0,alt);save();if(ovs.length)paint();else render()})},
 medok(v){const[d,...k]=v.split('|'),key=k.join('|'),E=S.medd[d]=S.medd[d]||{};if(E[key])delete E[key];else E[key]=uhr();for(const t in S.medd)if(t<addD(today(),-400))delete S.medd[t];save();const y=scrollY;render();scrollTo(0,y)},
 medkal(){kalender('avoki-erinnerung.ics',ics())}};
return{A,karte,sicht,dran,ics,offen}})();
