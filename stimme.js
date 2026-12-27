// Avokis Stimme: eigene Aufnahmen (Ordner stimme/), abgespielt über WebAudio. So läuft die eigene Musik weiter.
// Fehlt eine Aufnahme, passt sie nicht mehr zum Text oder ist kein Netz da, spricht die beste Stimme des Handys
const STIMME=(()=>{
const AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext),TTS=typeof speechSynthesis!=='undefined',kann=!!AC||TTS;
const LAGER='stimme',LUECKE=10;// Stille zwischen zwei Teilen einer Datei, in Hundertstel
let ac=null,nr=0,laut=null;
const an=()=>{if(!AC)return null;try{ac=ac||new AC();if(ac.state!=='running')ac.resume()?.catch?.(()=>{})}catch{}return ac};

// ---------- Was sie sagt. Jede Gruppe und jede Übung ist eine Datei, die Reihenfolge ist die in der Aufnahme
const reihe=(a,b,f)=>Object.fromEntries(Array.from({length:b-a+1},(_,i)=>f(a+i)));
const minT=s=>{const m=Math.floor(s/60),r=s%60;return`${m} ${m===1?'Minute':'Minuten'}${r?` und ${r} Sekunden`:''}.`};
const G={
 // b: Begrüßung, p: Pause, e: Endspurt, halb: Halbzeit beim Laufen, f: fertig
 a:()=>({b0:'Schön, dass du da bist! Mach dich bereit.',b1:'Hallo! Ich freue mich auf dein Training. Mach dich bereit.',b2:'Los geht es, wir schaffen das zusammen!',
  p0:'Kurze Pause.',p1:'Gut gemacht! Kurze Pause.',p2:'Super! Atme kurz durch.',p3:'Stark! Lass kurz locker.',p4:'Toll, wie du dranbleibst! Kurze Pause.',
  e0:'Gleich geschafft, bleib dran!',e1:'Noch zehn Sekunden, du schaffst das!',e2:'Du machst das großartig, halte noch kurz durch!',
  halb0:'Die Hälfte ist geschafft. Weiter so!',halb1:'Schon die Hälfte! Du machst das richtig gut!',
  f0:'Geschafft! Ich bin stolz auf dich!',f1:'Juhu, geschafft! Das hast du großartig gemacht!',f2:'Geschafft! Heute hast du dir richtig etwas Gutes getan!',
  probe:'Hallo, ich bin Avoki! Ich freue mich auf das Training mit dir!',...Object.fromEntries(HT.map((t,i)=>['h'+i,t]))}),
 w:()=>({...reihe(3,20,n=>[n,n+' Wiederholungen.']),...reihe(3,20,n=>['s'+n,n+' Wiederholungen je Seite.'])}),
 s:()=>reihe(10,59,n=>[n,n+' Sekunden.']),
 m:()=>({...reihe(6,29,n=>[n*10,minT(n*10)]),...reihe(5,60,n=>[n*60,minT(n*60)])}),
 l:()=>Object.fromEntries(Object.entries(TR.LAUF).flatMap(([k,x])=>[[k,x[0]+'.'],[k+'_',x[2]]])),
 // Beim Fasten gemeinsam durchhalten
 fa:()=>FAST.SAGT};
const schritte=L=>Object.fromEntries(L.map((c,i)=>['c'+i,c]));
const T={},teile=d=>T[d]??=G[d]?G[d]():d.startsWith('r_')?schritte(REZ.find(r=>r.id===d.slice(2)).s):d.startsWith('k_')?schritte(CHECK.T[d.slice(2)].c):(e=>({a:`Als Nächstes: ${e.n}.`,t:`Achte darauf: ${tippZu(d)}`,n:e.n+'.',...(e.side?{l:`${e.n}, ${seiteT(d,'l')}.`,r:`${e.n}, ${seiteT(d,'r')}.`}:{}),...schritte(e.c)}))(UEB[d]);
const text=([d,k,t])=>t??teile(d)[k]??'';
// Gesprochene Dauer: unter einer Minute genau, bis fünf Minuten auf 10 Sekunden, darüber auf ganze Minuten
const dauer=s=>{s=Math.round(s);if(s<60)return s<10?[0,0,s+' Sekunden.']:['s',s];s=s<300?Math.round(s/10)*10:Math.round(s/60)*60;return s>3600?[0,0,minT(s)]:['m',s]};

// ---------- Wo es in der Datei steht. Die Prüfsumme erkennt, ob sich ein Text seit der Aufnahme geändert hat
const summe=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
const Z={},zeiten=d=>Z[d]??=(()=>{const[h,q]=((typeof STZ!=='undefined'&&STZ[d])||'').split('|'),L=Object.entries(teile(d)),o={};if(!q||h!==summe(L.map(x=>x[1]).join('|')))return o;let t=0;q.split(',').forEach((x,i)=>{o[L[i][0]]=[t/100,x/100];t+=+x+LUECKE});return o})();
const eigen=()=>!!AC&&S.set.stimme!=='handy',da=x=>!!x[0]&&!!zeiten(x[0])[x[1]];
const lang=L=>L.reduce((a,x)=>a+(da(x)?zeiten(x[0])[x[1]][1]+.12:0),0);

// ---------- Laden: Dateien liegen in einem eigenen Lager, im Speicher bleiben nur kurze Stücke
// Die Prüfsumme steht in der Adresse: Ändert sich eine Aufnahme, holt das Handy nur diese neu
const adr=d=>new URL(`stimme/${d}.mp3?${STZ.v}-${STZ[d].split('|')[0]}`,location.href).href;
async function holen(d){
 const u=adr(d),c=await(typeof caches!=='undefined'?caches.open(LAGER).catch(()=>null):null);
 let r=await c?.match(u);if(!r){r=await fetch(u);if(!r.ok||!/audio/.test(r.headers.get('content-type')||''))throw Error('Aufnahme fehlt');await c?.put(u,r.clone()).catch(()=>{})}return r}
// Jede Datei nur einmal gleichzeitig holen
const W=new Map(),hol=d=>{let p=W.get(d);if(!p){p=holen(d).finally(()=>W.delete(d));W.set(d,p)}return p.then(r=>r.clone())};
const D=new Map(),K=new Map(),halte=(m,n)=>{while(m.size>n)m.delete(m.keys().next().value)};
const datei=d=>{let p=D.get(d);if(!p){p=hol(d).then(r=>r.arrayBuffer()).then(b=>new Promise((j,n)=>an().decodeAudioData(b,j,n)));p.catch(()=>D.delete(d));D.set(d,p);halte(D,2)}return p};
function teil(d,k){const n=d+' '+k;let p=K.get(n);if(!p){p=datei(d).then(b=>{const[a,l]=zeiten(d)[k],r=b.sampleRate,x=b.getChannelData(0).subarray(Math.round(a*r),Math.round((a+l)*r)),o=ac.createBuffer(1,Math.max(1,x.length),r);o.getChannelData(0).set(x);return o});p.catch(()=>K.delete(n));K.set(n,p);halte(K,60)}return p}
// Nächste Ansagen schon einmal bereitlegen
const bald=L=>{if(eigen()&&ac)for(const x of L)if(da(x))teil(x[0],x[1]).catch(()=>{})};
// Dateien im Hintergrund holen, damit es auch ohne Netz klappt
async function vorab(L){if(!eigen()||navigator.connection?.saveData||typeof caches==='undefined')return;for(const d of new Set(L)){if(!Object.keys(zeiten(d)).length)continue;try{await hol(d)}catch{return}}}
const dateien=s=>[...(s.seg?['l','m']:['s','w']),'a',...[...s.warm,...(s.bal||[]),...s.main,...s.cool].map(x=>x.id),...(s.seg?['s']:[])];

// ---------- Stimme des Handys. Die Spaßstimmen von Apple klingen blechern
const beste=()=>{const p=v=>(/premium|enhanced|erweitert|natural|neural/i.test(v.name+v.voiceURI)?40:0)-(/\b(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley)\b|espeak|eloquence/i.test(v.name+' '+v.voiceURI)?100:0)+(/^de[-_]DE/i.test(v.lang)?6:0)+(/petra|anna|helena|katja|seraphina|google/i.test(v.name)?4:0)+(v.localService?3:0);return speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang)).sort((a,b)=>p(b)-p(a))[0]};
function sprich(t,fertig){if(!TTS)return fertig?.();try{const u=new SpeechSynthesisUtterance(t),v=beste();u.lang='de-DE';u.rate=.95;if(v)u.voice=v;if(fertig)u.onend=u.onerror=fertig;speechSynthesis.speak(u)}catch{fertig?.()}}

// ---------- Sprechen: L ist eine Liste aus [Datei, Teil] oder [0, 0, Text]
function still(){nr++;if(laut){const{g,q}=laut;laut=null;try{g.gain.setTargetAtTime(0,ac.currentTime,.02);q.forEach(x=>x.stop(ac.currentTime+.1))}catch{}}if(TTS)try{speechSynthesis.cancel()}catch{}}
const frist=ms=>new Promise((_,x)=>setTimeout(()=>x(Error('zu spät')),ms));
async function wach(){if(ac.state==='running')return;await Promise.race([ac.resume(),frist(500)]);if(ac.state!=='running')throw Error('Ton gesperrt')}
function sag(L,o={}){
 still();L=L.filter(Boolean);const n=nr,ende=()=>n===nr&&o.fertig?.(),handy=()=>{if(n===nr)sprich(L.map(text).join(' '),o.fertig&&ende)};
 if(!eigen()||!L.every(da)||!an())return handy();
 Promise.race([Promise.all([wach(),...L.map(x=>teil(x[0],x[1]))]),frist(3000)]).then(([,...B])=>{
  if(n!==nr)return;const g=ac.createGain();g.connect(ac.destination);let t=ac.currentTime+.03+(o.vor||0);
  const q=B.map(b=>{const x=ac.createBufferSource();x.buffer=b;x.connect(g);x.start(t);t+=b.duration+.12;return x});q[q.length-1].onended=ende;laut={g,q}}).catch(handy)}
const vorlesen=(d,fertig)=>sag(Object.keys(teile(d)).filter(k=>/^c\d/.test(k)).map(k=>[d,k]),{fertig});
// Kommt die App zurück in den Vordergrund, muss der Ton wieder anlaufen (iPhone)
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(ac&&!document.hidden&&ac.state!=='running')try{ac.resume()?.catch?.(()=>{})}catch{}});
// Beim Öffnen: Aufnahmen wegräumen, die es nicht mehr gibt
const start=async()=>{try{if(typeof caches==='undefined'||!await caches.has(LAGER))return;const c=await caches.open(LAGER),da=new Set(Object.keys(STZ).filter(d=>d!=='v').map(adr));for(const r of await c.keys())if(!da.has(r.url))await c.delete(r)}catch{}};
const A={stimme(v){S.set.stimme=v;save();paint();sag([['a','probe']])}};
return{kann,an,sag,text,vorlesen,still,bald,vorab,dateien,dauer,lang,start,A,get ac(){return ac},alle:()=>Object.fromEntries([...Object.keys(G),...Object.keys(UEB),...Object.keys(CHECK.T).map(k=>'k_'+k),...REZ.map(r=>'r_'+r.id)].map(d=>{const L=Object.entries(teile(d));return[d,[summe(L.map(x=>x[1]).join('|')),L,UEB[d]?.m||'']]}))}})();
