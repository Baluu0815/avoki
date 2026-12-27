// Intervallfasten, freiwillig: System und Zeiten frei wählbar. Avoki begleitet durch die Pause, macht Mut und erinnert
// S.fast = {s System, v von, b bis, t [Wochentage], w {Wochentag: [von, bis]}, k kcal am Fastentag, sa sanfter Start seit, g eigener Grund,
//   m {auf, mut, bald, zu} Erinnerungen, mb Minuten vor Schluss, mz Uhrzeit fürs Mutmachen, kal Stand im Kalender, c eingerichtet am, aus,
//   h {Tag: [von, bis] | 0 | 1} Ausnahmen für einen Tag, x {Tag: zuletzt gegessen}, wenn jemand früher fertig war oder später gegessen hat}
// S.fastl = [{d Tag, a von, e bis, z Ziel in Minuten, ok}], an Fastentagen {d, t: 1, ok}
const FAST=(()=>{
const MIN=6e4,z2=n=>String(n).padStart(2,'0'),mi=z=>+z.slice(0,2)*60+ +z.slice(3,5),hm=m=>{m=(m+2880)%1440;return z2(Math.floor(m/60))+':'+z2(m%60)};
const um=(d,z)=>new Date(d+'T'+z),iso=(t=new Date())=>PLAN.key(t)+'T'+z2(t.getHours())+':'+z2(t.getMinutes()),min=(a,b)=>Math.round((b-a)/MIN);
const wt=d=>(new Date(d+'T12:00').getDay()+6)%7,diff=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5),tagN=()=>Math.floor(new Date(today()+'T12:00')/864e5);
// Texte: Uhrzeit, Dauer, Stunden
const zt=x=>{const z=typeof x==='string'?x.slice(-5):iso(x).slice(11);return z.endsWith(':00')?String(+z.slice(0,2)):+z.slice(0,2)+z.slice(2)},uhr=x=>zt(x)+'\u00a0Uhr';
const dau=m=>{const h=Math.floor(m/60),r=m%60;return[h?h+'\u00a0Std.':'',r||!h?r+'\u00a0Min.':''].filter(Boolean).join(' ')},std=m=>{const h=Math.floor(m/60),r=m%60;return[h?`${h}\u00a0${h===1?'Stunde':'Stunden'}`:'',r||!h?`${r}\u00a0${r===1?'Minute':'Minuten'}`:''].filter(Boolean).join(' und ')};
const tagT=d=>({0:'heute',1:'morgen'}[diff(d,today())]||'am '+TAG[wt(d)]),gross1=t=>t[0].toUpperCase()+t.slice(1),liste=L=>L.join(', ').replace(/, ([^,]*)$/,' und $1');

// ---------- Systeme. p = Pause in Minuten, z = Vorschlag für das Essensfenster
const SY={
'12:12':{p:720,z:['07:00','19:00'],t:'Ganz sanft. Die Nacht zählt mit, tagsüber merkst du wenig davon.'},
'14:10':{p:840,z:['09:00','19:00'],t:'Ein guter Anfang. Du frühstückst später oder isst früher zu Abend.'},
'16:8':{p:960,z:['12:00','20:00'],t:'Am beliebtesten. Meist fällt das Frühstück oder das Abendessen weg.'},
'18:6':{p:1080,z:['12:00','18:00'],t:'Für Geübte. Alle Mahlzeiten passen in sechs Stunden.'},
'20:4':{p:1200,z:['14:00','18:00'],t:'Sehr streng. In vier Stunden genug Gutes zu essen ist schwer.'},
eig:{n:'Eigene Zeiten',z:['10:00','19:00'],t:'Du bestimmst selbst, von wann bis wann du isst.'},
tage:{n:'5:2',t:'An zwei Tagen pro Woche isst du sehr wenig, sonst ganz normal. Ein Tag oder drei Tage gehen auch.'}};
const lg=(v,b)=>(mi(b)-mi(v)+1440)%1440||1440,FMIN=240,FMAX=840,PMAX=1200;
const alleZ=F=>[...new Set(F.t.map(i=>(F.w?.[i]||[F.v,F.b]).join()))].map(x=>x.split(',')),pause=F=>Math.max(...(F.t.length?alleZ(F):[[F.v,F.b]]).map(z=>1440-lg(...z)));
const nam=F=>{if(F.s==='tage')return`${7-F.t.length}:${F.t.length}`;if(F.s!=='eig')return F.s;const p=1440-lg(F.v,F.b);return p%60?'Eigene Zeiten':`${p/60}:${24-p/60}`};
// Ein Viertel vom Bedarf, wie es bei 5:2 üblich ist
const kVor=()=>PLAN.clamp(Math.round(PLAN.food(S.p,1).voll*.25/50)*50,500,800);

// ---------- Für wen es nicht passt
const nein=(p=S.p)=>p.preg?'preg':p.age<18?'jung':PLAN.BMI(p).b<18.5?'bmi':'';
const ohneT=(p=S.p)=>p.age>=65?'Ab 65 lassen wir das lieber. An so knappen Tagen verlierst du leicht Muskeln.':PLAN.BMI(p).b<20?'Das passt bei deinem Gewicht nicht. Dir würde zu viel Energie fehlen.':'';
const da=()=>!!S.fast&&!S.fast.aus,an=()=>da()&&!nein(),darf=()=>da()||!nein();

// ---------- Fenster und Pausen
// Zeiten nach Plan. Beim sanften Start ist das Fenster anfangs zwölf Stunden offen und wird jede Woche eine Stunde kleiner
const rest=(F,d,p)=>F.sa&&p>720?Math.max(0,p-720-60*Math.max(0,Math.floor(diff(d,F.sa)/7))):0;
function regel(F,d){if(!F.t.includes(wt(d)))return null;const[v,b]=F.w?.[wt(d)]||[F.v,F.b],q=rest(F,d,1440-lg(v,b)),a=Math.min(q,Math.max(0,mi(v)-420));return[hm(mi(v)-a),hm(mi(b)+q-a)]}
const zeiten=d=>{const h=S.fast.h?.[d];return HILFE.ruht(d)||h===0?null:h||regel(S.fast,d)};
const fen=(d,roh)=>{const z=roh?regel(S.fast,d):zeiten(d);if(!z)return null;const a=um(d,z[0]);let b=um(d,z[1]);if(b<=a)b=um(addD(d,1),z[1]);return{a,b}};
// Die Pause, die am Tag d endet. Sie beginnt, wenn das Fenster davor zugeht. Wer früher fertig war, darf auch früher wieder essen.
// Länger als geplant wird sie nur, wenn jemand die Zeit für diesen Tag selbst so einstellt, und nie länger als 20 Stunden
function zeit(d,roh){
 const f=fen(d,roh);if(!f)return null;const g=fen(addD(d,-1),roh),plan=g?g.b:new Date(f.a-(1440-min(f.a,f.b))*MIN),x=!roh&&S.fast.x?.[d],a=x?new Date(x):plan,z=Math.min(min(plan,f.a),min(a,f.a),!roh&&!S.fast.h?.[d]&&zeit(d,1)?.z||PMAX,PMAX);
 return z>0?{d,f,a,z,e:new Date(+a+z*MIN)}:{d,f,e:f.a}}
const tagD=d=>{const h=S.fast.h?.[d];return!HILFE.ruht(d)&&(h!=null?!!h:S.fast.t.includes(wt(d)))},eint=d=>S.fastl.find(x=>x.d===d);
// Wo wir gerade stehen: fasten (bis b), offen (bis b), tag (Fastentag), frei oder krank
function lage(n=new Date()){
 if(!an())return null;const F=S.fast,t=PLAN.key(n);if(HILFE.ruht(t))return{k:'krank'};
 if(F.s==='tage')return{k:tagD(t)?'tag':'frei',d:t};
 for(let i=-1;i<3;i++){const d=addD(t,i),p=zeit(d);if(!p)continue;
  // Früher aufgehört oder früher satt: Dann gilt, was wirklich war
  const E=eint(d),e=E?.e&&new Date(E.e),auf=e&&e<p.e?e:p.e,m=addD(d,1),x=F.x?.[m]&&fen(m)&&new Date(F.x[m]),zu=x&&x>auf?x:p.f.b;
  if(n>=auf&&n<zu)return{k:'offen',d,a:auf,b:zu,p,E,frag:!E&&!!p.a&&iso(p.e)>F.c};
  if(p.a&&n>=p.a&&n<auf)return{k:'fasten',d,a:p.a,b:auf,p}}
 return{k:'frei',p:naechst(n)}}
// Die nächste Pause, die noch nicht begonnen hat, und ob gleich nach diesem Essensfenster eine kommt
function naechst(n=new Date()){const t=PLAN.key(n);for(let i=0;i<9;i++){const p=zeit(addD(t,i));if(p?.a>n)return p}}
const folgt=L=>!!zeit(addD(L.d,1))?.a;
const laeuft=()=>['fasten','tag'].includes(lage()?.k);

// ---------- Protokoll
const trag=(d,o)=>{const alt=eint(d);S.fastl=S.fastl.filter(x=>x.d!==d);if(o)S.fastl.push({...o,d});S.fastl.sort((a,b)=>a.d<b.d?-1:1);if(S.fastl.length>800)S.fastl.shift();save();return alt};
const zahl=()=>S.fastl.filter(x=>x.ok).length,wie=(a,e,z)=>({a:iso(a),e:iso(e),z,ok:min(a,e)>=z-15?1:0});
// Alte Ausnahmen wegräumen
const putz=()=>{const F=S.fast,g=addD(today(),-3);for(const k of['h','x'])for(const d in F[k]||{})if(d<g)delete F[k][d];save()};
const setz=(k,d,v)=>{const F=S.fast,alt=F[k]?.[d];F[k]=F[k]||{};if(v===undefined)delete F[k][d];else F[k][d]=v;putz();return()=>{setz(k,d,alt);neu()}};
// Nur den eigenen Bereich neu zeichnen, damit nirgends etwas Getipptes verschwindet
const neu=()=>{const e=$('[data-b=fas]');if(ovs.length)paint();else if(tab==='heute'&&e&&da())e.innerHTML=karte();else{const y=scrollY;render();scrollTo(0,y)}};
const heim=()=>{closeAll();go('heute');$('[data-b=fas]')?.scrollIntoView({block:'center'})};

// ---------- Was Avoki dazu sagt. Der Satz wechselt mit der Stunde
const hart=()=>{const x=nextSes();return x.w==='heute'&&!HILFE.ruht()&&['kraft','cali','ath','hiit','lauf'].includes(x.s.kind)};
function mut(L,ueber){
 const n=new Date(),h=n.getHours(),F=S.fast,w=A=>(A=A.filter(Boolean))[(tagN()+h)%A.length],r=L.b?min(n,L.b):0,g=L.a?min(L.a,n):0,gr=F.g&&`Du weißt ja, warum du das machst: „${esc(F.g)}“`;
 if(L.k==='tag')return ueber?'Das macht nichts, ein Tag entscheidet nicht. Trink noch ein Glas Wasser. Morgen isst du wieder normal.':h<11?'Fang mit einem großen Glas Wasser oder einem Tee an. Ich bin den ganzen Tag bei dir.':h<16?w(['Gemüse, klare Suppe, Eier und Skyr machen satt und haben wenig Kalorien.','Teil dir das Essen gut ein, zum Beispiel auf zwei kleine Mahlzeiten.',hart()&&'Heute lieber nur locker bewegen. Dein Training kannst du im Plan auf morgen legen.',gr]):h<20?w(['Das meiste vom Tag hast du schon geschafft. Weiter so!',gr]):'Fast geschafft! Morgen isst du wieder normal.';
 if(L.k==='offen')return!S.fastl.length&&!L.frag?`Iss dich in Ruhe satt. ${zeit(addD(L.d,1))?.a?`Um ${uhr(L.b)} machen wir gemeinsam Pause.`:''}`:r<=60?'Bald ist Pause. Etwas mit Eiweiß hält dich lange satt.':w(['Iss dich satt, am besten mit viel Eiweiß, Gemüse und Vollkorn.','Iss langsam und genieß es. Du hast Zeit.','Vergiss auch jetzt das Trinken nicht.']);
 if(r<=30)return'Gleich geschafft, bleib dran!';
 if(g<60)return w(['Ab jetzt machen wir Pause. Putz dir die Zähne, dann ist auch der Kopf fertig mit Essen.','Ab jetzt machen wir Pause. Stell dir ein Glas Wasser hin.']);
 if(h>=22||h<5)return'Schlaf gut! Im Schlaf schaffst du den größten Teil ganz von selbst.';
 if(r<=120)return w(['Nur noch ein kleines Stück! Überleg dir schon, was du Gutes isst.','Du bist fast da. Ein Glas Wasser hilft dir über die letzte Zeit.',gr]);
 if(Math.abs(g/(g+r)-.5)<.05)return'Die Hälfte ist geschafft. Weiter so!';
 if(h>=17)return w(['Lust auf etwas Süßes? Trink einen Tee. Nach einer Viertelstunde ist es oft vorbei.','Mach es dir gemütlich. Morgen früh hast du das meiste schon geschafft.','Ein Abend ohne Naschen. Ich bin bei dir!',gr]);
 return w([`${std(Math.floor(g/60)*60)} hast du schon geschafft. Trink jetzt ein großes Glas Wasser.`,'Tee und schwarzer Kaffee sind erlaubt, nur ohne Milch und Zucker.','Hunger kommt in Wellen und geht auch wieder. Wird es schwer, tipp auf den grünen Knopf.',hart()&&'Dein Training heute passt am besten in dein Essensfenster. Locker gehen oder dehnen geht auch jetzt.',gr])}

// ---------- Karte auf der Startseite
const kopf=(ok,F=S.fast)=>`<div class="tkk">${hG('Intervallfasten',ok)}<button class="chip" data-a="fast" aria-label="Fasten einstellen, gerade ${nam(F)}">${nam(F).replace(' Zeiten','')}</button></div>`;
const gesicht=(L,q)=>{const h=new Date().getHours();return L.k==='fasten'&&(h>=22||h<5)?'schlaf':q>.88||L.k==='offen'?'lach':'froh'};
// Avoki läuft mit: links der Anfang, rechts das Ziel
const bahn=(q,l,r,g,t)=>`<div class="fab" style="--q:${q.toFixed(4)}" role="img" aria-label="${t}"><i></i><span>${AVO.kopf(g)}</span></div><div class="fal" aria-hidden="true"><span>${l}</span><span>${r}</span></div>`;
const teil=(L,n=new Date())=>PLAN.clamp((n-L.a)/(L.b-L.a),0,1),nochT=L=>`Noch ${dau(Math.max(1,Math.ceil((L.b-new Date())/MIN)))}`;
const lauf=L=>{const q=teil(L);return bahn(q,uhr(L.a),uhr(L.b),gesicht(L,q),`${Math.round(q*100)} Prozent ${L.k==='fasten'?'der Pause geschafft':'vom Essensfenster vorbei'}`)};
const satz=(L,u)=>`<p class="fat">${mut(L,u)}</p>`,ander=L=>`<button class="lk" data-a="fasheu">${L.k==='fasten'?gross1(tagT(L.d))+' andere Zeiten':'Heute länger oder kürzer'}</button>`;
const hung='<button class="btn gr" data-a="fashu">Ich habe Hunger</button>';
// Wer erst am Abend hereinschaut, kann die letzte Pause noch eintragen
const letzte=L=>{const d=addD(L.d,-1),p=!eint(d)&&zeit(d);return p?.a&&iso(p.e)>S.fast.c&&p.e<=new Date()?`<button class="lk" data-a="faslet" data-v="${d}">${d===today()?'Heute':'Gestern'} geschafft?</button>`:''};
const sig=L=>[L.k,L.d||'',new Date().getHours()].join('-');
function karte(){
 const s=nein(),F=S.fast;if(s)return`<div class="pane fas">${kopf()}<p style="margin:0">${{preg:'Jetzt fasten wir nicht. In der Schwangerschaft und Stillzeit braucht dein Körper regelmäßig genug von allem.',jung:'Unter 18 fasten wir nicht. Du wächst noch und brauchst regelmäßig genug von allem.',bmi:'Dein Gewicht liegt jetzt unter dem Normalbereich. Deshalb hören wir mit dem Fasten auf. Iss dich satt, gern auch öfter am Tag.'}[s]}</p><button class="btn gr" style="margin-top:14px" data-a="fasaus">Verstanden</button></div>`;
 const L=lage(),E=L.E||L.d&&eint(L.d),t=today();let c='',ok=0;
 if(L.k==='krank')c='<p style="margin:0">Solange du krank bist, fasten wir nicht. Iss, was dir guttut, und trink viel.</p>';
 else if(L.k==='fasten')c=`<p class="faz"><b data-fr>${nochT(L)}</b><span>Essen ${L.d===t?'':tagT(L.d)+' '}ab ${uhr(L.b)}</span></p>${lauf(L)}${satz(L)}<div class="row fkn">${hung}<button class="btn zwei" data-a="fasiss">Ich esse jetzt</button></div><div class="flk">${ander(L)}${letzte(L)}</div>`;
 else if(L.k==='offen'){const f=folgt(L);ok=E?.ok;c=L.frag?`<p class="faz"><b>Du darfst wieder essen!</b><span>Hast du ${std(L.p.z)} durchgehalten?</span></p><div class="row fkn"><button class="btn gr" data-a="fasja">Ja, geschafft</button><button class="btn zwei" data-a="fasnein">Nicht ganz</button></div>${f?`<p class="fat" data-fr>${nochT(L)}, dann machen wir wieder Pause.</p>`:`<p class="fat">${nP(naechst())}</p>`}`
  :f&&min(L.a,L.b)<=FMAX?`<p class="faz"><b data-fr>${nochT(L)}</b><span>Essen ${bisT(L)}</span></p>${lauf(L)}${satz(L)}`:freiT({p:naechst()});
  // Fertig mit Essen ist man erst, wenn das geplante Fenster begonnen hat, nicht nach einem Bissen in der Nacht
  if(!L.frag&&f&&new Date()>=L.p.f.a)c+=`<button class="btn zwei" style="margin-top:14px" data-a="fasfer">Ich bin fertig mit Essen</button><div class="flk">${ander(L)}</div>`}
 else if(L.k==='tag'){ok=E?.ok;c=ok?'<p class="faz"><b>Fastentag geschafft!</b><span>Morgen isst du wieder normal.</span></p>':E?'<p style="margin:0">Heute war nicht dein Tag, und das ist in Ordnung. Morgen isst du wieder normal.</p>':fastT(L)}
 else c=freiT(L);
 return`<div class="pane fas" data-k="${sig(L)}">${kopf(ok)}${c}</div>`}
// Fastentag: wenig essen statt gar nichts
function fastT(L){
 const F=S.fast,g=TGB.an()?Math.round(TGB.tagS(today())?.[0]||0):null,sp=g==null?0:TGB.sport(today()),k=F.k+sp,spaet=new Date().getHours()>=18,q=g==null?0:Math.min(1,g/k);
 return`<p class="faz"><b>${g==null?`Etwa ${num(k,0)} kcal`:g<=k?`Noch ${num(k-g,0)} kcal`:`${num(g-k,0)} kcal darüber`}</b><span>${g==null?'Heute ist Fastentag. Iss zwei kleine Mahlzeiten.':`Heute ist Fastentag: ${num(g,0)} von ${num(F.k,0)} kcal${sp?`, dazu kommen ${num(sp,0)} vom Sport`:''}`}</span></p>${g==null?'':`<div class="balk" style="margin-top:12px" role="img" aria-label="${Math.round(q*100)} Prozent gegessen"><i style="width:${q*100}%"></i></div>`}${satz(L,g>k*1.1)}
 ${spaet?`<p style="font-weight:600;margin:0 0 8px">Hat es geklappt?</p><div class="row fkn"><button class="btn gr" data-a="fastok" data-v="${L.d}|1">Ja, geschafft</button><button class="btn zwei" data-a="fastok" data-v="${L.d}|0">Nicht ganz</button></div><button class="lk" data-a="fashu">Ich habe Hunger</button>`:`<div class="row fkn">${hung}<button class="btn zwei" data-a="fastnein">Heute nicht</button></div>`}`}
const nP=p=>p?`Die nächste Pause beginnt ${tagT(PLAN.key(p.a))} um ${uhr(p.a)}.`:'Danach ist keine Pause geplant.',bisT=L=>`bis ${PLAN.key(L.b)!==today()&&min(new Date(),L.b)>FMAX?tagT(PLAN.key(L.b))+' ':''}${uhr(L.b)}`;
function freiT(L){
 const F=S.fast,t=today();if(F.s!=='tage'){const l=letzte({d:addD(t,1)})||letzte({d:t});return`<p style="margin:0">Heute isst du wie immer. ${L.p?nP(L.p):''}</p>${l?`<div class="flk">${l}</div>`:''}`}
 const g=addD(t,-1),i=[1,2,3,4,5,6,7,8].find(i=>tagD(addD(t,i)));
 if(tagD(g)&&!eint(g)&&g>=F.c.slice(0,10))return`<p class="faz"><b>Gestern war Fastentag</b><span>Hat es geklappt?</span></p><div class="row fkn"><button class="btn gr" data-a="fastok" data-v="${g}|1">Ja, geschafft</button><button class="btn zwei" data-a="fastok" data-v="${g}|0">Nicht ganz</button></div>`;
 return`<p style="margin:0">Heute isst du normal.${i===1?' Morgen ist Fastentag. Iss nicht auf Vorrat, das brauchst du nicht.':i?` Dein nächster Fastentag ist ${TAG[wt(addD(t,i))]}.`:''}</p>`}
// Zeile im Reiter Essen
function zeile(d){
 const L=lage();if(!L)return'';const t=S.fast.s==='tage'?tagD(d)&&d>=S.fast.c.slice(0,10)?`Fastentag: höchstens ${num(S.fast.k,0)} kcal`:'':d!==today()?'':L.k==='fasten'?`Du fastest noch. Essen ${L.d===d?'':tagT(L.d)+' '}ab ${uhr(L.b)}`:L.k==='offen'&&folgt(L)?`Essensfenster offen ${bisT(L)}`:'';
 return t?`<button class="fzl" data-a="fast"><span>${t}</span>${ic('vor')}</button>`:''}

// ---------- Tagesziel: an Fastentagen wenig, an den anderen Tagen kein zusätzliches Minus
const mutS=m=>m<=240?`Nur noch ${std(m)}. Du schaffst das!`:'Halte durch, du schaffst das!';
const macht=(F,k,e)=>{const f=Math.round(k*.3/9/5)*5;return{...F,kcal:k,e,f,c:Math.max(10,Math.round((k-e*4-f*9)/4/5)*5)}};
function fuer(d,F){const f=S.fast;if(!an()||f.s!=='tage'||F.young||d<f.c.slice(0,10))return F;return tagD(d)?{...macht(F,f.k,Math.min(F.e,Math.round(f.k*.1/5)*5)),ft:1}:F.cut&&!S.p.eig?macht(F,F.voll,F.e):F}
// Leichte Rezepte für den Fastentag
const leicht=()=>REZ.filter(r=>PLAN.fits(r,S.p)).map(r=>({r,v:PLAN.calc(r)})).filter(x=>x.v.k<=250&&x.v.e>=6).sort((a,b)=>b.v.e-a.v.e);
function mahl(d){
 if(!an()||S.fast.s!=='tage'||!tagD(d)||d<S.fast.c.slice(0,10))return null;const L=leicht(),n=Math.floor(new Date(d+'T12:00')/864e5),w=S.eat[d]?.sw||{},o={},x=r=>r&&{...r,f:1,n:L.length};
 for(const s of['f','m','a','s']){const g=L.find(q=>q.r.id===w[s])||(s==='m'?L[n%L.length]:s==='a'?L[(n+Math.ceil(L.length/2))%L.length]:null);if(g)o[s]=x(g)}return o}
const mzT=(s,d,t)=>{const f=(s==='f'||s==='a')&&an()&&S.fast.s!=='tage'&&fen(d);if(!f)return t;const a=iso(f.a).slice(11),b=iso(f.b).slice(11);return s==='f'&&a>='10:00'?`Erste Mahlzeit, ab ${uhr(a)}`:s==='a'&&b>a&&b<='18:00'&&zeit(addD(d,1))?.a?`Letzte Mahlzeit, vor ${uhr(b)}`:t};
const zielT=()=>an()&&S.fast.s==='tage'?`An deinen Fastentagen sind es ${num(S.fast.k,0)} kcal. An allen anderen Tagen isst du normal, das sind ${num(fuer(addD(today(),[0,1,2].find(i=>!tagD(addD(today(),i)))||0),TGB.ziel()).kcal,0)} kcal.`:'';

// ---------- Hunger: Avoki hält mit durch
const hier=()=>ovs[ovs.length-1]?.st;
const blatt=(st,f)=>{const g=()=>f(st);g.st=st;return g};
const hin=h=>h<1?'Deine Pause hat gerade erst angefangen.':h<2?'Eine Stunde liegt schon hinter dir.':`${std(h*60)} liegen schon hinter dir.`;
function vHunger(st){
 const L=lage();if(!['fasten','tag'].includes(L?.k))return['Du darfst essen',`${AVO.sagt('jubel',`<p><b>${L?.k==='offen'?'Dein Essensfenster ist offen!':'Jetzt ist keine Pause.'}</b></p><p>Iss dich in Ruhe satt${L?.k==='offen'&&folgt(L)?`, ${bisT(L)} ist Zeit`:''}.</p>`)}<div class="fuss"><button class="btn gr" data-a="zu">Alles klar</button></div>`];
 const F=S.fast,l=(S.water[today()]||0)*.25;
 return['Ich habe Hunger',`${AVO.sagt('steh',`<p><b>Das schaffen wir zusammen!</b></p><p>Hunger kommt in Wellen. Oft wird er nach 10 bis 20 Minuten von selbst kleiner.</p>${F?.g?`<p>Denk daran, warum du das machst: „${esc(F.g)}“</p>`:''}`)}
 ${L?.k==='fasten'?`<p class="faz" style="margin:20px 0 14px"><b data-fr>${nochT(L)}</b><span>${hin(Math.floor(min(L.a,new Date())/60))}</span></p>`:'<p style="margin:20px 0 14px">Heute darfst du ja eine Kleinigkeit essen. Gemüse, klare Suppe, ein Ei oder Skyr machen satt und haben wenig Kalorien.</p>'}
 <button class="opt" data-a="fasbeg"><span><b>Zehn Minuten mit mir durchhalten</b><small>${S.set.voice&&STIMME.kann?'Wir atmen ruhig, und ich rede dir gut zu':'Wir atmen ruhig, bis die Welle vorbei ist'}</small></span></button>
 <button class="opt${st.w?' gut':''}" data-a="faswas"><span><b>${st.w?'Gut gemacht! Noch ein Glas?':'Ein Glas Wasser trinken'}</b><small>${st.w?`Heute schon ${num(l,2)} Liter, ist bei Wasser eingetragen`:'Ich trage es gleich bei Wasser ein'}</small></span></button>
 <button class="opt" data-a="kurz" data-v="mob|5"><span><b>Fünf Minuten dehnen</b><small>Bringt dich auf andere Gedanken</small></span></button>
 ${PLAN.darf('geh',S.p)?'<button class="opt" data-a="kurz" data-v="geh|5"><span><b>Einmal um den Block</b><small>Fünf Minuten an der frischen Luft</small></span></button>':''}
 <button class="opt" data-a="fasweh"><span><b>Mir ist schwindlig oder schlecht</b><small>Dann hören wir sofort auf</small></span></button>
 <p class="dim" style="margin:16px 0 6px">Auch erlaubt: ungesüßter Tee und schwarzer Kaffee, ohne Milch und Zucker.</p>${L?.k==='fasten'?'<button class="lk" style="margin-bottom:26px" data-a="fasiss">Ich esse jetzt</button>':'<div style="height:26px"></div>'}`]}
const vWeh=()=>['Dann hören wir auf',`${AVO.sagt('halt','<p><b>Iss und trink jetzt etwas.</b></p><p>Setz oder leg dich hin und mach langsam. Auf deinen Körper zu hören ist genau richtig.</p>')}
 <div class="info" style="margin-top:20px"><p><b>Schmerzen in der Brust, Atemnot, Verwirrtheit oder Ohnmacht?</b> Wähl sofort den Notruf 112.</p></div><p>Hast du Diabetes? Miss gleich deinen Zucker. Ist er zu niedrig, nimm Traubenzucker oder Saft.</p><p class="dim">Passiert dir das öfter, lass das Fasten sein und sprich mit deiner Arztpraxis.</p>
 <div class="fuss"><button class="btn gr" data-a="faswehok">Fasten für heute beenden</button><p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="fasaus">Ganz mit dem Fasten aufhören</button></p></div>`];

// ---------- Zehn Minuten zusammen: ein ruhiger Kreis zum Atmen, vier Sekunden ein, sechs aus
const BEG=10*60,ATEM=1e4;
// Jede Minute sagt sie einen Satz, zwei Runden im Wechsel. Die Sätze sind aufgenommen: Wer einen ändert, nimmt ihn neu auf (werkzeug/stimme.py)
const SAGT={a0:'Ich bleib bei dir. Zehn Minuten, dann schauen wir weiter.',a1:'Trink einen Schluck Wasser.',a2:'Lass die Schultern locker und atme mit mir.',a3:'Hunger ist wie eine Welle. Er wird stark und dann wieder kleiner.',a4:'Schau kurz aus dem Fenster. Was siehst du?',
 a6:'Du machst das für dich. Darauf darfst du stolz sein.',g:'Denk daran, warum du das machst.',a7:'Steh kurz auf und streck dich ganz nach oben.',a8:'Merkst du es? Meistens wird es jetzt schon leichter.',
 b0:'Da bin ich! Diese zehn Minuten schaffen wir zusammen.',b1:'Mach dir einen Tee, ganz ohne Zucker.',b3:'Auch diese Welle geht vorbei. Ich bin bei dir!',b4:'Summ dein Lieblingslied. Das macht gute Laune!',b6:'Du bist stärker, als du denkst.',b7:'Geh ein paar Schritte, das lenkt ab.',b8:'Nur noch zwei Minuten, das schaffst du!',
 z:'Zehn Minuten geschafft! Ist es jetzt leichter?',s:'Stark! Ich bin stolz auf dich!'};
const RUNDEN=['a0 a1 a2 a3 a4 halb0 a6 a7 a8 e0','b0 b1 a2 b3 b4 halb1 b6 b7 b8 e2'].map(x=>x.split(' ')),wo=k=>[SAGT[k]?'fa':'a',k];
const runde=()=>RUNDEN[(tagN()+nrB++)%2].map(k=>k==='a6'&&S.fast?.g?'g':k),sagtB=k=>k==='g'?`${SAGT.g.slice(0,-1)}: „${esc(S.fast.g)}“`:STIMME.text(wo(k));
let uhrB=0,wl=null,nrB=0;
const mmss=s=>`${Math.floor(s/60)}:${z2(s%60)}`,ton=k=>S.set.voice&&STIMME.sag([wo(k)]);
// Aufnahmen schon holen, damit sie auch ohne Netz da sind
const hol=()=>{if(S.set.voice&&an())STIMME.vorab(['fa','a'])},bereit=st=>STIMME.bald([...st.S,'z','s','f0'].map(wo));
const tonI=()=>ic(S.set.voice?'laut':'stumm'),tonN=()=>`Stimme ${S.set.voice?'aus':'ein'}schalten`,tonK=()=>STIMME.kann&&!hier().fertig?`<button class="ib" data-a="faston" aria-label="${tonN()}">${tonI()}</button>`:'';
function vBeg(st){
 if(st.fertig){const L=lage();if(L?.k==='offen')return['Du darfst essen',`${AVO.sagt('jubel',`<p><b>${TXT[1]}</b></p><p>Deine Pause ist um. Iss dich in Ruhe satt.</p>`)}<div class="fuss"><button class="btn gr" data-a="fasheim">Weiter</button></div>`];return['Geschafft!',`${AVO.sagt('jubel',`<p><b>Zehn Minuten geschafft!</b></p><p>Ist es jetzt leichter?${L?.k!=='fasten'?'':min(new Date(),L.b)<=240?` Bis ${uhr(L.b)} sind es nur noch ${std(Math.max(1,min(new Date(),L.b)))}.`:' Den Rest schaffen wir auch noch.'}</p>`)}<div class="fuss"><button class="btn gr" data-a="fasweit">Ja, ich halte weiter durch</button><button class="btn zwei" style="margin-top:10px" data-a="fasbeg" data-v="1">Noch einmal zehn Minuten</button>${L?.k==='fasten'?'<p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="fasiss">Ich esse jetzt</button></p>':''}</div>`]}
 return['Zehn Minuten',`<div class="fbe"><div class="atm" style="animation-delay:-${(Date.now()-st.t0)%ATEM}ms">${AVO.svg('steh')}</div><p class="fbt" data-ba aria-hidden="true"></p><p class="zahl" data-bz role="timer"></p><p class="fbs" data-bs role="status"></p></div><div class="fuss"><button class="btn zwei" data-a="zu">Es geht schon wieder</button></div>`]}
function begT(){
 const st=hier();if(!st?.beg||st.fertig){clearInterval(uhrB);uhrB=0;wl?.release?.().catch?.(()=>{});wl=null;return}
 // Ist die Pause vorher um, hören wir da auf
 const n=Date.now(),t=(n-st.t0)/1000,l=Math.ceil(BEG-t),r=st.bis?Math.min(l,Math.ceil((st.bis-n)/1000)):l;if(r<=0){st.fertig=1;paint();if(r>-90)ton(lage()?.k==='offen'?'f0':'z');navigator.vibrate?.(200);return begT()}
 const S1=(q,x)=>{const e=$(q);if(e&&e.dataset.x!==x){e.dataset.x=x;e.innerHTML=x}},i=Math.min(9,Math.floor(t/60));S1('[data-bz]',mmss(l));S1('[data-ba]',(t*1000%ATEM)<4000?'Einatmen':'Ausatmen');S1('[data-bs]',sagtB(st.S[i]));
 if(st.i!==i){st.i=i;ton(st.S[i])}}
function begl(){const L=lage(),st={beg:1,t0:Date.now(),bis:L?.k==='fasten'?+L.b:0,S:runde(),i:-1,kopf:tonK},alt=hier()?.beg;if(alt){ovs[ovs.length-1]=blatt(st,vBeg);paint()}else sheet(blatt(st,vBeg));navigator.wakeLock?.request('screen').then(x=>{wl=x}).catch(()=>{});clearInterval(uhrB);uhrB=setInterval(begT,250);begT();if(S.set.voice)bereit(st)}

// ---------- Einrichten: zuerst fragen, dann System, dann Zeiten
const ruf=(t,l,n,x)=>`<a class="btn zwei" style="margin-top:14px" href="tel:${t}">${l}: ${n}</a><p class="dim" style="margin:6px 0 0;text-align:center">${x}</p>`;
const HILFT=ruf('0800201120','Österreich','0800 20 11 20','Hotline für Essstörungen, kostenlos und anonym')+ruf('+49221892031','Deutschland','0221 89 20 31','Bundesinstitut für Öffentliche Gesundheit');
function vFast(st){
 const p=S.p,s=nein();
 if(s)return['Intervallfasten',`${AVO.sagt('halt',`<p><b>Das lassen wir jetzt lieber.</b></p><p>${{preg:'In der Schwangerschaft und Stillzeit braucht dein Körper regelmäßig genug von allem.',jung:'Du wächst noch und brauchst regelmäßig genug von allem. Fasten ist erst etwas für Erwachsene.',bmi:'Dein Gewicht liegt unter dem Normalbereich. Iss dich lieber satt, gern auch öfter am Tag.'}[s]}</p>`)}<div class="fuss"><button class="btn gr" data-a="zu">Verstanden</button></div>`];
 if(S.fast)return uebersicht();
 if(st.a==='ess')return['Intervallfasten',`${AVO.sagt('ruhe',`<p><b>Danke, dass du ehrlich bist.</b></p><p>Dann ist Fasten nichts für dich, auch wenn es lange her ist. Feste Pausen können alte Muster wieder wecken.</p>`,{g:'froh'})}<p style="margin-top:20px">Iss lieber regelmäßig, zum Beispiel drei Mahlzeiten und was dazwischen guttut. Kalorien kannst du in den Einstellungen ausblenden.</p><p><b>Macht dir Essen gerade Sorgen?</b> Rede mit jemandem darüber.</p>${HILFT}<div class="fuss"><button class="btn gr" data-a="zu">Fertig</button></div>`];
 if(st.a==='arzt')return['Intervallfasten',`${AVO.sagt('halt','<p><b>Frag bitte zuerst in deiner Arztpraxis.</b></p><p>Bei manchen Krankheiten und Medikamenten ist eine lange Pause gefährlich. Mit Diabetes kann der Zucker zu tief fallen, dann muss oft die Dosis angepasst werden.</p>')}<p style="margin-top:20px">Sag dort einfach: „Ich möchte jeden Tag 12 bis 16 Stunden nichts essen. Geht das bei mir?“</p><div class="fuss"><button class="btn gr" data-a="fasjo">Das ist schon besprochen</button><button class="btn zwei" style="margin-top:10px" data-a="zu">Ich frage zuerst nach</button></div>`];
 return['Intervallfasten',`${AVO.sagt('wink','<p>Du isst nur in einem festen Zeitfenster, den Rest vom Tag machst du Pause. Die Nacht zählt mit.</p><p><b>Ich erinnere dich, halte mit dir durch und freu mich mit dir.</b></p>')}
 <p style="margin:20px 0 0">Zum Abnehmen klappt das etwa so gut, wie jeden Tag ein bisschen weniger zu essen. Nimm es, wenn es in deinen Alltag passt. Aufhören kannst du jederzeit.</p>${p.age>=65?'<div class="info"><p><b>Ab 65 reichen 12 Stunden über Nacht.</b> Bei längeren Pausen gehen leicht Muskeln verloren, und die brauchst du.</p></div>':''}
 <h2>Trifft etwas davon auf dich zu?</h2>${[['','Nein, nichts davon',''],['arzt','Ich habe eine Krankheit oder nehme Medikamente','Zum Beispiel Diabetes, Herz, Krebs, Migräne oder niedriger Blutdruck'],['ess','Ich habe oder hatte eine Essstörung','Auch wenn es schon lange her ist']].map(o=>`<button class="opt" data-a="fasfr" data-v="${o[0]}"><span><b>${o[1]}</b>${o[2]?`<small>${o[2]}</small>`:''}</span></button>`).join('')}<p class="dim" style="margin-bottom:30px">Deine Antwort wird nicht gespeichert.</p>`]}
function vSystem(st){const x=ohneT(),alt=S.p.age>=65;return['Wie willst du fasten?',`<p>Die erste Zahl ist die Pause, die zweite die Zeit zum Essen. Die genauen Uhrzeiten wählst du gleich danach.</p>${Object.entries(SY).map(([k,s])=>k==='tage'&&x?`<div class="opt"><span><b>${s.n}</b><small>${x}</small></span></div>`:`<button class="opt" data-a="fassy" data-v="${k}" aria-pressed="${st.f?.s===k}"><span><b>${s.n||k}${k===(alt?'12:12':'14:10')?' <small style="display:inline;font-weight:400">Mein Tipp zum Anfangen</small>':''}</b><small>${s.t}</small></span></button>`).join('')}<div style="height:24px"></div>`]}
const zt2=(i,z)=>`<input class="in" type="time" id="fa-v${i}" value="${z[0]}" aria-label="${i===''?'Essen von':TAG[i]+' von'}"><span class="fix">bis</span><input class="in" type="time" id="fa-b${i}" value="${z[1]}" aria-label="${i===''?'Essen bis':TAG[i]+' bis'}">`;
const lgT=F=>{const p=1440-lg(F.v,F.b),e=pruef(F.v,F.b);return e||`${gross1(std(1440-p))} zum Essen, ${std(p)} Pause. Die Nacht zählt mit.`};
const sanftT=F=>{const d=addD(today(),1),r=regel({...F,sa:F.sa||today(),t:[0,1,2,3,4,5,6],w:null},d);return`Wir fangen mit ${std(1440-lg(...r))} Pause an, du isst zuerst von ${zt(r[0])} bis ${uhr(r[1])}. Jede Woche kommt eine Stunde dazu.`};
const pruef=(v,b)=>{const l=lg(v,b);return l<FMIN?'Mindestens 4 Stunden zum Essen brauchst du.':l>FMAX?'Mehr als 14 Stunden zum Essen ist keine Pause mehr. Mach das Fenster kleiner.':''};
function warn(F){
 const p=S.p,o=[];if(F.s==='tage'){if(PLAN.zielG(p)==='zu')o.push('Du willst zunehmen. Fastentage machen dir das schwerer.');else if(PLAN.BMI(p).b<25)o.push('Dein Gewicht ist im Normalbereich. Ein Zeitfenster wie 14:10 passt dann meist besser.');return o}
 const q=pause(F);if(p.age>=65&&q>750)o.push('Ab 65 empfehle ich 12 Stunden über Nacht. Willst du länger fasten, sprich vorher mit deiner Arztpraxis und iss zu jeder Mahlzeit Eiweiß.');else if(q>=1140)o.push('Das ist sehr streng. In so kurzer Zeit bekommst du schwer genug Eiweiß und Vitamine. Den meisten tut 14:10 oder 16:8 besser.');
 if(PLAN.zielG(p)==='zu'&&q>750)o.push('Du willst zunehmen. Plan im Fenster drei Mahlzeiten mit viel Eiweiß ein.');return o}
function vForm(st){
 const F=st.f,T=F.s==='tage',s=SY[F.s],q=T?0:pause(F);return[T?'Deine Fastentage':'Deine Zeiten',`<div class="hz wr" style="margin:0 0 4px"><p style="margin:0;flex:1"><b data-fn>${T?nam(F):F.s==='eig'?'Eigene Zeiten':F.s}</b></p><button class="chip" data-a="fasw">Anderes System</button></div>
 ${T?`<h2>An welchen Tagen isst du wenig?</h2>`:`<h2>Wann willst du essen?</h2><div class="row fzt">${zt2('',[F.v,F.b])}</div><p id="fa-l" role="status">${lgT(F)}</p>${s.p?'<p class="dim">Stell eine Uhrzeit ein, die andere rechne ich dir dazu.</p>':''}<h2>An welchen Tagen?</h2>`}
 <div class="chips tage" style="margin-bottom:${T?10:4}px">${TG.map((t,i)=>`<button class="chip" data-a="fastg" data-v="${i}" aria-pressed="${F.t.includes(i)}" aria-label="${TAG[i]}">${t}</button>`).join('')}</div>
 ${T?`<p class="dim">Höchstens drei Tage und nie zwei hintereinander.</p><h2>Wie viel isst du dann?</h2><label class="fe"><span>kcal an einem Fastentag</span><input class="in" id="fa-k" inputmode="numeric" maxlength="5" autocomplete="off" value="${F.k}"></label><p class="dim">Üblich ist etwa ein Viertel von dem, was du sonst brauchst. Bei dir sind das rund ${num(kVor(),0)} kcal. An den anderen Tagen isst du ganz normal.</p>`
 :`<button class="hak ${F.w?'an':''}" data-a="fasww" aria-pressed="${!!F.w}">${HK}<span><b style="font-weight:600">An manchen Tagen andere Zeiten</b><br><small>Zum Beispiel am Wochenende</small></span></button>${F.w?F.t.map(i=>`<div class="row fzt"><b class="fix">${TG[i]}</b>${zt2(i,F.w[i]||[F.v,F.b])}</div>`).join(''):''}
 <div id="fa-sw" ${q>720?'':'hidden'}><button class="hak ${F.sa?'an':''}" data-a="fassa" aria-pressed="${!!F.sa}">${HK}<span><b style="font-weight:600">Sanft eingewöhnen</b><br><small id="fa-s">${sanftT(F)}</small></span></button></div>`}
 <div id="fa-w">${warn(F).map(t=>`<div class="info"><p>${t}</p></div>`).join('')}</div>
 <h2>Warum machst du das?</h2><label class="fe" style="margin-bottom:6px"><span>Dein Grund (wenn du magst)</span><input class="in" id="fa-g" maxlength="80" autocomplete="off" placeholder="Ich will mich leichter fühlen" value="${esc(F.g||'')}"></label><p class="dim">Wird es einmal schwer, erinnere ich dich daran.</p>
 <p class="fehler" id="fa-f" role="alert"></p><div class="fuss"><button class="btn gr" data-a="fassp">${st.neu?'Los geht es':'Speichern'}</button></div>`]}
// Getipptes merken, bevor neu gezeichnet wird
function lies(st){const F=st.f,v=q=>$(q)?.value;if(!$('#fa-g'))return;F.g=v('#fa-g').trim();if(F.s==='tage')F.k=parseInt(String(v('#fa-k')).replace(/\D/g,''),10)||0;else{F.v=v('#fa-v')||F.v;F.b=v('#fa-b')||F.b;if(F.w)for(const i of F.t){const a=v('#fa-v'+i),b=v('#fa-b'+i);if(a&&b)F.w[i]=[a,b]}}}
// Bei festen Systemen läuft die zweite Uhrzeit mit
document.addEventListener('input',e=>{
 const m=/^fa-([vb])([0-6]?)$/.exec(e.target.id),st=hier();if(!m||!st?.f||!e.target.value)return;const F=st.f,p=SY[F.s].p,v0=[F.v,F.b].join();
 if(p)$(`#fa-${m[1]==='v'?'b':'v'}${m[2]}`).value=hm(mi(e.target.value)+(m[1]==='v'?1440-p:p));
 // Tage, die noch dieselben Zeiten hatten, ziehen mit
 if(!m[2]&&F.w)for(const i of F.t)if([$('#fa-v'+i).value,$('#fa-b'+i).value].join()===v0){$('#fa-v'+i).value=$('#fa-v').value;$('#fa-b'+i).value=$('#fa-b').value}
 lies(st);$('#fa-l').textContent=lgT(F);$('#fa-s').textContent=sanftT(F);$('#fa-sw').hidden=pause(F)<=720;$('#fa-w').innerHTML=warn(F).map(t=>`<div class="info"><p>${t}</p></div>`).join('');$('#fa-f').textContent=''});
function fehl(F){
 if(!F.t.length)return'Wähle mindestens einen Tag.';if(F.s==='tage')return F.k<500?'Unter 500 kcal am Tag geht es nicht. Dein Körper braucht etwas zu essen.':F.k>1200?'Mehr als 1.200 kcal ist kein Fastentag mehr. Bitte prüfe die Zahl.':'';
 for(const z of alleZ(F)){const e=pruef(...z);if(e)return e}
 // Zwischen zwei Tagen mit verschiedenen Zeiten darf die Pause nicht zu lang werden
 if(F.w)for(const i of F.t){const g=(i+6)%7;if(!F.t.includes(g))continue;const a=F.w[g]||[F.v,F.b],b=F.w[i]||[F.v,F.b],p=1440+mi(b[0])-mi(a[0])-lg(...a);if(p>PMAX)return`Von ${TAG[g]} auf ${TAG[i]} wären das ${std(p)} Pause. Mehr als 20 Stunden am Stück machen wir nicht.`;if(p<120)return`Von ${TAG[g]} auf ${TAG[i]} bleibt keine Pause übrig. Bitte prüfe die Uhrzeiten.`}
 return''}

// ---------- Übersicht, wenn alles eingestellt ist
const tageT=t=>t.length===7?'jeden Tag':t.join()==='0,1,2,3,4'?'Montag bis Freitag':liste(t.map(i=>TAG[i]));
const WMIN=[15,30,60];
function erinn(F){
 const T=F.s==='tage',E=(k,n,s)=>`<button class="hak ${F.m[k]?'an':''}" data-a="fasm" data-v="${k}" aria-pressed="${!!F.m[k]}">${HK}<span><b style="font-weight:600">${n}</b><br><small>${s}</small></span></button>`,v=mutZ(F);
 return`<h2>Woran soll ich dich erinnern?</h2>${T?E('zu','Am Abend davor','Um 19 Uhr: Morgen ist Fastentag')+E('auf','Am Fastentag in der Früh','Um 8 Uhr: Heute ist Fastentag')
 :E('bald','Bevor das Essensfenster zugeht',`${F.mb} Minuten vorher`)+(F.m.bald?`<div class="chips" style="margin:2px 0 8px 44px">${WMIN.map(n=>`<button class="chip" data-a="fasmb" data-v="${n}" aria-pressed="${F.mb===n}">${n} Min.</button>`).join('')}</div>`:'')+E('zu','Wenn die Pause beginnt',F.w?'Immer zu deiner Uhrzeit':`Um ${uhr(regelH(F)[1])}`)}${E('mut','Mut machen zwischendurch','Du schaffst das! Damit du dranbleibst')}${F.m.mut?`<label class="fe fmz"><span>Um</span><input class="in" type="time" id="fa-m" value="${v}"></label><p class="fehler" id="fa-mf" role="status">${mutF(F)}</p>`:''}${T?'':E('auf','Wenn du wieder essen darfst',F.w?'Immer zu deiner Uhrzeit':`Um ${uhr(regelH(F)[0])}`)}
 <p style="margin:18px 0 10px">Ist Avoki zu, kann ich dich nicht rufen. Der Kalender von deinem Handy kann das aber.</p><button class="btn gr" data-a="faskal">In meinen Kalender eintragen</button>${kalT('stell dir einen Wecker.')}${F.kal&&F.kal!==stand(F)?'<div class="info"><p>In deinem Kalender stehen noch die alten Zeiten. Lösch die Termine dort und trag die neuen ein.</p></div>':''}`}
// Zeiten von heute oder vom nächsten Tag, an dem gefastet wird
const regelH=F=>{for(let i=0;i<8;i++){const z=regel(F,addD(today(),i));if(z)return z}return[F.v,F.b]};
const mutF=(F,z=mutZ(F))=>{if(F.s==='tage')return'';const[a,b]=regelH(F);return(mi(z)-mi(a)+1440)%1440<lg(a,b)?`Um ${uhr(z)} darfst du essen. Nimm eine Uhrzeit in der Pause.`:''};
const mutZ=(F,z)=>{if(F.mz)return F.mz;if(F.s==='tage')return'16:00';z=z||regelH(F);return mi(z[0])>=600?hm(mi(z[0])-120):hm(mi(z[1])+90)};
const WISSEN=()=>[['Was darf ich in der Pause trinken?','Wasser, ungesüßten Tee und schwarzen Kaffee. Milch, Zucker und Saft lass weg. Trink genug, denn Kopfweh am Anfang kommt oft davon, dass man zu wenig trinkt.'],
['Nehme ich damit ab?','Im Schnitt etwa so viel, wie wenn du jeden Tag ein bisschen weniger isst. Es klappt nur, wenn du im Fenster nicht mehr isst als sonst. Viel Eiweiß, Gemüse und Vollkorn halten lange satt.'],
['Und mein Training?','Hartes Training passt am besten in dein Essensfenster. Locker gehen und dehnen geht auch in der Pause. Iss nach dem Training bald etwas mit Eiweiß.'],
['Wann soll ich aufhören?','Bei Schwindel, Zittern oder Übelkeit, oder wenn es dir einfach nicht guttut. Dann iss etwas, das ist kein Scheitern. Dreht sich den ganzen Tag alles ums Essen oder bekommst du Essanfälle, lass das Fasten sein und hol dir Rat.'],
['Und meine Medikamente?','Nimm sie weiter so, wie es verordnet ist, auch in der Pause. Musst du sie zum Essen nehmen, leg dein Fenster passend oder frag in der Apotheke.'],
['Für wen ist das nichts?','Für alle unter 18, in der Schwangerschaft und Stillzeit, bei Untergewicht und mit einer Essstörung, auch einer früheren. Mit einer Krankheit oder Medikamenten frag zuerst in deiner Arztpraxis.']];
function uebersicht(){
 const F=S.fast,T=F.s==='tage',q=T?0:rest(F,today(),pause(F)),W=!T&&F.w&&Object.keys(F.w).length;
 return['Intervallfasten',`<div class="pane"><h3>${nam(F)}${F.aus?', ausgeschaltet':''}</h3><p style="margin:6px 0 0">${T?`Fastentage: ${liste(F.t.map(i=>TAG[i]))}. Dann isst du etwa ${num(F.k,0)} kcal.`:`Essen von ${zt(F.v)} bis ${uhr(F.b)}, ${tageT(F.t)}.${W?` ${Object.entries(F.w).map(([i,z])=>`${TAG[i]} von ${zt(z[0])} bis ${uhr(z[1])}`).join(', ')}.`:''}`}</p>${q&&!F.aus?`<p style="margin:8px 0 0"><b>Sanft eingewöhnen:</b> Diese Woche isst du von ${zt(regelH(F)[0])} bis ${uhr(regelH(F)[1])}. Das sind ${std(pause(F)-q)} Pause.</p>${diff(today(),F.sa)>=7?'<button class="lk" data-a="faslang">Zu schnell? Eine Woche zurück</button>':''}`:''}${F.g?`<p style="margin:8px 0 0">Dein Grund: „${esc(F.g)}“</p>`:''}<button class="btn zwei" style="margin-top:14px;background:var(--bg)" data-a="${F.aus?'fasein':'fasand'}">${F.aus?'Wieder einschalten':'Ändern'}</button></div>
 ${F.aus?'':erinn(F)}${S.fastl.length?`<h2>Die letzten 7 Tage</h2>${woche()}<button class="lk" style="margin-top:8px" data-a="fasver">Alle Einträge ansehen und ändern</button>`:''}
 <h2>Gut zu wissen</h2><div class="mehr" style="margin-top:0">${WISSEN().map(w=>`<details><summary><b>${w[0]}</b>${ic('vor')}</summary><p>${w[1]}</p></details>`).join('')}</div>
 <p class="dim" style="margin:18px 0 ${F.aus?34:8}px">Angelehnt an eine Auswertung von 99 Studien (BMJ 2025), die Deutsche Gesellschaft für Ernährung und das Bundeszentrum für Ernährung. Das ersetzt keine ärztliche Beratung.</p>${F.aus?'':'<button class="lk" style="margin-bottom:30px" data-a="fasaus">Fasten ausschalten</button>'}`]}

// ---------- Rückblick
function woche(){const t=today(),F=S.fast;return`<div class="fwo">${[6,5,4,3,2,1,0].map(i=>{const d=addD(t,-i),E=eint(d),j=da()&&d>=F.c.slice(0,10)&&(F.s==='tage'?tagD(d):!!zeit(d)?.a&&iso(zeit(d).e)>F.c),g=E?.a&&E.e?Math.floor(min(new Date(E.a),new Date(E.e))/60):0;
 return`<div class="${E?.ok?'ok':E?'halb':j?'soll':''}${i?'':' jetzt'}" role="img" aria-label="${i?TAG[wt(d)]:'Heute'}: ${E?.ok?'geschafft':E?g?std(g*60)+' geschafft':'nicht ganz geschafft':j?i?'nichts eingetragen':'noch offen':'keine Pause geplant'}"><small>${TG[wt(d)]}</small><span>${E?.ok?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>':g||''}</span></div>`}).join('')}</div>`}
function erf(){if(!S.fastl.length)return'';const n=zahl(),m=addD(today(),-6),w=S.fastl.filter(x=>x.ok&&x.d>=m).length,Z=S.fastl.filter(x=>x.a&&x.e).slice(-30),s=Z.length>2?Z.reduce((a,x)=>a+min(new Date(x.a),new Date(x.e)),0)/Z.length/60:0;
 return`<div class="hz wr"><h2>Intervallfasten</h2>${da()?`<button class="chip" data-a="fast">${nam(S.fast)}</button>`:''}</div>${woche()}<div class="werte drei" style="margin-top:16px"><div><b>${w}-mal</b>in 7 Tagen</div><div><b>${n}-mal</b>insgesamt</div>${s?`<div><b>${num(s,1)} Std.</b>Pause im Schnitt</div>`:''}</div><button class="lk" style="margin-top:4px" data-a="fasver">Alle Einträge ansehen und ändern</button>`}
const vVerlauf=()=>{const L=[...S.fastl].reverse();return['Dein Fasten',`${L.length?`<p class="dim">Tipp auf einen Eintrag, um ihn zu ändern oder zu löschen.</p>${L.map(x=>{const g=x.a&&x.e&&min(new Date(x.a),new Date(x.e));return`<button class="wgz fwz" data-a="fasein1" data-v="${x.d}"><span>${dat(x.d,{weekday:'long',day:'numeric',month:'short'})}<small>${x.t?'Fastentag':g?`Pause von ${zt(x.a)} bis ${uhr(x.e)}`:'Ohne Uhrzeit'}</small></span><b class="${x.ok?'gut':''}">${x.t?x.ok?'Geschafft':'Nicht\u00a0ganz':g?dau(g):'Nicht\u00a0ganz'}</b>${ic('vor')}</button>`}).join('')}`:'<p>Hier steht bald, was du geschafft hast.</p>'}<div class="fuss"><button class="btn zwei" data-a="fasein1">Einen anderen Tag eintragen</button></div>`]};
function vEin(d){
 const x=d&&eint(d),T=x?x.t:S.fast?.s==='tage',p=!T&&S.fast&&!x?zeit(addD(today(),-1),1):null,a=x?.a?x.a.slice(11):p?.a?iso(p.a).slice(11):'20:00',e=x?.e?x.e.slice(11):p?iso(p.e).slice(11):'12:00';
 dlg(x?dat(d,{weekday:'long',day:'numeric',month:'long'}):'Eintragen',`${x?'':`<label class="fe"><span>${T?'Fastentag':'Tag, an dem die Pause zu Ende war'}</span><input class="in" type="date" id="fe-d" max="${today()}" value="${addD(today(),-1)}"></label>`}${T?'':`<div class="row fgl"><label class="fe"><span>Zuletzt gegessen</span><input class="in" type="time" id="fe-a" value="${a}"></label><label class="fe"><span>Wieder gegessen</span><input class="in" type="time" id="fe-e" value="${e}"></label></div>`}<p class="fehler" id="fe-f" role="alert"></p>${T?`<button class="btn gr" data-a="fesp" data-v="${d||''}|1">Geschafft</button><button class="btn zwei" data-a="fesp" data-v="${d||''}|0">Nicht ganz</button>`:`<button class="btn gr" data-a="fesp" data-v="${d||''}">Speichern</button>`}${x?`<button class="btn zwei" data-a="feweg" data-v="${d}">Eintrag löschen</button>`:''}<button class="btn zwei" data-a="dzu">Abbrechen</button>`);$('#dlg').dataset.still=1}

// ---------- Kalender: jeden Anlass mit derselben Uhrzeit zu einem Termin pro Woche zusammenfassen. Beim sanften Start ändern sich die Zeiten von Woche zu Woche
const stand=F=>JSON.stringify([F.s,F.v,F.b,F.t,F.w,F.sa,F.m,F.mb,mutZ(F)]);
function ics(){
 const F=S.fast,t=today(),D=['MO','TU','WE','TH','FR','SA','SU'],st=new Date().toISOString().replace(/[-:]|\.\d+/g,''),sq=Math.floor(Date.now()/6e4)-29e6,X=[],M=new Map(),k8=d=>d.replace(/-/g,'');
 const add=(ph,art,wann,text,bis)=>{const d=PLAN.key(wann),z=iso(wann).slice(11),k=[ph,art,z].join('-')+text,x=M.get(k);if(x){x.w.add(wt(d));if(d<x.d)x.d=d;if(d>x.l)x.l=d}else M.set(k,{d,l:d,z,u:ph+'-'+art,text,bis,w:new Set([wt(d)])})};
 const tag=(d,ph,bis)=>{
  if(F.s==='tage'){if(!F.t.includes(wt(d)))return;if(F.m.zu)add(ph,'zu',um(addD(d,-1),'19:00'),'Avoki: Morgen ist Fastentag');if(F.m.auf)add(ph,'auf',um(d,'08:00'),'Avoki: Heute ist Fastentag. Ich bin bei dir!');if(F.m.mut)add(ph,'mut',um(d,mutZ(F)),'Avoki: Halte durch, du schaffst das!');return}
  const p=zeit(d,1);if(!p?.a)return;const m=new Date(p.a);m.setHours(...mutZ(F,regel(F,d)).split(':').map(Number),0,0);while(m<=p.a)m.setDate(m.getDate()+1);
  if(F.m.bald)add(ph,'bald',new Date(p.a-F.mb*MIN),`Avoki: Noch ${F.mb} Minuten, dann machen wir Pause`,bis);if(F.m.zu)add(ph,'zu',p.a,'Avoki: Ab jetzt machen wir Pause. Ich bin bei dir!',bis);
  if(F.m.mut&&m<p.e)add(ph,'mut',m,'Avoki: '+mutS(min(m,p.e)),bis);if(F.m.auf)add(ph,'auf',p.e,'Avoki: Geschafft! Du darfst wieder essen.',bis)};
 // Wochen mit eigenen Zeiten, danach gilt es ohne Ende
 let a=t,n=0;const q=F.s==='tage'?0:rest(F,t,pause(F));
 for(let r=q;r>0;r-=60){const e=addD(F.sa,7*(Math.floor(diff(a,F.sa)/7)+1));for(let d=a;d<e;d=addD(d,1))tag(d,n,1);a=e;n++}
 // Die erste Pause danach beginnt noch am Ende vom alten Fenster
 if(n)tag(a,n++,1);for(let i=0;i<7;i++)tag(addD(a,i+(n?1:0)),n);
 const Nr={};for(const x of M.values()){const i=Nr[x.u]=(Nr[x.u]||0)+1;X.push(`BEGIN:VEVENT\r\nUID:avoki-fasten-${x.u}-${i}@avoki\r\nDTSTAMP:${st}\r\nSEQUENCE:${sq}\r\nDTSTART:${k8(x.d)}T${x.z.replace(':','')}00\r\nDURATION:PT5M\r\nRRULE:FREQ=WEEKLY;BYDAY=${[...x.w].sort().map(i=>D[i]).join(',')}${x.bis?`;UNTIL=${k8(x.l)}T235959`:''}\r\nSUMMARY:${x.text.replace(/([\\;,])/g,'\\$1').replace(/\u00a0/g,' ')}\r\nTRANSP:TRANSPARENT\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${x.text.replace(/([\\;,])/g,'\\$1').replace(/\u00a0/g,' ')}\r\nTRIGGER:PT0S\r\nEND:VALARM\r\nEND:VEVENT`)}
 return`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Avoki//DE\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n${X.join('\r\n')}\r\nEND:VCALENDAR\r\n`}

// ---------- Solange Avoki offen ist, läuft die Zeit mit und sie meldet sich
let zuletzt='',bald='',mutD='';
const kenn=L=>L?L.k+(L.d||''):'';
function tick(){
 if(!S.p||!an()){zuletzt='';return}const L=lage(),k=kenn(L),F=S.fast,wechsel=zuletzt&&k!==zuletzt,e=$('.fas'),b10=hier()?.beg,still=$('#player')||$('#dlg')||b10;zuletzt=k;
 if(e&&e.dataset.k!==sig(L)&&ruhig())neu();if(wechsel){if(hier()?.hu||b10&&hier().fertig)paint();if(!still&&L.k==='offen')toast('Geschafft! Du darfst wieder essen.');if(!still&&L.k==='fasten')toast('Ab jetzt machen wir Pause. Ich bin bei dir!');return}
 if(F.m.mut&&mutD!==today()&&['fasten','tag'].includes(L.k)&&iso().slice(11)===mutZ(F)){mutD=today();if(!still)toast(mutS(L.b?min(new Date(),L.b):999))}
 if(L.k==='offen'&&F.m.bald&&bald!==L.d&&folgt(L)){const r=min(new Date(),L.b);if(r===F.mb){bald=L.d;if(!still)toast(`Noch ${F.mb} Minuten, dann machen wir Pause`)}}
 if(!L.a)return;document.querySelectorAll('[data-fr]').forEach(e=>{e.textContent=nochT(L)+(e.matches('.fat')?', dann machen wir wieder Pause.':'')});const b=$('.fab');if(b)b.style.setProperty('--q',teil(L).toFixed(4))}
setInterval(tick,1e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});

// ---------- Gespeicherten Stand prüfen, etwa aus einer kaputten Sicherung. Unbrauchbares fällt weg
const ZR=/^([01]\d|2[0-3]):[0-5]\d$/,DR=/^\d{4}-\d\d-\d\d$/,IR=/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/;
function heil(){
 const F=S.fast,A=x=>Array.isArray(x)?x:[],zp=z=>A(z).length===2&&z.every(x=>ZR.test(x)),gut=z=>zp(z)&&!pruef(...z);
 S.fastl=A(S.fastl).filter(x=>x&&DR.test(x.d)).map(x=>({d:x.d,...(x.t?{t:1}:IR.test(x.a)&&IR.test(x.e)&&x.a<x.e?{a:x.a,e:x.e,z:+x.z||720}:{}),ok:x.ok?1:0}));
 if(!F||!Object.keys(SY).includes(F.s)){S.fast=null;return}const T=F.s==='tage';
 F.t=[...new Set(A(F.t).filter(i=>[0,1,2,3,4,5,6].includes(i)))].sort();if(!F.t.length)F.t=T?[0,3]:[0,1,2,3,4,5,6];
 if(T)F.k=PLAN.clamp(Math.round(+F.k)||500,500,1200);if(!gut([F.v,F.b])){if(T){delete F.v;delete F.b}else[F.v,F.b]=SY[F.s].z}
 if(F.w){F.w=Object.fromEntries(F.t.filter(i=>gut(F.w[i])).map(i=>[i,F.w[i]]));if(!Object.keys(F.w).length)delete F.w}
 F.m=Object.fromEntries(['bald','zu','mut','auf'].filter(k=>F.m?.[k]).map(k=>[k,1]));if(!WMIN.includes(F.mb))F.mb=30;if(!ZR.test(F.mz))delete F.mz;if(!IR.test(F.c))F.c=iso();if(!DR.test(F.sa))delete F.sa;
 for(const[k,g]of[['h',z=>z===0||z===1||zp(z)],['x',z=>IR.test(z)]])if(F[k])for(const d in F[k])if(!DR.test(d)||!g(F[k][d]))delete F[k][d];
 if(F.g)F.g=String(F.g).slice(0,80);if(typeof F.kal!=='string')delete F.kal}

// ---------- Aktionen
const TXT=['Juhu, geschafft! Das hast du großartig gemacht!','Geschafft! Ich bin stolz auf dich!'];
// Geschafft: eintragen, feiern, vielleicht ein Abzeichen
function jubel(d,o,t){
 const vor=new Set(ABZ().filter(a=>a[2]).map(a=>a[0]));trag(d,{...o,ok:1});const n=ABZ().find(a=>a[2]&&!vor.has(a[0])),i=zahl()%2;undlg();if(ovs.length)heim();else neu();ton(i?'f0':'f1');
 dlg(n?`Neues Abzeichen: ${n[0]}`:'Stark gemacht!',`${AVO.sagt('jubel',`<p><b>${TXT[i]}</b></p><p>${t}</p>`,{c:'fju'})}<button class="btn gr" data-a="dzu">Weiter</button>${o.t?'':'<button class="btn zwei" data-a="fasidee">Was soll ich jetzt essen?</button>'}`);$('#dlg').dataset.still=1}
const zeig=()=>{if(S.set.aus)S.set.aus=S.set.aus.filter(k=>k!=='fas')};
// Mitten in der Pause eingerichtet: Fangen wir gleich an oder mit der nächsten?
function gleich(){const L=lage();if(!['fasten','tag'].includes(L?.k))return;const T=L.k==='tag';
 dlg('Fangen wir gleich an?',`<p style="margin:0">${T?'Heute wäre schon ein Fastentag.':`Nach deinen Zeiten ist jetzt Pause, seit ${uhr(L.a)} und bis ${tagT(L.d)} um ${uhr(L.b)}.`}</p><button class="btn gr" data-a="dzu">${T?'Ja, ich mache heute mit':'Ja, ich mache gleich mit'}</button><button class="btn zwei" data-a="faslos">${T?'Nein, erst am nächsten Fastentag':'Nein, erst ab der nächsten Pause'}</button>`);$('#dlg').dataset.still=1}
const LANG=o=>`${std(min(new Date(o.a),new Date(o.e)))} Pause liegen hinter dir. Iss langsam und genieß es.`;
const A={
 fast:()=>sheet(blatt({},vFast)),fasfr(v){if(!v&&S.p.health)v='arzt';if(!v)return A.fasjo();hier().a=v;paint();$('.sh').scrollTop=0},fasjo(){sheet(blatt({neu:1},vSystem))},
 fassy(k){const st=hier(),alt=st.f,s=SY[k];st.f={s:k,mb:30,...alt};const F=st.f;if(F.s!==k||!alt){if(!alt||(k==='tage')!==(F.s==='tage'))F.m=k==='tage'?{zu:1,auf:1,mut:1}:{bald:1,mut:1,auf:1};F.s=k;delete F.w;delete F.mz;if(k==='tage'){F.t=[0,3];F.k=F.k||kVor();delete F.sa}else{if(!(alt?.t?.length>3))F.t=[0,1,2,3,4,5,6];
   // Beim Wechsel bleibt das Ende vom Fenster, wo es war
   [F.v,F.b]=!alt?.b?s.z:s.p?[hm(mi(alt.b)-1440+s.p),alt.b]:[alt.v,alt.b];if(!s.p||s.p<=720)delete F.sa}}ovs[ovs.length-1]=blatt(st,vForm);paint()},
 fasw(){const st=hier();lies(st);ovs[ovs.length-1]=blatt(st,vSystem);paint()},
 fasand(){sheet(blatt({f:structuredClone(S.fast)},vForm))},
 fastg(v){const st=hier(),F=st.f,i=+v,d=F.t.includes(i);lies(st);if(F.s==='tage'&&!d){if(F.t.some(x=>[1,6].includes(Math.abs(x-i))))return toast('Zwei Fastentage hintereinander sind zu viel');if(F.t.length>2)return toast('Mehr als drei Fastentage sind zu viel')}F.t=(d?F.t.filter(x=>x!==i):[...F.t,i]).sort();paint()},
 fasww(){const st=hier();lies(st);if(st.f.w)delete st.f.w;else st.f.w={};paint()},fassa(){const st=hier();lies(st);if(st.f.sa)delete st.f.sa;else st.f.sa=today();paint()},
 fassp(ja){
  const st=hier(),F=st.f;lies(st);const e=fehl(F);if(e){$('#fa-f').textContent=e;return $('#fa-f').scrollIntoView({block:'center'})}
  if(F.s!=='tage'&&S.p.age>=65&&pause(F)>750&&!F.az&&ja!=='1')return dlg('Hast du das ärztlich besprochen?',`<p style="margin:0">Ab 65 gehen bei langen Pausen leicht Muskeln verloren. 12 Stunden über Nacht reichen völlig.</p><button class="btn gr" data-a="fas12">Dann lieber 12 Stunden</button><button class="btn zwei" data-a="fassp" data-v="1">Ja, das ist besprochen</button><button class="btn zwei" data-a="dzu">Zurück</button>`),$('#dlg').dataset.still=1;
  undlg();if(ja==='1')F.az=1;if(F.w){for(const i in F.w)if(!F.t.includes(+i)||F.w[i].join()===[F.v,F.b].join())delete F.w[i];if(!Object.keys(F.w).length)delete F.w}if(!F.g)delete F.g;
  if(F.s!=='tage'&&pause(F)<=720)delete F.sa;const erst=!S.fast||S.fast.aus,anders=S.fast&&S.fast.s!==F.s;if(erst||anders){F.c=iso();delete F.h;delete F.x}delete F.aus;S.fast=F;zuletzt='';if(erst)zeig();save();hol();close();toast(erst?'Intervallfasten steht jetzt auf der Startseite':'Gespeichert');if(erst||anders)gleich()},
 faslos(){const L=lage();setz('h',L.d,0);undlg();neu();toast(S.fast.s==='tage'?'Gut, heute isst du noch normal':'Gut, die nächste Pause machen wir zusammen')},
 fas12(){const F=hier().f;F.s='12:12';delete F.w;delete F.sa;F.v=hm(mi(F.b)-720);undlg();paint();toast('Auf 12 Stunden geändert')},
 fasaus(){const F=S.fast,k=F.kal;undlg();F.aus=1;save();if(hier()?.weh)heim();else neu();toast(k?'Ausgeschaltet. Die Termine im Kalender löschst du dort.':'Fasten ist ausgeschaltet',nein()?null:()=>{delete F.aus;save();neu()})},
 fasein(){const F=S.fast;delete F.aus;delete F.h;delete F.x;if(F.sa)F.sa=today();F.c=iso();zuletzt='';zeig();save();paint();toast('Schön, wir fasten wieder zusammen');gleich()},
 faslang(){S.fast.sa=addD(S.fast.sa,7);save();paint();toast('Gut, wir lassen uns eine Woche mehr Zeit')},
 fasm(k){const m=S.fast.m;if(m[k])delete m[k];else m[k]=1;save();paint()},fasmb(v){S.fast.mb=+v;save();paint()},
 faskal(){const F=S.fast;if(!Object.keys(F.m).length)return toast('Wähle zuerst aus, woran ich dich erinnern soll');kalender('avoki-fasten.ics',ics());F.kal=stand(F);save();paint()},
 // Während der Pause
 fashu(){sheet(blatt({hu:1},vHunger));hol()},faswas(){HEUTE.trink();hier().w=1;paint()},fasweh:()=>sheet(blatt({weh:1},vWeh)),fasbeg:begl,fasheim:heim,fasweit(){heim();toast(SAGT.s);ton('s')},
 faston(_,b){const st=hier();S.set.voice=!S.set.voice;save();b.innerHTML=tonI();b.setAttribute('aria-label',tonN());if(!S.set.voice){STIMME.still();return toast('Stimme aus')}ton(st.S[st.i]);bereit(st);toast(ios()?'Stimme an. Hörst du nichts, schalte den Lautlos-Modus aus.':'Stimme an')},
 faswehok(){const L=lage(),n=new Date();if(L?.k==='fasten')trag(L.d,{...wie(L.a,n,L.p.z)});else if(L?.k==='tag')setz('h',L.d,0);heim();toast('Gut, dass du auf dich achtest. Iss jetzt etwas.')},
 fasiss(){
  const L=lage();if(L?.k!=='fasten')return heim();const n=new Date(),g=min(L.a,n),r=min(n,L.b);if(g>=L.p.z-15)return A.fasjetzt();
  if(g<240)dlg('Du willst noch etwas essen?',`<p style="margin:0">Kein Problem. Danach fängt deine Pause neu an.</p><button class="btn gr" data-a="fasneu">Ja, ich esse noch etwas</button><button class="btn zwei" data-a="fasohne">${gross1(tagT(L.d))} nicht fasten</button><button class="btn zwei" data-a="dzu">Nein, ich halte durch</button>`);
  else dlg('Willst du jetzt essen?',`<p style="margin:0">${std(Math.floor(g/60)*60)} hast du schon geschafft, es fehlen noch ${std(r)}. Beides ist in Ordnung.</p>${hier()?.hu||hier()?.beg?'<button class="btn gr" data-a="dzu">Ich halte noch durch</button>':'<button class="btn gr" data-a="fashilf">Hilf mir durchzuhalten</button>'}<button class="btn zwei" data-a="fasjetzt">Ja, ich esse jetzt</button>${ovs.length?'':'<button class="btn zwei" data-a="dzu">Abbrechen</button>'}`);$('#dlg').dataset.still=1},
 fashilf(){undlg();A.fashu()},
 fasjetzt(){const L=lage(),o=wie(L.a,new Date(),L.p.z);if(o.ok)return jubel(L.d,o,LANG(o));undlg();const alt=trag(L.d,o);if(ovs.length)heim();else neu();zuletzt=kenn(lage());toast(`${std(min(L.a,new Date()))} Pause sind auch gut. Guten Appetit!`,()=>{trag(L.d,alt);neu()})},
 fasneu(){const L=lage(),un=setz('x',L.d,iso());undlg();if(ovs.length)heim();else neu();toast('Guten Appetit! Danach läuft deine Pause neu.',un)},
 fasohne(){const L=lage(),un=setz('h',L.d,0);undlg();if(ovs.length)heim();else neu();toast(`${gross1(tagT(L.d))} fasten wir nicht`,un)},
 // Das Fenster ist offen
 faslet(d){const p=zeit(d);if(!p?.a)return neu();dlg('Hast du die letzte Pause geschafft?',`<p style="margin:0">Sie ging von ${zt(p.a)} bis ${uhr(p.e)}.</p><button class="btn gr" data-a="fasja" data-v="${d}">Ja, geschafft</button><button class="btn zwei" data-a="fasnein" data-v="${d}">Nicht ganz</button>`);$('#dlg').dataset.still=1},
 fasja(d){d=d||lage().d;const p=zeit(d),o=wie(p.a,p.e,p.z);jubel(d,o,LANG(o))},
 fasnein(d){d=d||lage().d;const p=zeit(d);dlg('Kein Problem',`<p style="margin:0">Jede Stunde Pause zählt. Wann hast du etwas gegessen?</p><label class="fe" style="margin:0"><span>Zum ersten Mal um</span><input class="in" type="time" id="fa-e" value="${hm(mi(iso(p.e).slice(11))-60)}"></label><p class="fehler" id="fa-ef" role="alert"></p><button class="btn gr" data-a="fasnz" data-v="${d}">Eintragen</button><button class="btn zwei" data-a="fasnx" data-v="${d}">Weiß ich nicht mehr</button>`);$('#dlg').dataset.still=1},
 fasnz(d){const z=$('#fa-e').value,p=zeit(d);if(!z)return $('#fa-ef').textContent='Bitte gib eine Uhrzeit ein.';let e=um(PLAN.key(p.e),z);if(e>p.e)e=um(addD(PLAN.key(p.e),-1),z);if(e<=p.a)return $('#fa-ef').textContent=`Deine Pause ging von ${zt(p.a)} bis ${uhr(p.e)}. Bitte gib eine Uhrzeit dazwischen ein.`;const o=wie(p.a,e,p.z);if(o.ok)return jubel(d,o,LANG(o));undlg();const alt=trag(d,o);neu();toast(min(p.a,e)<240?'Macht nichts. Morgen ist ein neuer Tag.':`${std(min(p.a,e))} Pause sind auch gut. Weiter so!`,()=>{trag(d,alt);neu()})},
 fasnx(d){undlg();const alt=trag(d,{ok:0});neu();toast('Macht nichts. Morgen ist ein neuer Tag.',()=>{trag(d,alt);neu()})},
 fasfer(){const L=lage(),un=setz('x',addD(L.d,1),iso());neu();zuletzt=kenn(lage());const M=lage();toast(M.k==='fasten'?`Gut, jetzt ist Pause. Essen ${tagT(M.d)} ab ${uhr(M.b)}`:'Gut, jetzt ist Pause',un)},
 fasidee(){undlg();if(!ovs.length)neu();HILFE.A.hilf('essen')},
 // Nur für einen Tag
 fasheu(){
  const L=lage(),f=L.k==='fasten',p=L.p;dlg(f?gross1(tagT(L.d))+' andere Zeiten':'Heute länger oder kürzer',`${f?`<label class="fe" style="margin:0"><span>Zuletzt gegessen um</span><input class="in" type="time" id="fh-x" value="${iso(L.a).slice(11)}"></label>`:''}<div class="row fgl">${f?`<label class="fe"><span>Essen von</span><input class="in" type="time" id="fh-v" value="${iso(L.b).slice(11)}"></label>`:''}<label class="fe"><span>Essen bis</span><input class="in" type="time" id="fh-b" value="${iso(p.f.b).slice(11)}"></label></div><p class="fehler" id="fh-f" role="alert"></p><button class="btn gr" data-a="fasheuok">Nur für ${f?tagT(L.d).replace(/^am /,''):'heute'} speichern</button>${f?`<button class="btn zwei" data-a="fasohne">${gross1(tagT(L.d))} nicht fasten</button>`:''}<button class="btn zwei" data-a="dzu">Abbrechen</button>`);$('#dlg').dataset.still=1},
 fasheuok(){
  const L=lage(),F=S.fast,f=t=>{$('#fh-f').textContent=t},b=$('#fh-b').value,v=$('#fh-v')?$('#fh-v').value:iso(L.p.f.a).slice(11),x=$('#fh-x')?.value,n=new Date();if(!b||!v||$('#fh-x')&&!x)return f('Bitte gib alle Uhrzeiten ein.');const e=pruef(v,b);if(e)return f(e);
  if(x){let a=um(L.d,x);while(a>n||a>=um(L.d,v))a=new Date(+a-864e5);const m=min(a,um(L.d,v));if(m>PMAX)return f(`Das wären ${std(m)} Pause. Mehr als 20 Stunden am Stück machen wir nicht.`);if(iso(a)!==iso(L.a))setz('x',L.d,iso(a))}
  setz('h',L.d,[v,b]);
  // Wer jetzt das Ende verschiebt, hat noch nicht fertig gegessen
  if(L.k==='offen'&&F.x)delete F.x[addD(L.d,1)];save();undlg();neu();zuletzt=kenn(lage());toast('Gespeichert, nur für diesen Tag')},
 // Fastentage
 fastok(v){const[d,ok]=v.split('|');if(+ok)return jubel(d,{t:1},`Einen ganzen Fastentag hast du geschafft. ${d===today()?'Morgen':'Heute'} isst du wieder normal.`);const alt=trag(d,{t:1,ok:0});neu();toast('Macht nichts. Jeder Tag ist ein neuer Anfang.',()=>{trag(d,alt);neu()})},
 fastnein(){const t=today(),m=addD(t,1),frei=!tagD(m)&&!tagD(addD(t,2));dlg('Heute passt es nicht?',`<p style="margin:0">Kein Problem. ${frei?'Wir können den Fastentag verschieben oder auslassen.':'Dann lassen wir ihn aus.'}</p>${frei?'<button class="btn gr" data-a="fastm" data-v="1">Auf morgen verschieben</button>':''}<button class="btn ${frei?'zwei':'gr'}" data-a="fastm" data-v="0">Heute auslassen</button><button class="btn zwei" data-a="dzu">Doch, ich mache weiter</button>`);$('#dlg').dataset.still=1},
 fastm(v){const t=today(),un=setz('h',t,0),u2=+v?setz('h',addD(t,1),1):null;undlg();neu();toast(+v?'Dann ist morgen Fastentag':'Heute isst du normal',()=>{un();u2?.()})},
 // Verlauf
 fasver:()=>sheet(vVerlauf),fasein1:v=>vEin(v),
 fesp(v){const[alt,ok]=v.split('|'),d=alt||$('#fe-d').value,f=t=>{$('#fe-f').textContent=t};if(!d||d>today()||d<'2020')return f('Bitte wähle einen Tag bis heute.');if(!alt&&eint(d))return f('Für diesen Tag gibt es schon einen Eintrag. Tipp ihn in der Liste an.');
  if(ok!=null)trag(d,{t:1,ok:+ok});else{const a=$('#fe-a').value,e=$('#fe-e').value;if(!a||!e)return f('Bitte gib beide Uhrzeiten ein.');const E=um(d,e);let s=um(d,a);if(s>=E)s=um(addD(d,-1),a);if(E>new Date())return f('Diese Uhrzeit ist noch nicht da.');const z=eint(d)?.z||S.fast&&S.fast.s!=='tage'&&zeit(d,1)?.z||(S.fast&&S.fast.s!=='tage'?pause(S.fast):720);trag(d,wie(s,E,z))}undlg();neu();toast('Gespeichert')},
 feweg(d){const x=trag(d);undlg();neu();toast('Eintrag gelöscht',()=>{trag(d,x);neu()})}};
document.addEventListener('input',e=>{if(e.target.id==='fa-m'&&e.target.value&&S.fast){S.fast.mz=e.target.value;save();$('#fa-mf').textContent=mutF(S.fast)}});
return{A,SY,SAGT,hol,an,da,darf,nein,laeuft,lage,zeit,regel,karte,zeile,erf,zahl,fuer,tagD,mahl,mzT,leicht,zielT,ics,nam,tick,heil,WISSEN}})();
