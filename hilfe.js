// Avoki begleitet durch die App: Gruß auf der Startseite, Hilfe, kurze Erklärungen und Rundgang
const HILFE=(()=>{
const tagN=()=>Math.floor(new Date(today()+'T12:00')/864e5),wechsel=L=>L[tagN()%L.length];
const ART={kraft:'Heute machen wir dich stark. Nimm dir Zeit für jede Übung.',cali:'Heute arbeitest du mit dem eigenen Körper. Lieber langsam und sauber.',ath:'Heute wirst du schneller und stabiler. Wärm dich gut auf.',hiit:'Heute wird es kurz und flott. Mach die Pausen wirklich.',lauf:'Heute ist Laufen dran. Ganz locker, reden muss noch gehen.',geh:'Heute ist Gehen dran. Feste Schuhe an, ich sage dir jeden Teil an.',mob:'Heute wird gedehnt. Ruhig atmen und nichts erzwingen.',bal:'Heute üben wir Kraft und sicheren Stand. Festhalten ist immer erlaubt.'};
// Krankheitspause: S.pausen = [[erster Tag, erster Tag danach, 1 = selbst beendet], …]
const letzte=()=>S.pausen[S.pausen.length-1],ruht=(d=today())=>S.pausen.some(q=>d>=q[0]&&d<q[1]);
const lang=k=>new Date(k+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}),bis=(n=0)=>lang(addD(letzte()[1],n-1));
// x kommt von nextSes(), d von n Einheiten sind geschafft, cur ist eine angefangene Einheit
function wort(x,d,n,cur){
 const L=TRN(),t=today(),l=L.map(q=>q.d).sort().pop(),weg=l?Math.round((new Date(t+'T12:00')-new Date(l+'T12:00'))/864e5):0,heute=x.w==='heute',P=letzte(),aus=ruht();
 if(cur&&!aus)return['steh','Da waren wir mitten drin. Machen wir weiter?'];
 if(x.done&&!aus)return['jubel',n&&d>=n?'Alle Einheiten dieser Woche geschafft. Ich bin stolz auf dich!':wechsel(['Stark gemacht! Trink etwas und ruh dich aus.','Für heute hast du alles geschafft. Gut gemacht!','Das war super. Deine Muskeln arbeiten jetzt für dich weiter.'])];
 if(/12-31$/.test(t))return['jubel',heute?'Eine kleine Runde vor dem Feuerwerk? Oder wir starten morgen frisch ins neue Jahr.':'Morgen beginnt ein neues Jahr. Ich freu mich, dass ich dich begleiten darf!'];
 if(/01-01$/.test(t))return['jubel',heute?'Frohes neues Jahr! Wir starten ganz gemütlich.':'Frohes neues Jahr! Schön, dass wir es gemeinsam angehen.'];
 if(aus)return['ruhe','Gute Besserung! Ruh dich gut aus und trink viel. Ich warte auf dich.',1];
 if(P&&t<addD(P[1],14)&&!L.some(q=>q.d>=P[1]))return['wink',P[2]?'Schön, dass du wieder fit bist! Wir fangen langsam an.':'Bist du wieder ganz gesund? Dann fangen wir langsam an. Wenn nicht, tipp auf mich, dann machen wir länger Pause.',1];
 if(!L.length){if(heute)return['wink','Heute ist dein erstes Training. Ich bin bei jeder Übung dabei und zeige dir, wie es geht.'];if(x.rest)return['wink',x.s?`Dein erstes Training ist am ${TAG[x.s.day]}. Schau dich bis dahin in Ruhe um.`:'Deine erste Woche startet am Montag. Wenn du magst, fangen wir heute schon an.']}
 if(weg>=8)return['wink','Schön, dass du wieder da bist! Wir fangen locker an und holen nichts nach.'];
 if(heute)return['steh',ART[x.s.kind]];
 if(x.w==='offen')return['denk',`Vom ${TAG[x.s.day]} ist noch etwas offen. Kein Stress, heute passt es auch.`];
 return['ruhe',wechsel(['Heute ist Ruhetag. In der Pause werden deine Muskeln stärker.','Heute ist Pause. Ein kleiner Spaziergang tut trotzdem gut.','Ruhetag! Schlaf gut und trink genug.'])]}
const gruss=(x,d,n,cur)=>{const[p,t,kurz]=wort(x,d,n,cur);return`<div class="avs"><button class="avb" data-a="avoki" aria-label="Avoki um Hilfe fragen">${AVO.svg(p)}</button><div class="blase"><p>${t}</p>${n&&!kurz?`<p><small>${d} von ${n} ${n===1?'Einheit':'Einheiten'} diese Woche geschafft</small></p>`:''}<button class="lk" data-a="avoki">Frag mich etwas</button></div></div>`};

// ---------- Hilfe
const kraftArt=()=>['bal','kraft','cali','hiit','ath'].find(k=>S.p.types.includes(k)&&PLAN.darf(k,S.p))||(PLAN.alltag(S.p)?'bal':'kraft');
const kurzS=(k,m)=>extraS(k,m,PLAN.ORTE.includes(k)?'heim':undefined);
const knopf=(k,m,n)=>{const s=kurzS(k,m);return`<button class="opt" data-a="kurz" data-v="${k}|${m}"><span><b>${n||s.title}</b><small>${s.min} Minuten</small></span></button>`};
const pk=(n,t,b)=>`<button class="opt" data-a="pausew" data-v="${n}"><span><b>${t}</b><small>Bis ${b}, zählt nicht als Fehltag</small></span></button>`;
const FRAGEN={
zeit:['Ich habe wenig Zeit','Zehn Minuten reichen','ok',()=>`<p>Kurz ist viel besser als gar nicht. Such dir etwas aus, ich zähle mit.</p>`,()=>knopf(kraftArt(),10)+knopf('mob',10,'Dehnen')+(PLAN.darf('geh',S.p)?knopf('geh',10):'')],
lust:['Ich habe keine Lust','Dann nur fünf Minuten','wink',()=>`<p>Das kennt jeder. Mach nur fünf Minuten mit mir. Willst du danach aufhören, hörst du auf.</p>`,()=>knopf('mob',5,'Ein bisschen dehnen')+(PLAN.darf('geh',S.p)?knopf('geh',5,'Einmal um den Block'):'')],
weh:['Mir tut etwas weh','Was du jetzt tun kannst','halt',()=>`<p>Sticht es oder schmerzt ein Gelenk, hör bitte sofort auf. Ein Ziehen im Muskel am Tag danach ist Muskelkater und normal.</p>`,()=>`<div class="info"><p><b>Druck oder Schmerz in der Brust, Atemnot, Schwindel oder plötzliche Schwäche?</b> Sofort aufhören und den Notruf 112 wählen.</p></div><button class="opt" data-a="edit" data-v="limits"><span><b>Eine Stelle schonen</b><small>Ich lasse Übungen weg, die dort belasten</small></span></button>${nextSes().s?`<button class="opt" data-a="ses" data-v="${nextSes().s.id}"><span><b>Eine Übung austauschen</b><small>Tipp auf die zwei Pfeile neben der Übung</small></span></button>`:''}<p class="dim">Wird es nach ein paar Tagen nicht besser, lass es ärztlich anschauen.</p>`],
krank:['Ich bin krank oder erschöpft','Pause ist auch Training','ruhe',()=>ruht()?`<p>Du machst Pause bis ${bis()}. Ruh dich gut aus.</p>`:`<p>Dann ruh dich aus. Solange du krank bist, machen wir kein Training.${FAST.an()?' Gefastet wird dann auch nicht.':''}</p>`,()=>`<p><b>Leichte Erkältung:</b> Warte, bis du zwei bis drei Tage ganz gesund warst.</p><p><b>Fieber oder Grippe:</b> Mach mindestens zwei Wochen Pause.</p><p>Bist du unsicher oder herzkrank, frag vorher in der Arztpraxis. Wirst du danach schnell müde oder stolpert dein Herz, lass es bitte anschauen.</p>${ruht()?`<button class="opt" data-a="pausex"><span><b>Ich bin wieder fit</b><small>Pause beenden, wir fangen langsam an</small></span></button>${pk(7,'Eine Woche länger',bis(7))}`:pk(7,'Eine Woche Pause',lang(addD(today(),6)))+pk(14,'Zwei Wochen Pause',lang(addD(today(),13)))+knopf('mob',10,'Nur müde? Sanft dehnen')}`],
schwer:['Es ist zu schwer oder zu leicht','Ich passe deinen Plan an','plan',()=>`<p>Sag mir, wie es sich anfühlt. Dann ändere ich die nächsten Einheiten.</p>`,()=>`<button class="opt" data-a="anders" data-v="-1"><span><b>Zu schwer</b><small>Leichtere Übungen, weniger Wiederholungen</small></span></button><button class="opt" data-a="anders" data-v="1"><span><b>Zu leicht</b><small>Mehr Wiederholungen, neue Übungen</small></span></button><p class="dim">Nach jedem Training frage ich dich, wie es war. Damit wird der Plan von Woche zu Woche passender.</p>`],
essen:['Was soll ich heute essen?','Ideen, die zu dir passen','koch',()=>`<p>Das habe ich dir für heute ausgesucht. Tipp auf ein Gericht, dann zeige ich dir jeden Schritt.</p>`,()=>{const D=today(),M=TGB.mahl(D);return Object.keys(TGB.SN).filter(k=>M[k]).map(k=>`<button class="opt" data-a="rez" data-v="${k}|${D}"><span><b>${M[k].r.n}</b><small>${TGB.SN[k]}, ${M[k].r.m} Minuten${TGB.kc()?`, ${M[k].v.k} kcal`:''}</small></span></button>`).join('')+'<button class="btn zwei" data-a="rezalle">Alle Rezepte ansehen</button>'}]};
// Kurze Antworten in einfachen Worten
const WISSEN=()=>[
['Was sind Sätze und Wiederholungen?','Eine Wiederholung ist eine Bewegung, zum Beispiel einmal in die Hocke und wieder hoch. Mehrere hintereinander sind ein Satz. 3 × 8 heißt: acht Wiederholungen, dann Pause, und das dreimal.'],
['Wie anstrengend soll es sein?','Die letzten zwei Wiederholungen dürfen schwer sein, die Haltung bleibt aber sauber. Schaffst du locker drei mehr, nimm etwas mehr Gewicht. Wird die Haltung schlecht, hör früher auf.'],
['Wie atme ich richtig?','Atme aus, wenn es schwer wird, und ein, wenn du zurückgehst. Halte die Luft nie an.'],
['Kannst du mich sehen?','Nein. Ich zeige dir bei jeder Übung den häufigsten Fehler und wie es besser geht, aber ich habe keine Kamera auf dich gerichtet. Ein Spiegel hilft, oder jemand, der kurz zuschaut.'],
['Was tun bei Muskelkater?','Er ist normal und vergeht nach ein paar Tagen von selbst. Geh spazieren, beweg dich locker und gib den Muskeln Zeit. Schmerzt nur eine Stelle oder wird es schlimmer, mach Pause.'],
['Warum gibt es Ruhetage?','Beim Training setzt du den Reiz, stärker wirst du danach. Ohne Pause wirst du müde statt fit.'],
['Wann merke ich etwas?','Viele fühlen sich nach zwei bis drei Wochen fitter. Mehr Kraft spürst du meist nach vier bis sechs Wochen, sehen kannst du es oft nach zwei bis drei Monaten.'],
['Was sind Eiweiß, Kohlenhydrate und Fett?','Eiweiß baut Muskeln auf und hält lange satt. Kohlenhydrate geben Kraft fürs Training. Gesunde Fette brauchst du für Zellen und Hormone. Zusammen heißen sie Makros.'],
['Wie viel soll ich trinken?',`Dein Ziel sind etwa ${num(PLAN.food(S.p).water,2)} Liter am Tag. Beim Sport und bei Hitze gern mehr. Wasser und ungesüßter Tee sind am besten.${S.p.health?' Hat dir jemand in der Arztpraxis eine Trinkmenge genannt, gilt diese.':''}`],
['Was heißt Calisthenics, HIIT und Athletik?','Calisthenics ist Training mit dem eigenen Körper, zum Beispiel Liegestütze und Klimmzüge. HIIT ist ein kurzer Wechsel aus Tempo und Pause. Athletik sind Sprünge, Schnellkraft und Übungen gegen Verletzungen.'],
['Wie misst du Kilometer und Tempo?','Mit dem GPS in deinem Handy, eine Uhr brauchst du nicht. Das Tempo in Minuten pro Kilometer kommt aus deiner letzten Minute. Lass den Bildschirm an, sonst hört das Handy auf zu messen. Drinnen am Laufband geht es nicht, dann trag die Kilometer am Schluss selbst ein. Deine Strecke wird nicht gespeichert und nicht verschickt.'],
...(TGB.kc()?[['Wie rechnest du verbrannte Kalorien?','Aus deinem Gewicht, der Zeit und der Art der Bewegung. Gibt es beim Laufen oder Gehen Kilometer, rechne ich stattdessen über die Strecke, weil das genauer ist. Doppelt zählt nichts. Es bleibt aber immer eine Schätzung.'],
['Zählen auch meine Schritte?','Ja. Trag die Zahl von deiner Uhr auf der Startseite ein. Ein Teil gehört zu deinem Alltag und steckt schon in deinem Tagesbedarf. Alles darüber zählt zu den verbrannten Kalorien. Schritte aus deinem Training ziehe ich ab, damit nichts doppelt zählt. Zeigt deine Uhr andere kcal an, trag sie daneben selbst ein.']]:[]),
['Wie oft soll ich mich wiegen?','Einmal pro Woche reicht. Nimm immer denselben Tag und dieselbe Waage, am besten morgens vor dem Frühstück. Dazwischen schwankt das Gewicht von allein, das ist meist nur Wasser. Den Tag wählst du bei Erfolge unter „Wiegetag“. Dann erinnere ich dich auf der Startseite.'],
['Wie messe ich meinen Körper ab?','Tipp bei Erfolge auf „Körper abmessen“. Ein Bild zeigt dir bei jeder Stelle, wo das Maßband liegt. Alle vier Wochen reicht, und du misst nur, was du willst. So siehst du auch, wenn du Fett verlierst und Muskeln dazukommen, obwohl die Waage gleich bleibt.'],
['Kann ich ein Training wieder löschen?','Ja. Tipp im Plan auf das Training und dann auf „Löschen“. Was länger her ist, findest du bei Erfolge im Trainingstagebuch. Danach ist es im Plan wieder offen.'],
['Warum höre ich dich nicht?','Stell dein Handy lauter und tipp im Training oben rechts auf den Lautsprecher, falls er durchgestrichen ist. Am iPhone muss der Lautlos-Modus aus sein. In den Einstellungen kannst du auch die Stimme von deinem Handy wählen.'],
['Kann ich die Startseite ändern?','Ja. Tipp ganz unten auf der Startseite auf „Startseite anpassen“. Dort verschiebst du die Bereiche und blendest aus, was du nicht brauchst.'],
['Erinnerst du mich an Medikamente?','Trag sie in den Einstellungen unter Medikamente ein. Dann stehen sie mit Uhrzeit auf der Startseite. Klingeln kann ich nur, solange Avoki offen ist. Für den Rest zeige ich dir dort, wie dein Handy dich erinnert.'],
...(FAST.darf()?[['Kann ich mit dir intervallfasten?','Ja. Tipp in den Einstellungen unter „Essen und Trinken“ auf „Intervallfasten“. Du wählst das System, die Uhrzeiten und die Tage selbst. Ich zähle auf der Startseite mit, mache dir Mut und helfe dir, wenn der Hunger kommt.']]:[]),
['Wo sind meine Daten?','Nur auf diesem Gerät, ohne Konto. Wechselst du das Handy, sichere sie vorher in den Einstellungen.']];
const zeile=(k,f)=>`<button class="opt" data-a="hilf" data-v="${k}"><span><b>${f[0]}</b><small>${f[1]}</small></span></button>`;
const vHilfe=()=>['Avoki hilft dir',`${AVO.sagt('wink','<p><b>Ich bin für dich da.</b></p><p>Was brauchst du gerade?</p>')}<div style="margin-top:20px">${FAST.laeuft()?'<button class="opt" data-a="fashu"><span><b>Ich habe Hunger beim Fasten</b><small>Wir halten zusammen durch</small></span></button>':''}${Object.entries(FRAGEN).map(([k,f])=>zeile(k,f)).join('')}</div>
 <h2>Kurz erklärt</h2><div class="mehr" style="margin-top:0">${WISSEN().map(w=>`<details><summary><b>${w[0]}</b>${ic('vor')}</summary><p>${w[1]}</p></details>`).join('')}</div>
 <button class="btn gr" style="margin:26px 0 34px" data-a="tour">Zeig mir die App</button>`];
const vFrage=k=>()=>{const f=FRAGEN[k];return[f[0],`${AVO.sagt(f[2],f[3]())}<div style="margin:20px 0 30px">${f[4]()}</div>`]};

// ---------- Rundgang: fünf Stationen, jederzeit überspringbar
const TOUR=()=>[['.oval','zeig','Hier wartet dein Training. Tipp auf den weißen Knopf, dann starten wir gemeinsam.'],['.tab[data-v=plan]','plan','Im Plan siehst du deine ganze Woche. Du kannst Tage verschieben und Übungen austauschen.'],['.tab[data-v=essen]','koch',TGB.an()?'Hier schreibst du mit, was du isst. Dazu gibt es Rezepte mit Nährwerten, Schritt für Schritt.':'Hier findest du Rezepte mit Nährwerten, Schritt für Schritt erklärt.'],['.tab[data-v=erfolge]','jubel','Hier sammeln wir, was du geschafft hast: Einheiten, Abzeichen und den Verlauf von Gewicht und Körpermaßen.'],['.held .avb','','Und wenn du etwas brauchst, tipp einfach auf mich. Ich bin immer da!']];
let st=null;
function tour(){st={i:0,L:TOUR().filter(t=>$(t[0]))};S.set.tour=1;save();const d=document.createElement('div');d.id='tour';d.tabIndex=-1;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Rundgang');$('#tour')?.remove();document.body.append(d);document.body.classList.add('zu');ebene();station()}
function station(){
 const d=$('#tour');if(!d||!st)return;const[q,p,t]=st.L[st.i],e=$(q),z=st.i===st.L.length-1;if(!e)return ende();document.body.classList.toggle('tour',q!=='.held .avb');
 e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),m=q==='.oval'?-4:6,oben=r.top+r.height/2>innerHeight*.56;
 d.innerHTML=`<div class="loch" style="left:${r.left-m}px;top:${r.top-m}px;width:${r.width+2*m}px;height:${r.height+2*m}px;border-radius:${q==='.oval'?999:20}px"></div><div class="tb" style="${oben?`bottom:${innerHeight-r.top+m+14}px`:`top:${r.bottom+m+14}px`}">${AVO.sagt(p,`<p aria-live="polite">${t}</p>`,{s:p?'li':oben?'ueber':'un'})}<div class="row"><button class="btn weiss" data-a="tourw">${z?'Alles klar':'Weiter'}</button>${z?'':'<button class="btn fix" style="width:auto;background:#ffffff2e" data-a="tourx">Überspringen</button>'}</div></div>`;d.focus({preventScroll:true});
 // Auf kleinen Handys nach oben rücken, damit die Knöpfe ganz zu sehen sind
 const b=d.querySelector('.tb'),R=b.getBoundingClientRect();if(!oben&&R.bottom>innerHeight-10)b.style.top=Math.max(8,innerHeight-10-R.height)+'px'}
function ende(){st=null;document.body.classList.remove('tour');$('#tour')?.remove();if(!ovs.length)document.body.classList.remove('zu');ebene()}
addEventListener('resize',()=>st&&station());

const A={
 avoki(){sheet(vHilfe)},hilf:k=>sheet(vFrage(k)),
 kurz(v){const[k,m]=v.split('|'),s=kurzS(k,+m);s.id='x-'+Date.now();s.extra=1;s.mins=+m;X[s.id]=s;sheet(vSes(s.id))},
 pausew(v){const alt=[structuredClone(S.pausen),S.plan];if(ruht())letzte()[1]=addD(letzte()[1],+v);else S.pausen.push([today(),addD(today(),+v)]);
  ohne(s=>!s.skip&&!isDone(s)&&addD(S.plan.wk,s.day)<letzte()[1],'p');fertig(`Pause bis ${bis()}`,alt)},
 pausex(){if(!ruht())return;const alt=[structuredClone(S.pausen),S.plan],q=letzte(),t=today(),neu=q[0]>=t;if(neu)S.pausen.pop();else{q[1]=t;q[2]=1}
  ohne(s=>s.skip==='p'&&(neu||s.day>=wd()),false);fertig('Schön, dass du wieder fit bist!',alt)},
 // Leichter oder schwerer: ändert sich am Plan nichts, sagen wir das auch
 anders(v){const T=PLAN.arten(S.p),alt=structuredClone(S.adj),plan=S.plan,bild=()=>JSON.stringify(PLAN.week(S.p,S.step,S.adj).ses.map(s=>[s.main,s.seg,s.rounds])),a=bild();for(const k of T)S.adj[k]=PLAN.clamp((S.adj[k]||0)+ +v,-2,3);
  if(bild()===a){S.adj=alt;return dlg(v<0?'Leichter geht es gerade nicht':'Mehr geht gerade nicht',`${AVO.sagt('denk',`<p>${v<0?'Du bist schon auf der sanftesten Stufe. Mach weniger Runden oder tausch einzelne Übungen aus.':'Du bist schon ganz oben. Nimm schwerere Gewichte oder leg einen Trainingstag dazu.'}</p>`)}<button class="btn" data-a="dzu">Verstanden</button>`)}
  rebuild();closeAll();go('plan');toast(v<0?'Dein Plan ist jetzt leichter':'Dein Plan ist jetzt fordernder',()=>{S.adj=alt;S.plan=plan;save();render()})},
 rezalle(){closeAll();go('essen');A2('esst','rez')},
 tour(){closeAll();go('heute');requestAnimationFrame(()=>requestAnimationFrame(tour))},tourw(){st.i++;st.i<st.L.length?station():ende()},tourx:ende};
const A2=(a,v)=>TGB.A[a](v);
const ohne=(f,x)=>{S.plan={...S.plan,ses:S.plan.ses.map(s=>f(s)?{...s,skip:x}:s)}},fertig=(t,alt)=>{save();closeAll();go('heute');toast(t,()=>{[S.pausen,S.plan]=alt;save();render()})};
return{A,gruss,tour,ruht,bis,get an(){return!!st}}})();
