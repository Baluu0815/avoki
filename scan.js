// Strichcode mit der Kamera lesen. Viele Android-Handys können das selbst, sonst wird der Leser aus scan/ geladen.
const SCAN=(()=>{
const ART=['ean_13','ean_8','upc_a'];let strom=null,uhr=0,det=null,lauf=0;
// Prüfziffer nach GS1: Tippfehler und falsch gelesene Codes fallen damit auf
const gut=c=>{if(!/^(\d{8}|\d{13})$/.test(c))return false;const d=[...c].map(Number),p=d.pop();return(10-d.reverse().reduce((a,x,i)=>a+x*(i%2?1:3),0)%10)%10===p};
const rein=c=>{c=String(c).replace(/\D/g,'');return c.length===12?'0'+c:c};
async function leser(){
 if(det)return det;
 try{if('BarcodeDetector'in window){const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13'))return det=new BarcodeDetector({formats:ART.filter(x=>f.includes(x))})}}catch{}
 if(!window.BarcodeDetectionAPI)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='scan/ponyfill.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Leser fehlt'))};document.head.append(s)});
 const B=window.BarcodeDetectionAPI;B.prepareZXingModule({overrides:{locateFile:(p,pre)=>p.endsWith('.wasm')?'scan/'+p:pre+p}});
 return det=new B.BarcodeDetector({formats:ART})}
const sicht=()=>['Strichcode scannen',`<div class="kam"><video id="sv" playsinline muted autoplay aria-label="Bild der Kamera"></video><i aria-hidden="true"></i><button id="slicht" class="chip" data-a="slicht" aria-pressed="false" hidden>Licht</button></div><p id="sk" role="status">Die Kamera startet …</p>
 <h2>Oder ohne Kamera</h2><div class="row"><input class="in" id="scode" inputmode="numeric" maxlength="16" autocomplete="off" placeholder="Zahl unter dem Strichcode" aria-label="Zahl unter dem Strichcode"><button class="btn gr fix" style="width:auto" data-a="scodeok">Suchen</button></div><p class="fehler" id="s-e" role="alert"></p><label class="btn zwei" style="cursor:pointer">Foto vom Strichcode<input type="file" id="sfoto" accept="image/*" capture="environment" class="weg"></label>
 <p class="dim" style="margin:18px 0 34px">Das Kamerabild bleibt auf deinem Handy. Nur die Zahl wird bei Open Food Facts nachgeschlagen.</p>`];
const sag=t=>{const e=$('#sk');if(e)e.textContent=t};
function stop(){lauf++;clearTimeout(uhr);if(strom){strom.getTracks().forEach(t=>t.stop());strom=null}}
// ers: ein Blatt mit unbekanntem Code wird ersetzt, damit sich nichts stapelt
function auf(k,ers){const st={typ:k.typ,d:k.d,m:k.m,id:k.id,scan:1},g=()=>sicht();g.st=st;if(ers){ovs[ovs.length-1]=g;paint()}else sheet(g);start(st)}
function treffer(c,st){stop();try{navigator.vibrate?.(60)}catch{}TGB.codeDa(c,st)}
async function start(st){
 stop();const ich=lauf,noch=()=>ich===lauf&&$('#sv');
 if(!navigator.mediaDevices?.getUserMedia)return sag('Dein Browser gibt die Kamera nicht frei. Nimm eine der Möglichkeiten darunter.');
 let s;try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}})}
 catch(e){return noch()&&sag(vorschau?'In dieser Vorschau ist die Kamera gesperrt. In der fertigen App geht sie. Tipp die Zahl hier ein.':e.name==='NotAllowedError'?'Die Kamera ist nicht erlaubt. Erlaube sie in den Einstellungen für diese Seite oder nimm eine der Möglichkeiten darunter.':e.name==='NotFoundError'?'Hier ist keine Kamera. Tipp die Zahl ein.':'Die Kamera ist gerade nicht frei. Schließ andere Apps, die sie nutzen.')}
 if(!noch())return s.getTracks().forEach(t=>t.stop());
 strom=s;const v=$('#sv'),tr=s.getVideoTracks()[0],kann=tr.getCapabilities?.()||{};v.srcObject=s;try{await v.play()}catch{}
 if(kann.torch)$('#slicht').hidden=false;if(kann.focusMode?.includes?.('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
 let d;try{d=await leser()}catch{return noch()&&sag('Der Scanner konnte nicht geladen werden. Bist du offline? Tipp die Zahl hier ein.')}
 if(!noch())return;sag('Halte den Strichcode in den Rahmen.');
 // Erst zweimal derselbe Code zählt, damit nichts falsch gelesen wird
 let alt='',t0=Date.now();const runde=async()=>{if(!noch())return;try{if(v.readyState>=2){const c=(await d.detect(v)).map(x=>rein(x.rawValue)).find(gut);if(!noch())return;if(c&&c===alt)return treffer(c,st);if(c)alt=c}}catch{}if(Date.now()-t0>12000&&!alt)sag('Klappt es nicht? Geh etwas weiter weg, sorg für Licht oder tipp die Zahl ein.');uhr=setTimeout(runde,110)};runde()}
async function foto(f){const st=ovs[ovs.length-1]?.st;if(!st?.scan)return;try{const b=await createImageBitmap(f),c=(await(await leser()).detect(b)).map(x=>rein(x.rawValue)).find(gut);if(c)return treffer(c,st);$('#s-e').textContent='Auf dem Foto ist kein Strichcode zu erkennen. Geh näher ran und achte auf Schärfe.'}catch{$('#s-e').textContent='Das Foto konnte nicht gelesen werden.'}}
const A={
 scodeok(){const c=rein($('#scode').value),st=ovs[ovs.length-1].st;if(!gut(c)){$('#s-e').textContent=c.length===13||c.length===8?'Da stimmt eine Ziffer nicht. Vergleiche die Zahl bitte noch einmal.':'Die Zahl hat 13 oder 8 Ziffern.';return}treffer(c,st)},
 async slicht(_,b){const an=b.getAttribute('aria-pressed')!=='true';try{await strom.getVideoTracks()[0].applyConstraints({advanced:[{torch:an}]});b.setAttribute('aria-pressed',an)}catch{}}};
document.addEventListener('visibilitychange',()=>{const st=ovs[ovs.length-1]?.st;if(document.hidden)stop();else if(st?.scan&&$('#sv'))start(st)});
document.addEventListener('change',e=>{if(e.target.id==='sfoto'&&e.target.files[0])foto(e.target.files[0])});
return{A,auf,stop,gut,rein,leser}})();
