// Fragen am Anfang, Auswertung und spätere Änderungen am Profil. Jede Frage erscheint nur, wenn sie zu den Antworten passt (wenn).
const FRG=(()=>{
const str=p=>(p.types||[]).some(k=>PLAN.ORTE.includes(k)),hat=(p,k)=>PLAN.arten(p).includes(k);
const alltagF=p=>p.age>=60||PLAN.bmi(p)>=35||p.goal==='alltag';
const V=t=>parseFloat(String(t??'').replace(',','.'));
const GEH=[1,2,2,3];
const Q=[
{k:'name',h:'Wie heißt du?',s:'Ich bin Avoki und stelle dir ein paar Fragen, damit dein Plan passt.',r:p=>`<label class="fe"><span>Vorname</span><input class="in" id="f-name" autocomplete="given-name" maxlength="24" value="${esc(p.name||gift.fuer||'')}"></label>`,ok:p=>{p.name=$('#f-name').value.trim();return p.name?'':'Wie darf ich dich nennen?'}},
{k:'body',h:'Ein paar Zahlen zu dir',s:'Damit alles zu dir passt. Es bleibt auf deinem Gerät.',r:p=>`<div class="chips" style="margin-bottom:18px" role="group" aria-label="Geschlecht">${[['w','Frau'],['m','Mann'],['x','Keine Angabe']].map(o=>`<button class="chip" data-a="osex" data-v="${o[0]}" aria-pressed="${p.sex===o[0]}">${o[1]}</button>`).join('')}</div>${[['age','Alter in Jahren','numeric'],['cm','Größe in cm','numeric'],['kg','Gewicht in kg','decimal']].map(f=>`<label class="fe"><span>${f[1]}</span><input class="in" id="f-${f[0]}" inputmode="${f[2]}" maxlength="5" autocomplete="off" value="${p[f[0]]?String(p[f[0]]).replace('.',','):''}"></label>`).join('')}<p id="bmi" role="status">${bmiT(p)}</p>`,
 ok:p=>{const z=zahlen();Object.assign(p,{age:z.age||p.age,cm:z.cm||p.cm,kg:z.kg||p.kg});const{age:a,cm:c,kg:k}=z;if(!p.sex)return'Bitte wähle Frau, Mann oder keine Angabe.';if(a<14)return'Avoki ist für Menschen ab 14 Jahren gemacht.';if(!(a>=14&&a<=99))return'Bitte gib dein Alter ein.';if(!(c>=120&&c<=225))return'Bitte gib deine Größe in Zentimetern ein.';if(!(k>=35&&k<=250))return'Bitte gib dein Gewicht in Kilogramm ein.';return''}},
{k:'job',h:'Wie sieht dein Alltag aus?',o:p=>[['Meistens sitzend',p.age>=60?'Lesen, Fernsehen, Auto':'Büro, Schule, Auto'],['Gemischt','Mal sitzen, viel gehen und stehen'],['Körperlich',p.age>=60?'Garten, Haus, Enkel, viel auf den Beinen':'Handwerk, Pflege, Gastro, Lager']]},
{k:'akt',h:'Wie aktiv warst du in den letzten drei Monaten?',o:[['Kaum Sport','Ich fange neu an'],['Ab und zu','Etwa einmal pro Woche'],['Regelmäßig','Zwei- bis dreimal pro Woche'],['Sehr aktiv','Viermal pro Woche oder öfter']]},
{k:'goal',h:'Was ist dir am wichtigsten?',o:p=>{const Z={abnehmen:['Abnehmen','Fett verlieren, Muskeln behalten'],muskeln:['Muskeln aufbauen','Stärker werden und Form bekommen'],ausdauer:['Ausdauer verbessern','Länger durchhalten, ohne zu schnaufen'],gesund:['Fit und gesund bleiben','Eine gute Mischung aus allem'],beweglich:['Beweglicher werden','Weniger Verspannung, mehr Freiheit'],sport:['Besser in meinem Sport werden','Schneller, stärker, weniger Verletzungen'],alltag:['Im Alltag stark und sicher bleiben','Aufstehen, Treppen, sicherer Stand']};return(p.age>=60?['alltag','gesund','abnehmen','beweglich','muskeln','ausdauer','sport']:['abnehmen','muskeln','ausdauer','gesund','beweglich','sport','alltag']).map(k=>[...Z[k],k])}},
{k:'gew',h:'Und was soll dein Gewicht machen?',wenn:p=>p.goal!=='abnehmen'&&p.age>=18,o:[['Halten','So passt es für mich','halten'],['Abnehmen','Langsam und ohne zu hungern','ab'],['Zunehmen','Kraft und Masse aufbauen','zu']]},
{k:'sicher',h:'Trifft etwas davon auf dich zu?',s:'Dann wähle ich Übungen, die sicher für dich sind.',wenn:alltagF,m:1,leer:1,nix:'Nichts davon',o:[['Ich bin manchmal unsicher auf den Beinen','Oder ich habe Angst zu stürzen','uns'],['Ich bin im letzten Jahr gestürzt','','sturz'],['Vom Boden komme ich schwer wieder hoch','Dann übst du im Stehen und am Stuhl','boden']],ok:p=>{const s=p.sicher=p.sicher||[];p.uns=s.includes('uns')||s.includes('sturz');p.boden=s.includes('boden');return''}},
{k:'stuhl',h:'Kannst du ohne Hände von einem Stuhl aufstehen?',wenn:alltagF,o:[['Ja, auch zehnmal hintereinander','',2],['Ja, ein paar Mal','',1],['Nein, ich stütze mich ab','Kein Problem, genau das üben wir',0]]},
{k:'types',h:'Wie willst du trainieren?',s:'Mein Vorschlag ist schon markiert. Ändere, was du magst.',m:1,o:p=>[['Laufen','Mit Ansagen, vom ersten Schritt bis zum langen Lauf','lauf',PLAN.darf('lauf',p)],['Gehen','Spaziergänge mit Plan, gut für Herz und Gelenke','geh',1],['Krafttraining','Mit Geräten, Hanteln oder dem eigenen Körper','kraft',1],['Kraft und Balance','Am Stuhl und an der Küchenzeile, für Alltag und sicheren Stand','bal',PLAN.alltag(p)],['Calisthenics','Nur dein Körper und vielleicht eine Stange','cali',PLAN.darf('cali',p)],['HIIT','Kurz und intensiv, Puls hoch','hiit',PLAN.darf('hiit',p)],['Athletik','Sprünge, Schnellkraft und Schutz vor Verletzungen','ath',PLAN.darf('ath',p)&&(p.goal==='sport'||p.akt>=2)],['Dehnen und Beweglichkeit','Ruhig, gut für Rücken und Hüfte','mob',1]].filter(x=>x[3])},
{k:'ort',h:'Wo trainierst du?',wenn:str,o:[['Zu Hause oder draußen','Mit dem, was da ist','heim'],['Im Fitnessstudio','Mit Geräten, Hanteln und Kabelzug','gym'],['Gemischt','An manchen Tagen im Studio, sonst zu Hause','mix']]},
{k:'gear',h:'Was hast du zu Hause?',s:'Nichts davon? Einfach weiter, es geht auch ohne.',wenn:p=>str(p)&&p.ort!=='gym',m:1,leer:1,o:[['Kurzhanteln','','kh'],['Kettlebell','','kb'],['Langhantel','','lh'],['Widerstandsband','','band'],['Klimmzugstange','Auch am Spielplatz oder im Park','stange'],['Schlingentrainer','Zum Beispiel TRX','trx'],['Springseil','','seil'],['Gymnastikball','','ball']],
 zu:p=>[['kh','Kurzhanteln'],['kb','Kettlebells'],['lh','Langhantel mit Scheiben']].filter(g=>p.gear.includes(g[0])).map(g=>`<label class="fe" style="margin-top:14px"><span>${g[1]}: Welche Gewichte in kg?</span><input class="in" id="f-wt-${g[0]}" autocomplete="off" maxlength="60" placeholder="${g[0]==='kb'?'8, 12, 16':g[0]==='kh'?'2, 5, 10':'20, 30, 40'}" value="${(p.wt?.[g[0]]||[]).map(x=>num(x)).join(', ')}"></label>`).join('')+(p.gear.some(g=>['kh','kb','lh'].includes(g))?'<p class="dim">Mit Komma und Leerzeichen trennen. Kannst du auch leer lassen.</p>':''),
 ok:p=>{p.wt=p.wt||{};for(const g of['kh','kb','lh']){const e=$('#f-wt-'+g);if(e)p.wt[g]=[...new Set((e.value.match(/\d+(?:[.,]\d+)?/g)||[]).map(V).filter(x=>x>0&&x<=300))].sort((a,b)=>a-b)}return''}},
{k:'push',h:'Wie viele Liegestütze schaffst du am Stück?',s:'Eine Schätzung reicht.',wenn:p=>str(p)&&!p.boden,o:[['Noch keine','Kein Problem, wir starten leichter'],['1 bis 10',''],['11 bis 25',''],['Mehr als 25','']]},
{k:'run',h:'Wie lange kannst du ohne Pause laufen?',wenn:p=>hat(p,'lauf'),o:[['Gar nicht oder unter 3 Minuten','Wir starten mit Gehen und Laufen'],['Etwa 5 bis 10 Minuten',''],['Etwa 20 bis 30 Minuten',''],['45 Minuten oder länger','']]},
{k:'geh',h:'Wie lange kannst du zügig gehen?',s:'Ohne Pause und ohne Schmerzen.',wenn:p=>hat(p,'geh')&&!hat(p,'lauf'),o:[['Unter 10 Minuten','Wir fangen klein an'],['Etwa 10 bis 15 Minuten',''],['Etwa 20 bis 30 Minuten',''],['Länger als 30 Minuten','']]},
{k:'days',h:'Wann hast du Zeit?',s:p=>PLAN.braucht(p)?'Drei Tage sind ideal. Auch kurze Einheiten zählen.':'Lieber realistisch als perfekt. Zwei bis vier Tage reichen für den Anfang.',
 r:p=>`<p style="font-weight:500">Trainingstage</p><div class="chips tage">${TG.map((t,i)=>`<button class="chip" data-a="oday" data-v="${i}" aria-pressed="${p.days.includes(i)}" aria-label="${TAG[i]}">${t}</button>`).join('')}</div>${p.ort==='mix'&&str(p)&&p.days.length?`<p style="font-weight:500">Davon im Studio</p><div class="chips tage">${p.days.map(i=>`<button class="chip" data-a="ogym" data-v="${i}" aria-pressed="${p.gymd.includes(i)}" aria-label="${TAG[i]} im Studio">${TG[i]}</button>`).join('')}</div>`:''}<p style="font-weight:500">Zeit pro Einheit</p><div class="chips">${[15,20,30,45,60,...(p.ort==='gym'||p.ort==='mix'||p.goal==='sport'?[75]:[])].map(m=>`<button class="chip" data-a="omin" data-v="${m}" aria-pressed="${p.mins===m}">${m} Min.</button>`).join('')}</div>`,
 ok:p=>!p.days.length?'Wähle mindestens einen Tag.':p.ort==='mix'&&str(p)&&!p.gymd.some(d=>p.days.includes(d))?'Wähle auch die Tage, an denen du im Studio bist.':'',da:p=>!(p.ort==='mix'&&str(p)&&!p.gymd.some(d=>p.days.includes(d)))},
{k:'limits',h:'Zwickt es irgendwo?',s:'Ich lasse Übungen weg, die dort belasten.',m:1,leer:1,nix:'Nein, alles gut',o:[['Knie','','knie'],['Unterer Rücken','','ruecken'],['Schulter','','schulter'],['Handgelenk','','hand']]},
{k:'health',h:'Trifft etwas davon auf dich zu?',u:'Herz- oder Kreislauferkrankung, hoher Blutdruck, der nicht gut eingestellt ist, Schmerzen in der Brust, Schwindel bei Anstrengung, frische Verletzung oder Operation, Osteoporose, Diabetes mit Insulin.',r:p=>`${[['0','Nein, nichts davon',''],['1','Ja, mindestens eines','Der Plan startet sanft und ohne HIIT'],...(p.sex==='m'||p.age>55?[]:[['2','Ich bin schwanger oder habe vor Kurzem entbunden','Der Plan startet sanft und ohne Kalorienziel']])].map(o=>`<button class="opt" data-a="ohe" data-v="${o[0]}" aria-pressed="${p.hq===+o[0]}"><span><b>${o[1]}</b>${o[2]?`<small>${o[2]}</small>`:''}</span></button>`).join('')}${p.hq?'<div class="info"><p>Bitte sprich vor dem ersten Training mit deiner Ärztin oder deinem Arzt und zeig den Plan her.</p></div>':''}`,ok:p=>p.hq==null?'Bitte wähle eine Antwort.':'',da:p=>p.hq!=null},
{k:'diet',h:'Wie isst du?',r:p=>`${[['alles','Ich esse alles'],['pesc','Fisch ja, Fleisch nein'],['vegi','Vegetarisch'],['vegan','Vegan']].map(o=>`<button class="opt" data-a="odiet" data-v="${o[0]}" aria-pressed="${p.diet===o[0]}"><b>${o[1]}</b></button>`).join('')}<p style="font-weight:500;margin-top:20px">Was soll ich weglassen?</p><div class="chips">${[['d','Milch'],['g','Gluten'],['n','Nüsse'],['e','Ei'],['s','Soja'],['f','Fisch']].map(o=>`<button class="chip" data-a="oavo" data-v="${o[0]}" aria-pressed="${p.avoid.includes(o[0])}">${o[1]}</button>`).join('')}</div>`,ok:()=>''},
{k:'tb',h:'Willst du mitschreiben, was du isst?',s:'Mit Strichcode-Scanner und Suche. Du kannst es jederzeit ein- und ausschalten.',wenn:p=>p.age>=18&&p.hq!==2,o:[['Nein, danke','Rezepte und Ideen gibt es trotzdem','nein'],['Ja, nach Mahlzeiten','Frühstück, Mittagessen, Abendessen und Snacks','mz'],['Ja, als einfache Liste','Alles für den Tag zusammen','liste']]}];
// So schaut Avoki bei jeder Frage
const POSE={name:'wink',body:'plan',job:'denk',akt:'denk',types:'ok',ort:'denk',gear:'denk',days:'plan',limits:'halt',health:'halt',diet:'koch',tb:'koch'};
const frage=()=>Q.find(q=>q.k===O.k),gilt=(q,p)=>!q.wenn||q.wenn(p),liste=()=>Q.filter(q=>gilt(q,O.p));
// fr merkt sich, was schon gefragt wurde. Ungefragtes hat nur einen vorsichtigen Standardwert
const da=(q,p)=>!!p.fr?.[q.k]&&(!q.da||q.da(p));
const opt=q=>typeof q.o==='function'?q.o(O.p):q.o;
function zahlen(){const v=k=>V($('#f-'+k)?.value);let c=v('cm');if(c>1&&c<2.5)c=Math.round(c*100);return{age:Math.round(v('age'))||0,cm:c||0,kg:v('kg')||0}}
function bmiT(p){if(!(p.age>=18&&p.cm>=120&&p.cm<=225&&p.kg>=35&&p.kg<=250))return'';const B=PLAN.BMI(p);return`<b>Dein BMI: ${num(B.b)}.</b> Das liegt ${B.t}.${B.b>=30?' Mit der App fängst du genau richtig an: sanft und Schritt für Schritt.':''}`}
// Nächste Frage: im normalen Ablauf der Reihe nach, beim Ändern nur die gewünschten und alles, was dadurch neu gefragt werden muss
function naechste(){
 const p=O.p,L=liste();if(!O.edit)return L[L.findIndex(q=>q.k===O.k)+1];
 const w=O.edit.slice(O.edit.indexOf(O.k)+1).map(k=>Q.find(q=>q.k===k));return(O.edit.includes(O.k)&&w.find(q=>gilt(q,p)))||L.find(q=>q.k!==O.k&&!da(q,p))}
function ask(){
 const q=frage(),p=O.p,L=liste(),i=L.indexOf(q);$('#nav').hidden=true;$('#app').style.padding=0;
 if(q.k==='types'&&!O.tv)p.types=PLAN.vorschlag(p);if(q.k==='days'&&!O.dv&&!O.edit)p.mins=PLAN.gentle(p)?20:30;
 if(q.m&&!p[q.k])p[q.k]=[];
 const b=q.r?q.r(p):opt(q).map((o,j)=>{const v=o[2]??j,on=q.m?p[q.k].includes(v):p[q.k]===v;return`<button class="opt" data-a="${q.m?'omany':'oone'}" data-v="${v}" aria-pressed="${on}">${q.m?`<span class="box ${on?'an':''}"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>`:''}<span><b>${o[0]}</b>${o[1]?`<small>${o[1]}</small>`:''}</span></button>`}).join('');
 const s=typeof q.s==='function'?q.s(p):q.s,letzt=!naechste(),bt=q.nix&&!p[q.k].length?q.nix:letzt?(O.edit?'Speichern':'Plan erstellen'):'Weiter';
 $('#app').innerHTML=`<div class="w frage"><div class="top" style="gap:12px"><button class="ib" style="margin-left:-12px" data-a="oback" aria-label="${O.edit&&!O.h.length?'Abbrechen':'Zurück'}">${ic(O.edit&&!O.h.length?'zu':'zur')}</button>${O.edit?'<span style="flex:1"></span>':`<div class="spur" role="progressbar" aria-valuenow="${i+1}" aria-valuemax="${L.length}" aria-label="Frage ${i+1} von ${L.length}">${L.map((_,j)=>`<i class="${j<=i?'an':''}"></i>`).join('')}</div>`}<button class="ib aa" data-a="gross" aria-pressed="${!!S.set.gross}" aria-label="Große Schrift">Aa</button></div><div class="avs">${AVO.svg(POSE[q.k]||'steh')}<div class="blase"><h1>${q.h}</h1>${s?`<p>${s}</p>`:''}</div></div>${q.u?`<p class="dim">${q.u}</p>`:''}<div style="margin-top:18px">${b}${q.zu?q.zu(p):''}</div><p class="fehler" id="fehler" role="alert"></p><div class="unten">${q.o&&!q.m&&!da(q,p)?'':`<button class="btn" data-a="onext">${bt}</button>`}</div></div>`;
 try{if(!O.edit)sessionStorage.setItem('avoki-frage',JSON.stringify(O))}catch{}}
const zeig=()=>{ask();scrollTo(0,0)},bleib=()=>{const y=scrollY;ask();scrollTo(0,y)};
// Eingetippte Werte merken, bevor die Seite neu gezeichnet wird
const grab=()=>{const q=frage();if(q.k==='body'||q.k==='gear')q.ok(O.p);if(q.k==='name')O.p.name=$('#f-name').value.trim()};
function weiter(){
 const q=frage(),e=(q.ok?q.ok(O.p):'')||(q.m&&!q.leer&&!O.p[q.k].length?'Wähle mindestens eine Art aus.':'');if(e){$('#fehler').textContent=e;return}
 (O.p.fr=O.p.fr||{})[O.k]=1;const n=naechste();if(n){O.h.push(O.k);O.k=n.k;return zeig()}schluss()}
// Alles, was nicht gefragt wurde, bekommt einen vorsichtigen Wert
function rund(p){
 p.health=p.hq>0;p.preg=p.hq===2;if(!alltagF(p)){p.uns=p.boden=false;delete p.sicher;delete p.stuhl}
 p.types=(p.types||[]).filter(k=>k!=='bal'||PLAN.alltag(p));if(!p.types.length)p.types=PLAN.vorschlag(p);p.push??=Math.max(0,(p.akt||0)-1);p.run??=0;p.geh??=GEH[p.akt||0];p.gear=p.gear||[];p.limits=p.limits||[];p.avoid=p.avoid||[];p.ort=p.ort||'heim';
 p.days=[...p.days].sort((a,b)=>a-b);p.gymd=p.ort==='mix'?(p.gymd||[]).filter(d=>p.days.includes(d)):[];if(p.goal==='abnehmen')p.gew='ab';p.swap=p.swap||{};return p}
function schluss(){
 const p=rund(O.p),neu=!S.p,ed=O.edit;if(neu){S.w=[{d:today(),kg:p.kg}];S.step=0;S.neu={start:today(),done:{}}}else if(S.p.kg!==p.kg)weight(p.kg);
 if(ed?.includes('push'))S.adj={};S.p=p;O=null;try{sessionStorage.removeItem('avoki-frage')}catch{}
 if(ed){if(ed[0]!=='diet')rebuild();else save();toast('Gespeichert');render();return scrollTo(0,0)}
 rebuild();navigator.storage?.persist?.().catch(()=>{});result()}

// ---------- Auswertung
const tage=L=>L.map(d=>TAG[d]).join(', ').replace(/, ([^,]*)$/,' und $1');
function why(p){
 const o=[],all=PLAN.week(p,S.step,S.adj),k={};all.ses.forEach(s=>k[s.kind]=(k[s.kind]||0)+1);const min=all.ses.reduce((a,s)=>a+s.min,0),T=PLAN.arten(p);
 o.push(['Umfang',`Rund ${min} Minuten pro Woche.${min<150?` Empfohlen sind mindestens 150 Minuten Bewegung. Den Rest schaffst du mit Gehen, Radfahren oder Gartenarbeit im Alltag.`:' Damit erreichst du die empfohlenen 150 Minuten Bewegung.'}`]);
 for(const a of p.types)if(!PLAN.darf(a,p))o.push([PLAN.KN[a],`Das passt im Moment nicht zu deinen Angaben. Stattdessen gibt es ${PLAN.KN[PLAN.ERSATZ[a]]||'Beweglichkeit'}.`]);
 if(k.lauf){const v=PLAN.vorlauf(p);o.push(['Laufen',v?`Die ersten ${v} Wochen gehst du zügig. Danach kommen kurze Laufteile dazu. So gewöhnen sich Gelenke und Sehnen daran.`:p.run<2?'Du wechselst zwischen Gehen und Laufen. Jede geschaffte Woche wird der Laufteil etwas länger, bis du 30 Minuten durchläufst.':`Die meisten Läufe sind ruhig, bei etwa ${PLAN.hr(p).join(' bis ')} Puls. So wächst die Ausdauer am besten.`])}
 if(k.geh)o.push(['Gehen','Du fängst mit einer Zeit an, die du gut schaffst. Jede Woche kommen ein paar Minuten dazu.']);
 if(PLAN.braucht(p))o.push(['Gleichgewicht','An jedem Trainingstag übst du kurz den sicheren Stand, am Anfang mit Festhalten. Das hilft nachweislich gegen Stürze.']);
 if(k.kraft||k.cali||k.ath||k.hiit){const g=p.gear.map(x=>GN[x]+(p.wt?.[x]?.length?` (${p.wt[x].map(y=>num(y)).join(', ')} kg)`:'')).join(', '),heim=g?`Zu Hause nutzt dein Plan: ${g}.`:'Zu Hause trainierst du mit deinem eigenen Körper.';o.push(['Ort',p.ort==='gym'?'Dein Plan nutzt Geräte, Hanteln und Kabelzug im Studio. Hast du einmal keine Zeit dafür, stellst du die Einheit mit einem Tipp auf zu Hause um.':p.ort==='mix'?`Am ${tage(p.gymd)} trainierst du im Studio. ${heim}`:heim])}
 if(k.kraft||k.cali)o.push(['Kraft',`Du startest auf Stufe ${PLAN.kLevel(p)+1} von 4. Nach jedem Training sagst du, wie es war, und die nächste Woche passt sich an.`]);
 if(k.ath)o.push(['Athletik','Sprünge, Kraft auf einem Bein und Nordic Curls machen dich schneller und schützen Knie und Oberschenkel.']);
 if(k.mob&&!T.includes('mob'))o.push(['Erholung','Ein Teil deiner Tage ist zum Dehnen da. So viele harte Tage hintereinander wären am Anfang zu viel.']);
 o.push(['Rhythmus','Drei Wochen steigern, eine Woche leichter. In der leichten Woche wird der Körper stärker.']);
 if(p.limits.length)o.push(['Rücksicht','Übungen, die deine empfindlichen Stellen belasten, sind draußen.']);
 return o}
function essenT(p){const F=PLAN.food(p,p.tb&&p.tb!=='nein'?1:0);if(F.young)return'Ausgewogene Rezepte ohne Kalorienziel, mit genug Eiweiß und Wasser.';
 return`Etwa ${num(F.kcal,0)} kcal und ${F.e} g Eiweiß pro Tag.${F.cut?' Das ist ein sanftes Minus, damit du Kraft und Muskeln behältst.':F.kein==='alt'?' Ein Minus rechnen wir ab 65 nicht ein, weil sonst Muskeln verloren gehen. Bewegung und Eiweiß bringen dir mehr.':F.plus?' Das ist ein kleines Plus für den Aufbau.':''}`}
function result(){
 const p=S.p,W=PLAN.week(p,S.step,S.adj),E=PLAN.etappe(p,p.kg);$('#nav').hidden=true;$('#app').style.padding=0;
 $('#app').innerHTML=`<div class="held"><div class="w" style="padding-top:calc(34px + env(safe-area-inset-top))"><h1 style="font-size:2.7rem">Dein Plan steht, ${esc(p.name)}</h1>${AVO.sagt('jubel','<p>Den habe ich nur für dich gemacht. Schau ihn dir in Ruhe an.</p>')}</div></div><div class="w" style="padding-bottom:30px">${p.health?'<div class="info" style="margin-top:18px"><p><b>Zuerst zur Ärztin oder zum Arzt.</b> Zeig den Plan her, bevor du startest. Hör sofort auf bei Brustschmerz, Atemnot oder Schwindel.</p></div>':''}
 <h2 style="margin-top:22px">Deine Woche</h2><ul class="bahn">${W.ses.map(s=>`<li><div><span class="tg">${TG[s.day]}</span><span><b>${s.title}</b><small>${s.min} Min.${ortT(s)}, ${sub(s)}</small></span></div></li>`).join('')}</ul>
 ${E?`<h2>Dein erstes Ziel</h2><p>Von ${num(E.start)} auf <b>${num(E.ziel)} kg</b>${E.weit?'':', in sechs bis zwölf Monaten'}. Schon das tut Herz und Gelenken gut.${E.weit?` Danach geht es weiter bis ${num(E.weit)} kg, beides zusammen in sechs bis zwölf Monaten. Hol dir dafür auch ärztliche Unterstützung, damit geht es leichter.`:''}</p>`:''}
 <h2>Essen</h2><p>${essenT(p)}</p>
 <div class="mehr"><details><summary><b>Warum dieser Plan?</b>${ic('vor')}</summary>${why(p).map(x=>`<div style="padding:10px 0"><h3 style="margin-bottom:4px">${x[0]}</h3><p style="margin:0">${x[1]}</p></div>`).join('')}</details></div>
 <button class="btn" style="margin-top:24px" data-a="heim">Los geht es</button></div>`;scrollTo(0,0)}

const neuP=()=>({name:'',sex:null,types:[],gear:[],gymd:[],days:[0,2,4],mins:30,limits:[],diet:'alles',avoid:[]}),tog=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v];
const A={
 los(){let o;try{o=JSON.parse(sessionStorage.getItem('avoki-frage'))}catch{}O=o?.p&&o.k&&o.h?o:{k:Q[0].k,h:[],p:neuP()};zeig()},
 oback(){grab();const k=O.h.pop();if(!k){O=null;render();return scrollTo(0,0)}O.k=k;zeig()},
 onext:()=>weiter(),
 oone(v){const q=frage();O.p[q.k]=isNaN(v)?v:+v;bleib();setTimeout(()=>{if(O&&frage()===q)weiter()},180)},
 omany(v){grab();const k=O.k;if(k==='types')O.tv=1;O.p[k]=tog(O.p[k],v);bleib()},
 osex(v){grab();O.p.sex=v;bleib()},oday(v){O.p.days=tog(O.p.days,+v).sort();O.p.gymd=O.p.gymd.filter(d=>O.p.days.includes(d));bleib()},ogym(v){O.p.gymd=tog(O.p.gymd,+v).sort();bleib()},omin(v){O.dv=1;O.p.mins=+v;bleib()},ohe(v){O.p.hq=+v;bleib()},odiet(v){O.p.diet=v;bleib()},oavo(v){O.p.avoid=tog(O.p.avoid,v);bleib()},
 edit(v){const E={body:['body','job'],goal:['goal','gew'],types:['types'],ort:['ort','gear'],days:['days'],fit:['akt','push','run','geh','sicher','stuhl'],limits:['limits'],health:['health'],diet:['diet']}[v],p={gymd:[],...structuredClone(S.p)};closeAll();O={k:E.find(k=>gilt(Q.find(q=>q.k===k),p))||E[0],h:[],p,edit:E,tv:1,dv:1};zeig()},
 gross(){if(O)grab();S.set.gross=!S.set.gross;save();gross();if(O)bleib();else if(ovs.length)paint();else render()}};
function tippt(e){if(!O||!/^f-(age|cm|kg)$/.test(e.target.id))return;const b=$('#bmi');if(b)b.innerHTML=bmiT(zahlen())}
return{A,ask,why,essenT,rund,tippt,Q,str}})();
