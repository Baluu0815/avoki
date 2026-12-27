// Fotos von eigenen und gescannten Produkten. Klein für die Listen, größer für die Produktseite.
// Sie liegen nur auf diesem Gerät (IndexedDB), nicht im normalen Stand: dort wäre zu wenig Platz.
const BILD=(()=>{
let db=null,M=new Map(),Z=null;
const oeffne=()=>db=db||new Promise((ok,no)=>{const r=indexedDB.open('avoki-bilder',1);r.onupgradeneeded=()=>{r.result.createObjectStore('klein');r.result.createObjectStore('gross')};r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();db=null};d.onclose=()=>{db=null};ok(d)};r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('belegt'))});
const einmal=async(art,f)=>{const d=await oeffne();return new Promise((ok,no)=>{const t=d.transaction(['klein','gross'],art),e=f(t.objectStore('klein'),t.objectStore('gross'));t.oncomplete=()=>ok(e&&e());t.onerror=t.onabort=()=>no(t.error||new Error('Speicher'))})};
// Nach langer Pause verliert das iPhone manchmal die Verbindung, dann hilft ein zweiter Versuch
const tx=(art,f)=>einmal(art,f).catch(()=>{db=null;return einmal(art,f)});
const gut=x=>typeof x==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x);
const start=()=>tx('readonly',k=>{const a=k.getAllKeys(),b=k.getAll();return()=>a.result.forEach((x,i)=>gut(b.result[i])&&M.set(x,b.result[i]))}).then(()=>{if(M.size&&tab==='essen'&&!ovs.length&&!$('#player'))render()}).catch(()=>{});
const da=id=>id?M.get(id):undefined;
const setz=async(id,[k,g])=>{await tx('readwrite',(a,b)=>{a.put(k,id);b.put(g,id)});M.set(id,k);navigator.storage?.persist?.().catch(()=>{})};
const weg=async id=>{M.delete(id);await tx('readwrite',(a,b)=>{a.delete(id);b.delete(id)}).catch(()=>{})};
const gross=id=>tx('readonly',(_,b)=>{const r=b.get(id);return()=>gut(r.result)?r.result:null}).catch(()=>null);
const leer=()=>{M.clear();return tx('readwrite',(a,b)=>{a.clear();b.clear()}).catch(()=>{})};
// Für die Sicherung als Datei
const alle=()=>M.size?tx('readonly',(a,b)=>{const k=b.getAllKeys(),v=b.getAll();return()=>Object.fromEntries(k.result.map((id,i)=>[id,[M.get(id),v.result[i]]]).filter(x=>gut(x[1][0])&&gut(x[1][1])))}).catch(()=>({})):Promise.resolve({});
const rein=async o=>{const L=Object.entries(o&&typeof o==='object'?o:{}).filter(([,v])=>Array.isArray(v)&&gut(v[0])&&gut(v[1]));if(!L.length)return 0;await tx('readwrite',(a,b)=>{for(const[id,v]of L){a.put(v[0],id);b.put(v[1],id)}});for(const[id,v]of L)M.set(id,v[0]);return L.length};

// ---------- Foto verkleinern
async function klein(f){
 const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await(i.decode?i.decode():new Promise((ok,no)=>{i.onload=ok;i.onerror=no}));const b=i.naturalWidth,h=i.naturalHeight;if(!b||!h)throw new Error('leer');
  const mal=(w,z,q,sx,sy,sb,sh)=>{const c=document.createElement('canvas');c.width=w;c.height=z;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,z);x.imageSmoothingQuality='high';x.drawImage(i,sx,sy,sb,sh,0,0,w,z);const d=c.toDataURL('image/jpeg',q);c.width=c.height=0;return d};
  const s=Math.min(b,h),m=Math.min(1,720/Math.max(b,h)),r=[mal(132,132,.75,(b-s)/2,(h-s)/2,s,s),mal(Math.max(1,Math.round(b*m)),Math.max(1,Math.round(h*m)),.78,0,0,b,h)];if(!r.every(gut))throw new Error('Format');return r}
 finally{URL.revokeObjectURL(u)}}

// ---------- Sicht
// Kleines Bild in Listen. Ohne Foto steht der Anfangsbuchstabe da, damit alles in einer Linie bleibt
const mini=(id,n)=>`<span class="pb" aria-hidden="true">${M.has(id)?`<img src="${M.get(id)}" alt="">`:esc([...(n||'?').trim()][0]?.toUpperCase()||'?')}</span>`;
const kachel=(id,neu)=>{const k=neu?neu[0]:da(id);return k?`<button class="pfoto" data-a="foto" aria-label="Foto ansehen oder ändern"><img src="${k}" alt=""></button>`:`<button class="pfoto leer" data-a="foto" aria-label="Foto vom Produkt aufnehmen">${ic('kamera')}<small>Foto</small></button>`};
const A={
 foto(){const st=hier0();if(!st)return;if(st.p&&st.alt===undefined)Z={st};else if(st.gid)Z={id:'g:'+st.gid,st};else if(st.f?.id)Z={id:st.f.id,f:st.f,st};else return;
  const k=Z.id?da(Z.id):Z.st.bild?.[0];dlg(Z.st.gid?'Foto vom Gericht':'Foto vom Produkt',`${k?`<img class="pgross" id="pgross" src="${Z.st.bild?.[1]||k}" alt="Dein Foto">`:'<p style="margin:0">Dann erkennst du es in deinen Listen sofort wieder.</p>'}<label class="btn gr">${ic('kamera')}${k?'Neues Foto':'Foto aufnehmen'}<input type="file" id="bk" accept="image/*" capture="environment" class="weg"></label><label class="btn zwei">Aus deinen Fotos wählen<input type="file" id="bf" accept="image/*" class="weg"></label>${k?'<button class="btn zwei" data-a="fotoweg">Foto löschen</button>':''}<button class="btn zwei" data-a="dzu">${k?'Fertig':'Abbrechen'}</button>`);
  if(k&&Z.id)gross(Z.id).then(g=>{const e=$('#pgross');if(g&&e)e.src=g})},
 async fotoweg(){const z=Z;undlg();if(!z)return;if(!z.id){z.st.bild=null;TGB.lies(z.st);return paint()}const k=da(z.id),g=await gross(z.id);await weg(z.id);frisch0();toast('Foto gelöscht',k&&g?()=>setz(z.id,[k,g]).then(frisch0):undefined)}};
const hier0=()=>ovs[ovs.length-1]?.st,frisch0=()=>{if(ovs.length)paint();else render()};
async function nimm(f){
 const z=Z;undlg();if(!z||!f)return;let r;try{r=await klein(f)}catch{return toast('Dieses Bild konnte ich nicht lesen')}
 // Neues Produkt: gespeichert wird erst zusammen mit dem Produkt
 if(!z.id){z.st.bild=r;if(hier0()===z.st){TGB.lies(z.st);paint()}return}
 try{await setz(z.id,r)}catch{return toast('Das Foto konnte nicht gespeichert werden. Vielleicht ist der Speicher voll.')}
 if(z.f){TGB.merk(z.f);save()}frisch0();toast('Foto gespeichert')}
document.addEventListener('change',e=>{if((e.target.id==='bk'||e.target.id==='bf')&&e.target.files[0])nimm(e.target.files[0])});
return{A,start,da,setz,weg,leer,alle,rein,mini,kachel,klein,get n(){return M.size}}})();
