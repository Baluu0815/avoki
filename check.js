// Fitness-Check: kleine Messungen, die man alle vier Wochen wiederholt
const CHECK=(()=>{
const T={
stuhl:{n:'Vom Stuhl aufstehen',f:'aufstehen',e:'Mal',zeit:30,q:'Wie oft bist du aufgestanden?',c:['Stell einen festen Stuhl ohne Armlehnen an die Wand. Setz dich in die Mitte, die Füße flach am Boden.','Kreuze die Hände vor der Brust. Steh ganz auf und setz dich wieder hin, 30 Sekunden lang.','Zähl jedes Aufstehen. Bist du am Ende mehr als halb oben, zählt es noch.'],x:'Brauchst du die Hände, schreib 0. Das ist ein ehrlicher Anfang.'},
einbein:{n:'Auf einem Bein stehen',f:'einbein',e:'Sek.',stopp:45,q:'Wie viele Sekunden waren es?',c:['Stell dich an die Küchenzeile oder einen schweren Tisch, damit du dich sofort festhalten kannst.','Heb ein Bein, die Augen bleiben offen, die Hände sind frei.','Stopp, sobald der Fuß den Boden berührt oder du dich festhältst. Der beste von drei Versuchen zählt, höchstens 45 Sekunden.'],x:'Fühlst du dich unsicher, lass jemanden neben dir stehen.'},
liege:{n:'Liegestütze',f:'lieg',e:'Mal',q:'Wie viele hast du geschafft?',c:['Hände etwas breiter als die Schultern, Körper gerade wie ein Brett.','Brust bis knapp über den Boden, dann ganz hoch.','Zähl, bis du keine saubere mehr schaffst.'],x:'Auf den Knien ist auch gut. Mach es dann jedes Mal gleich.'},
plank:{n:'Unterarmstütz',f:'plank',e:'Sek.',stopp:240,q:'Wie viele Sekunden waren es?',c:['Unterarme unter die Schultern, Körper gerade.','Bauch und Po fest, ruhig weiteratmen.','Stopp, sobald die Hüfte durchhängt.'],x:''}};
// Durchschnitt beim Aufstehen beginnt bei dieser Zahl (CDC, 30-Second Chair Stand)
const NS={m:[[90,7],[85,8],[80,10],[75,11],[70,12],[65,12],[60,14]],w:[[90,4],[85,8],[80,9],[75,10],[70,10],[65,11],[60,12]]};
// Mittelwerte Einbeinstand, Augen offen, bester von drei Versuchen (Springer 2007)
const NE=[[80,9],[70,22],[60,32],[50,41],[40,42],[18,45]];
const stufe=(L,a)=>L.find(x=>a>=x[0])?.[1],norm=(k,p)=>k==='stuhl'?(p.sex==='x'?Math.round((stufe(NS.m,p.age)+stufe(NS.w,p.age))/2)||undefined:stufe(NS[p.sex],p.age)):k==='einbein'?stufe(NE,p.age):undefined;
const tests=p=>{const L=[];if(p.age>=60||PLAN.alltag(p))L.push('stuhl');if(p.age<65&&!p.boden&&!p.preg&&!p.uns&&!PLAN.gentle(p)){if(!p.limits.includes('hand')&&!p.limits.includes('schulter'))L.push('liege');L.push('plank')}if(!p.preg)L.push('einbein');return L.length?L:['stuhl']};
function wort(k,n,p){const N=norm(k,p);if(N==null||n==null)return'';
 if(k==='stuhl')return n>=N?`In deinem Alter beginnt der Durchschnitt bei ${N}. Das passt.`:`In deinem Alter beginnt der Durchschnitt bei ${N}. Steh dreimal pro Woche oft vom Stuhl auf, dann holst du das auf.`;
 return n>=N*.9?`Der Durchschnitt in deinem Alter liegt bei etwa ${N} Sekunden. Stark.`:n<5&&p.age>=60?`Der Durchschnitt in deinem Alter liegt bei etwa ${N} Sekunden. Übe mit Festhalten und sprich in deiner Arztpraxis darüber, wie du Stürze vermeidest.`:`Der Durchschnitt in deinem Alter liegt bei etwa ${N} Sekunden. Mit etwas Übung an mehreren Tagen wird das schnell besser.`}
let ac,takt=0;const piep=(f=880,d=.25)=>{if(!S.set.beep)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.3,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
const diff=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5),letzter=()=>S.check[S.check.length-1];
const faellig=()=>{const l=letzter(),t=today();if(S.set.ck>t)return false;return l?diff(t,l.d)>=28:S.log.length>=2||diff(t,S.neu.start||t)>=6};
const wert=(k,n)=>`${num(n,0)} ${T[k].e}`;
function zeilen(l,v){return Object.keys(T).filter(k=>l[k]!=null).map(k=>{const d=v?.[k]!=null?l[k]-v[k]:null;return`<div class="ckz"><div><b>${T[k].n}</b><small>${wort(k,l[k],S.p)}</small></div><div><b>${wert(k,l[k])}</b>${d==null?'':`<small>${d>0?'+'+d:d<0?'−'+-d:'gleich'}</small>`}</div></div>`}).join('')}
function karte(){const L=S.check,l=letzter();return`<h2>Fitness-Check</h2>${l?`${zeilen(l,L[L.length-2])}<p class="dim" style="margin:12px 0">Gemessen am ${dat(l.d,{day:'numeric',month:'long'})}. ${faellig()?'Zeit für den nächsten Check.':`Der nächste lohnt sich ab ${dat(addD(l.d,28),{day:'numeric',month:'long'})}.`}</p>`:'<p>Miss in wenigen Minuten, wo du stehst. In vier Wochen siehst du, was sich getan hat.</p>'}<button class="btn zwei" data-a="check">${l?'Neuen Check machen':'Check starten'}</button>${L.length>2?`<div class="mehr"><details><summary><b>Alle Ergebnisse</b>${ic('vor')}</summary><table class="nwt"><tr><th></th>${Object.keys(T).filter(k=>L.some(x=>x[k]!=null)).map(k=>`<th>${T[k].n}</th>`).join('')}</tr>${[...L].reverse().slice(0,24).map(x=>`<tr><td>${dat(x.d,{day:'numeric',month:'numeric',year:'2-digit'})}</td>${Object.keys(T).filter(k=>L.some(y=>y[k]!=null)).map(k=>`<td>${x[k]??'–'}</td>`).join('')}</tr>`).join('')}</table></details></div>`:''}`}
const hinweis=()=>faellig()?`<div class="info g"><div style="flex:1"><p><b>${S.check.length?'Vier Wochen sind um.':'Wo stehst du gerade?'}</b> ${S.check.length?'Schau, was sich getan hat.':'Miss es in wenigen Minuten. In vier Wochen siehst du den Unterschied.'}</p><button class="lk" data-a="check">Fitness-Check starten</button></div><button class="ib" style="margin:-8px -10px 0 0" data-a="ckspaet" aria-label="Später">${ic('zu')}</button></div>`:'';
function sicht(st){
 const k=st.L[st.i];if(!k){const v=[...S.check].reverse().find(x=>x.d<today());return['Dein Ergebnis',`${zeilen(st.w,v)}<p class="dim" style="margin:16px 0">Wichtig ist nicht der Vergleich mit anderen, sondern mit dir selbst. In vier Wochen misst du wieder.</p><div class="fuss"><button class="btn" data-a="zu">Fertig</button></div>`]}
 const t=T[k];return[t.n,`<p class="dim">Messung ${st.i+1} von ${st.L.length}</p><div class="fbig">${AVO.szene(t.f,'plan')}</div>${AVO.sagt('',`<ol class="sch">${t.c.map(c=>`<li><span>${c}</span></li>`).join('')}</ol>${t.x?`<p>${t.x}</p>`:''}${LIES}`,{s:'ob'})}
 ${t.zeit||t.stopp?`<div class="uhr"><b id="ckz">${t.zeit||0}</b><button class="btn gr fix" style="width:auto" id="ckb" data-a="ckuhr">${t.zeit?`${t.zeit} Sekunden starten`:'Stoppuhr starten'}</button></div>`:''}
 <label class="fe" style="margin-top:16px"><span>${t.q}</span><input class="in" id="ckn" inputmode="numeric" maxlength="3" autocomplete="off" value="${st.w[k]??''}"></label><p class="fehler" id="ckf" role="alert"></p><div class="fuss"><button class="btn" data-a="ckok">Weiter</button><p style="text-align:center;margin:4px 0 0"><button class="lk" data-a="ckaus">Auslassen</button></p></div>`]}
const oben=()=>ovs[ovs.length-1].st,halt=()=>{clearInterval(takt);takt=0};
function weiter(st){halt();st.i++;if(!st.L[st.i]){if(Object.keys(st.w).length){S.check=S.check.filter(c=>c.d!==today());S.check.push({d:today(),...st.w});S.check=S.check.slice(-120);save()}else{close();return}}paint();$('.sh').scrollTop=0}
const A={
 check(){const st={L:tests(S.p),i:0,w:{}},g=()=>sicht(st);g.st=st;sheet(g)},
 ckspaet(){S.set.ck=addD(today(),7);save();render()},
 ckuhr(){const st=oben(),t=T[st.L[st.i]],z=$('#ckz'),b=$('#ckb');
  if(takt){halt();if(t.stopp){$('#ckn').value=Math.max(+$('#ckn').value||0,+z.textContent);b.textContent='Noch ein Versuch'}else{z.textContent=t.zeit;b.textContent=`${t.zeit} Sekunden starten`}return}
  const t0=Date.now()+(t.zeit?3000:0);let alt=null;b.textContent=t.zeit?'Abbrechen':'Stopp';if(!t.zeit)piep(1040);else piep(520,.1);
  takt=setInterval(()=>{if(!$('#ckz'))return halt();const s=(Date.now()-t0)/1000;
   if(t.zeit){if(s<0){const n=Math.ceil(-s);z.textContent=n;if(n!==alt)piep(520,.1);alt=n;return}if(alt!=='los'){alt='los';piep(1040,.4)}const r=Math.ceil(t.zeit-s);z.textContent=Math.max(0,r);if(r<=0){halt();piep(1320,.7);try{navigator.vibrate?.(200)}catch{}b.textContent='Noch einmal';$('#ckn').focus()}}
   else{z.textContent=Math.min(t.stopp,Math.floor(s));if(s>=t.stopp){A.ckuhr();piep(1320,.7)}}},100)},
 ckok(){const st=oben(),k=st.L[st.i],n=parseInt($('#ckn').value,10);if(!(n>=0&&n<=600))return $('#ckf').textContent='Trag bitte eine Zahl ein oder lass die Messung aus.';st.w[k]=T[k].stopp?Math.min(n,T[k].stopp):n;weiter(st)},
 ckaus(){weiter(oben())}};
return{A,karte,hinweis,tests,norm,wort,faellig,T}})();
