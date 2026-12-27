// Zeichnet und bewegt den Menschen, der die Übungen vormacht. Knie und Ellbogen werden aus Hüfte/Fuß und Schulter/Hand berechnet.
const FIG=(()=>{
const T=50,UA=26,TH=38,BO=183,BX=10.8,BY=4.2,rad=Math.PI/180;
const ik=(a,b,l,s)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;if(d>2*l-.3){const k=(2*l-.3)/d;b=[a[0]+dx*k,a[1]+dy*k];dx*=k;dy*=k;d=2*l-.3}let h=Math.sqrt(l*l-d*d/4);if(h<l*.36)h=h*h/(l*.36);h*=s;return[[a[0]+dx/2+dy/d*h,a[1]+dy/2-dx/d*h],b]};
const res=p=>{const sh=[p[0]+T*Math.sin(p[2]*rad),p[1]-T*Math.cos(p[2]*rad)];return{hip:[p[0],p[1]],t:p[2],hd:p[5]||0,h:p[3].map(q=>q.r?[sh[0]+q.r[0],sh[1]+q.r[1]]:q),f:p[4],b:p[6]||0}};
const mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):a+(b-a)*k;
const pose=(A,B,k)=>{const a=res(A),b=res(B),o={};for(const q in a)o[q]=mix(a[q],b[q],k);return o};
const n1=v=>v.toFixed(1);
const L=(p,c,w)=>`<polyline points="${p.map(q=>n1(q[0])+','+n1(q[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Weiche geschlossene Form durch alle Punkte
const form=(P,c,x='')=>{const n=P.length,q=i=>P[(i+n)%n];let d=`M${n1(P[0][0])} ${n1(P[0][1])}`;for(let i=0;i<n;i++){const a=q(i-1),b=q(i),e=q(i+1),g=q(i+2);if(b!==e)d+='C'+[b[0]+(e[0]-a[0])/6,b[1]+(e[1]-a[1])/6,e[0]-(g[0]-b[0])/6,e[1]-(g[1]-b[1])/6,e[0],e[1]].map(n1).join(' ')}return`<path d="${d}Z" fill="${c}"${x}/>`};
// Wie map, aber doppelte Punkte (Schnittkanten) bleiben doppelt
const je=(L,f)=>{let v,n;return L.map(q=>v===q?n:(v=q,n=f(q)))};
// Körperteil von a nach b. v und h: Breite vorne und hinten als [Stelle 0 bis 1, Breite]
const glied=(a,b,v,h,c,x,g=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,P=(q,s)=>[a[0]+dx*q[0]+nx*q[1]*s*g,a[1]+dy*q[0]+ny*q[1]*s*g];return form([...je(v,q=>P(q,1)),...je(h,q=>P(q,-1)).reverse()],c,x)};
// Umrisse
const OS=[[[-.12,4],[.02,8.6],[.25,9.5],[.55,8.6],[.85,6.6],[1,6],[1.1,3.2]],[[-.12,4],[.02,8.8],[.25,8.6],[.55,7.2],[.85,5.8],[1,5.4],[1.1,3.2]]],
 US=[[[-.09,3.2],[.02,6],[.16,5.6],[.45,4.7],[.8,3.7],[1,3.6],[1.06,2]],[[-.09,3.200],[.02,5.4],[.16,6.500],[.36,7.4],[.6,5.7],[.84,3.8],[1,3.8],[1.06,2]]],
 OA=[[[-.16,2.6],[.02,5.6],[.3,5.5],[.6,5.2],[.9,4.3],[1.08,2.2]],[[-.16,2.6],[.02,5.8],[.3,5.7],[.6,5],[.9,4.3],[1.08,2.2]]],
 UM=[[[-.1,2.2],[.03,4.3],[.25,4.8],[.6,3.8],[.9,2.9],[1,2.6]],[[-.1,2.2],[.03,4.2],[.25,4.4],[.6,3.5],[.9,2.8],[1,2.6]]];
const bis=(L,u)=>{const o=[];for(let i=0;i<L.length;i++){if(L[i][0]<=u)o.push(L[i]);else{const a=L[i-1],b=L[i],k=(u-a[0])/(b[0]-a[0]);const w=[u,a[1]+(b[1]-a[1])*k];o.push(w,w);break}}return o},ab=(L,u)=>{const i=L.findIndex(q=>q[0]>u),a=L[i-1],b=L[i],w=[u,a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])];return[w,w,...L.slice(i)]},mehr=(L,d)=>{let v,n;return L.map(q=>v===q?n:(v=q,n=[q[0],q[1]+d]))};
// Muskeln aus dem Text der Übung
const MU={quad:/^beine|, beine|und beine|vorderer oberschenkel|^oberschenkel|ganzer kö|^kreislauf$|kreislauf und hüfte|balance/,hams:/hintere beine|hinterer oberschenkel|ganzer kö/,po:/\bpo\b|^hüfte$|hüfte und sprung|ganzer kö/,huef:/vordere hüfte|^hüfte|(bauch|kreislauf|beine|rücken) und hüfte/,auss:/(äußere|seitliche) hüfte|gleichgewicht, hüfte/,inn:/innenseite/,wade:/waden|füße|sprunggelenk|sprungkraft|gleichgewicht/,schien:/schienbein/,bauch:/bauch|rumpf/,seit:/seitlicher/,brust:/brust/,lat:/breiter rücken|(schulter|rumpf|hüfte, brust) und rücken|^rücken|ganzer kö/,ruo:/oberer rücken/,ruu:/unterer rücken|(po|beine) und rücken/,wirb:/wirbel/,nack:/nacken/,schu:/schulter|ganzer kö/,triz:/trizeps|und arme/,biz:/bizeps/,griff:/griff/,herz:/kreislauf/};
const muskeln=t=>{t=t.toLowerCase();const s=new Set(Object.keys(MU).filter(k=>MU[k].test(t)));if(s.has('seit'))s.delete('bauch');if(/hintere beine/.test(t)&&!/ganzer/.test(t))s.delete('quad');if(s.has('inn')&&!/^beine/.test(t))s.delete('quad');if(s.has('wirb'))s.delete('lat');return s};
// o.ruhig = ohne farbige Muskeln, o.ring = [Stelle, Farbe] für die Bilder richtig und falsch. ex.tl = Länge von Ober- und Unterschenkel, ex.kn = Knie nach innen, ex.nk = Hals
// Lange Übungen rücken oder schrumpfen ein wenig, damit am Rand nichts abgeschnitten wird: [Größe, nach rechts, nach unten]
const PLATZ={birddog:[.96,12.6],kobra:[1,11],nordic:[1,11],superman:[.95,2.5],deadbug:[1,-8],kasten:[1,-12],rudererg:[1,-10],burpee:[.97,3],handstand:[.98,2],haengen:[1,0,-7],kniehang:[1,0,-7],beinhang:[1,0,-7],klimmzug:[1,0,-4],negklimm:[1,0,-4]};
function draw(ex,k,i=0,o={}){
 const pl=PLATZ[ex.id],um=x=>pl?`<g transform="translate(${pl[1]} ${n1(183*(1-pl[0])+(pl[2]||0))}) scale(${pl[0]})">${x}</g>`:x;
 const A=ex.a[i%ex.a.length],B=ex.a[(i+1)%ex.a.length],p=pose(A,B,k),pr=ex.pr||{},f=ex.f,M=o.ruhig?new Set():muskeln(ex.mu),W=o.wer||wer(),mann=W[0]==='m';
 const s=Math.sin(p.t*rad),c=Math.cos(p.t*rad),sh=[p.hip[0]+T*s,p.hip[1]-T*c];
 const ht=(p.t+p.hd)*rad,nk=ex.nk||19,head=[sh[0]+nk*Math.sin(ht),sh[1]-nk*Math.cos(ht)];
 // Krümmung der Wirbelsäule: plus = runder Rücken, minus = Hohlkreuz. kp(Stelle, Abstand nach vorne) liefert Punkte am Rumpf
 const mt=[(p.hip[0]+sh[0])/2-c*p.b*2,(p.hip[1]+sh[1])/2-s*p.b*2],kp=(u,w=0)=>{const e=1-u,dx=2*e*(mt[0]-p.hip[0])+2*u*(sh[0]-mt[0]),dy=2*e*(mt[1]-p.hip[1])+2*u*(sh[1]-mt[1]),l=Math.hypot(dx,dy)||1;return[e*e*p.hip[0]+2*e*u*mt[0]+u*u*sh[0]-dy/l*w,e*e*p.hip[1]+2*e*u*mt[1]+u*u*sh[1]+dx/l*w]};
 const rumpf=(v,h,col,x)=>form([...je(v,q=>kp(q[0],q[1])),...je(h,q=>kp(q[0],-q[1])).reverse()],col,x);
 const hoch=ex.nk?-6*(ex.hk??1):0,so=f?[[-13,3+hoch],[13,3+hoch]]:[[0,0],[0,0]],ho=f?[[-8,0],[8,0]]:[[0,0],[0,0]];
 let g='';const arms=[],legs=[];
 for(const n of[0,1]){
  const a=[sh[0]+so[n][0],sh[1]+so[n][1]],h=[p.hip[0]+ho[n][0],p.hip[1]];
  const up=p.h[n][1]<a[1]-6;
  const [el,ha]=ik(a,p.h[n],UA,f?(n?(up?-1:1):(up?1:-1)):-1),[kn,fo]=ik(h,p.f[n],ex.tl||TH,(f?(n?1:-1):1)*(ex.kn?ex.kn[n]:1));
  arms.push([a,el,ha]);legs.push([h,kn,fo]);
 }
 if(!pr.noFloor)g+=um(`<ellipse cx="${n1((p.hip[0]+sh[0]+legs[1][2][0])/3)}" cy="183" rx="56" ry="4" fill="var(--fig-sh)"/>`)+'<path d="M4 183H196" stroke="var(--fig-line)" stroke-width="2"/>';
 const vorn=g;g='';
 if(pr.zeile)g+=`<rect x="8" y="98" width="184" height="85" fill="var(--fig-prop)" opacity=".75"/><path d="M6 99H194" stroke="var(--fig-line)" stroke-width="4" stroke-linecap="round"/><path d="M69 108V178M131 108V178" stroke="var(--fig-line)" stroke-width="1.500" opacity=".6"/>`;
 if(pr.wall)g+=`<path d="M${pr.wall} ${pr.wt??20}V183" stroke="var(--fig-line)" stroke-width="6"/>`;
 if(pr.box)g+=`<rect x="${pr.box[0]}" y="${pr.box[1]}" width="${pr.box[2]}" height="${pr.box[3]}" rx="4" fill="var(--fig-prop)"/>${pr.box[3]<14?`<path d="M${pr.box[0]+10} ${pr.box[1]+8}V182M${pr.box[0]+pr.box[2]-10} ${pr.box[1]+8}V182" stroke="var(--fig-prop)" stroke-width="5"/>`:''}`;
 if(pr.ball){const q=Array.isArray(pr.ball)?pr.ball:[legs[1][2][0]-2,160];g+=`<circle cx="${n1(q[0])}" cy="${q[1]}" r="22" fill="var(--fig-prop)" stroke="var(--fig-line)" stroke-width="2"/>`}
 if(pr.lehne)g+=`<path d="M${pr.lehne[0]} ${pr.lehne[1]}L${pr.lehne[2]} ${pr.lehne[3]}" stroke="var(--fig-prop)" stroke-width="10" stroke-linecap="round"/>`;
 if(pr.rad)g+=`<g fill="none" stroke="var(--fig-prop)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M70 180H156M80 108L104 151L138 150M142 152L134 88M104 151V180"/><path d="M70 105H92" stroke-width="9"/><circle cx="142" cy="152" r="20"/><circle cx="104" cy="151" r="13" stroke-width="3"/></g>`;
 if(pr.rud)g+=`<g fill="none" stroke="var(--fig-prop)" stroke-width="6" stroke-linecap="round"><path d="M36 165H176M44 167V181M166 167V181"/><circle cx="182" cy="140" r="17"/></g>`;
 if(pr.acht)g+=`<path d="M100 183C70 172 22 174 22 183S70 194 100 183S178 172 178 183S130 194 100 183Z" fill="none" stroke="var(--gras)" stroke-width="3"/><circle cx="60" cy="183" r="4" fill="var(--fig-line)"/><circle cx="140" cy="183" r="4" fill="var(--fig-line)"/>`;
 if(pr.back)g+=`<path d="M56 146V84" stroke="var(--fig-prop)" stroke-width="9" stroke-linecap="round"/>`;
 if(pr.bar)g+=ex.pr.noFloor?`<path d="M30 ${pr.bar[1]}H174" stroke="var(--fig-line)" stroke-width="6" stroke-linecap="round"/>`:`<path d="M${pr.bar[0]} ${pr.bar[1]}V183" stroke="var(--fig-prop)" stroke-width="4"/><circle cx="${pr.bar[0]}" cy="${pr.bar[1]}" r="5" fill="var(--fig-line)"/>`;
 // ---------- Farben. Der abgewandte Arm und das abgewandte Bein sind dunkler
 const HAUT=['var(--m-haut2)','var(--m-haut)'],HEMD=['var(--m-hemd2)','var(--m-hemd)'],HOSE=['var(--m-hose2)','var(--m-hose)'],ROT=['var(--fig-on2)','var(--fig-on)'],SCH=['var(--m-schuh2)','var(--m-schuh)'],dk=' opacity=".13"',mo=' opacity=".86"';
 const wA=mann?1.06:.92,wB=mann?1:.97;
 // ---------- Fuß: Steht er auf dem Boden oder auf einer Kiste, liegt die Sohle flach auf. Bei gehobener Ferse bleiben die Zehen am Boden
 const flach=(a)=>BX*Math.sin(a*rad)+BY*Math.cos(a*rad)+2.8,stell=q=>{
  const[,kn,fo]=q,B=pr.box,auf=B&&fo[0]>B[0]-3&&fo[0]<B[0]+B[2]+3&&fo[1]<B[1]+2&&fo[1]>B[1]-17?B[1]:BO,hA=auf-fo[1];let a=Math.atan2(fo[1]-kn[1],fo[0]-kn[0])/rad-90;a=((a+180)%360+360)%360-180;
  if(pr.plate)return[-125];if(pr.noFloor||hA>17||hA<-3)return[a+(pr.box&&hA>17?4:14)];if(a<-62)return[a+4];if(a>125||a>62&&hA<8)return[174];
  const h=(hA-2.8)/Math.hypot(BX,BY),a1=hA<7.3?0:Math.asin(Math.min(1,h))/rad-Math.atan2(BY,BX)/rad,t=Math.min(1,Math.max(0,(a-35)/35)),b=a1+(Math.min(98,Math.max(74,a))-a1)*t*t*(3-2*t);
  if(t>0)fo[1]=auf-flach(b);return[b,b>3?-b:null]};
 const fuss=(q,n)=>{const[,,fo]=q,F=SCH[f?1:n];
  if(f){const r=n?1:-1;return`<g transform="translate(${n1(fo[0])} ${n1(fo[1])}) scale(${r} 1)"><path d="M-4.200-3.600C-5-.4-5.600 2.600-5.400 5.600H9.400C10.400 2.800 7.400 1 5.400-.6C4.600-1.400 4.300-2.500 4.200-3.600Z" fill="${F}"/><path d="M-5.500 4.700H9.700C10 6.200 9.300 7.100 8.200 7.100H-4.400C-5.400 7.100-5.900 6-5.500 4.700Z" fill="var(--m-sohle)"/></g>`}
  let[a,z]=q[3];if(pr.zeh&&(pr.zeh>1||n)){a=-26*(i%2?1-k:k);z=null}
  return`<g transform="translate(${n1(fo[0])} ${n1(fo[1])}) rotate(${n1(a)})">${z==null?`<path d="M-4.400-3.800C-5.400-.6-6.600 2.400-6.300 6H16.200C17.300 3.400 14.600 1.900 11.200 1.100C8 .3 5.200-1.200 4.200-3.800Z" fill="${F}"/><path d="M-6.400 5.200H16.500C16.900 6.400 16.300 7.200 15.200 7.200H-5.200C-6.200 7.200-6.600 6.300-6.400 5.200Z" fill="var(--m-sohle)"/>`:`<g transform="translate(${BX} ${BY}) rotate(${n1(z)})"><path d="M-2.800 0C-2.600-3.200 1-3.400 3-2.600C5.200-1.800 6.300-.4 5.900 2H-1.800Z" fill="${F}"/><path d="M-2 1H6.100C6.300 2.200 5.800 2.800 4.800 2.800H-.600Z" fill="var(--m-sohle)"/></g><path d="M-4.400-3.800C-5.400-.6-6.600 2.400-6.300 6H11C13.600 5.400 13.400 1.700 11.200 1.100C8 .3 5.200-1.200 4.200-3.800Z" fill="${F}"/><path d="M-6.400 5.200H12.400C12.200 6.500 11.600 7.200 10.500 7.200H-5.200C-6.200 7.200-6.600 6.300-6.400 5.200Z" fill="var(--m-sohle)"/>`}</g>`};
 if(!f)for(const q of legs)q.push(stell(q));
 // ---------- Bein
 const aB=SEI[ex.id]?.[2],aA=SEI[ex.id]?.[3];
 const bein=n=>{const[h,kn,fo]=legs[n],m=q=>M.has(q)&&(aB==null||aB===n),e=f?1:n,H=HAUT[e],S=HOSE[e],R=ROT[e],w=wB*(f?.86:1);let x='';
  x+=glied(kn,fo,...US,mann?H:S,'',w);
  if(mann)x+=glied(kn,fo,[[.72,3.900],[.86,3.8],[1,3.8]],[[.72,4.7],[.86,4],[1,4]],'var(--m-sohle)','',w);
  else x+=glied(kn,fo,[[.86,3.4],[1,3.2]],[[.86,3.5],[1,3.4]],H,'',w);
  x+=glied(h,kn,...OS,mann?H:S,'',w);
  if(mann)x+=glied(h,kn,mehr(bis(OS[0],.6),.9),mehr(bis(OS[1],.6),1.1),S,'',w);
  if(e&&!f)x+=glied(h,kn,[[.03,-8.2],[.2,-4.4],[.5,-3.2],[.8,-3.2],[1,-5]],[[.03,8.7],[.25,8.6],[.55,7.2],[.85,5.8],[1,5.4]],'#000',dk,w)+glied(kn,fo,[[.02,-5],[.2,-2.4],[.45,-1.800],[.75,-1.800],[1,-3.400]],[[.02,5.2],[.16,6.500],[.36,7.4],[.6,5.7],[.84,3.8],[1,3.700]],'#000',dk,w);
  if(m('quad'))x+=glied(h,kn,f?[[.12,6.6],[.35,7.6],[.65,7],[.88,4.8]]:[[.16,8.7],[.35,8.8],[.65,7.500],[.9,5.600]],f?[[.12,5.6],[.35,6.8],[.65,6],[.88,4.4]]:[[.16,-2],[.45,.4],[.75,.2],[.92,-2.600]],R,mo,w);
  if(m('hams'))x+=glied(h,kn,[[.14,-3],[.45,-.6],[.75,-.8],[.95,-2.6]],[[.14,8],[.3,8],[.6,6.500],[.95,5]],R,mo,w);
  if(m('inn'))x+=f?glied(h,kn,n?[[.06,-2],[.4,-1.500],[.8,-2]]:[[.06,7.8],[.35,8.2],[.8,6]],n?[[.06,7.600],[.35,7.800],[.8,5.600]]:[[.06,-2],[.4,-1.500],[.8,-2]],R,mo,w):glied(h,kn,[[.08,4],[.4,4.500],[.85,3]],[[.08,4],[.4,3.500],[.85,2.500]],R,mo,w);
  if(m('auss')&&f)x+=glied(h,kn,n?[[-.12,8.8],[.1,9.300],[.4,8.6]]:[[-.12,-3],[.1,-2],[.4,-4]],n?[[-.12,-3],[.1,-2],[.4,-4]]:[[-.12,9],[.1,9.500],[.4,8.6]],R,mo,w);
  if(m('wade'))x+=glied(kn,fo,f?[[.08,4.6],[.3,5.4],[.6,4]]:[[.1,-1.800],[.4,-.6],[.7,-.8]],f?[[.08,4.8],[.3,6],[.6,4.4]]:[[.1,5.4],[.34,6.700],[.55,5.6],[.72,4]],R,mo,w);
  if(m('schien'))x+=glied(kn,fo,[[.12,4.8],[.45,4.200],[.85,3.2]],[[.12,-1.500],[.45,-.8],[.85,-.6]],R,mo,w);
  return x+fuss(legs[n],n)};
 // ---------- Arm
 const boden=q=>!pr.noFloor&&q[1]>170;
 const hand2=n=>{const[,el,ha]=arms[n],w=Math.atan2(ha[1]-el[1],ha[0]-el[0])/rad,H=HAUT[f?1:n];if(boden(ha))return`<path d="M${n1(ha[0]-4.6)} ${n1(ha[1]-1)}C${n1(ha[0]-4.4)} ${n1(ha[1]-5.6)} ${n1(ha[0]+3)} ${n1(ha[1]-5)} ${n1(ha[0]+5)} ${n1(ha[1]-.4)}L${n1(ha[0]+8.400)} ${n1(ha[1]+2.200)}C${n1(ha[0]+9.400)} ${n1(ha[1]+4.600)} ${n1(ha[0]+7)} ${n1(ha[1]+4.900)} ${n1(ha[0]+5)} ${n1(ha[1]+4.900)}H${n1(ha[0]-3.400)}C${n1(ha[0]-5.600)} ${n1(ha[1]+4.900)} ${n1(ha[0]-5)} ${n1(ha[1]+1.500)} ${n1(ha[0]-4.6)} ${n1(ha[1]-1)}Z" fill="${H}"/>`;
  return`<g transform="translate(${n1(ha[0])} ${n1(ha[1])}) rotate(${n1(w)})"><path d="M-5-2.700C-2-4.400 3-4.600 5.300-2.400C6.800-.8 6.700 1.400 5.200 2.800C3 4.700-2 4.200-5 2.700Z" fill="${H}"/><path d="M-2.500-2.800C-.8-5.600 2-6 2.800-4.700C3.200-3.800 1.800-3.200.8-2.200Z" fill="${H}"/></g>`};
 const arm=n=>{const[a,el,ha]=arms[n],m=q=>M.has(q)&&(aA==null||aA===n),e=f?1:n,H=HAUT[e],R=ROT[e];let x=glied(el,ha,...UM,H,'',wA)+glied(a,el,...OA,H,'',wA);
  if(!o.mb)x+=glied(a,el,mehr(bis(OA[0],mann?.55:.42),.9),mehr(bis(OA[1],mann?.55:.42),.9),HEMD[e],'',wA);
  if(e&&!f)x+=glied(a,el,[[-.08,-4.600],[.2,-2.400],[.6,-1.800],[1,-3.600]],[[-.08,5],[.05,6.200],[.3,6.200],[.6,5],[1,4.100]],'#000',dk,wA);
  if(m('schu'))x+=glied(a,el,[[-.18,2.6],[-.02,5.9],[.2,6],[.44,2.4]],[[-.18,2.6],[-.02,6],[.2,6],[.44,2.4]],R,mo,wA);
  if(m('biz'))x+=glied(a,el,[[.32,3.6],[.5,5.4],[.75,5.200],[.95,3]],[[.32,-1],[.6,.6],[.95,-.6]],R,mo,wA);
  if(m('triz'))x+=glied(a,el,[[.24,-1],[.55,.4],[.95,-1]],[[.24,4],[.45,5.500],[.7,4.900],[.95,3.400]],R,mo,wA);
  if(m('griff'))x+=glied(el,ha,[[.06,3.200],[.25,4.400],[.7,3]],[[.06,3.200],[.25,4],[.7,2.8]],R,mo,wA);
  return x};
 const hand=arms[1][2],hand0=arms[0][2];
 if(pr.cable)g+=L([pr.cable,hand],'var(--fig-line)',2);
 if(pr.band)g+=pr.band==='feet'?L([legs[0][2],hand0],'var(--gras)',3)+L([legs[1][2],hand],'var(--gras)',3):L([pr.band,hand],'var(--gras)',3);
 // ---------- Kopf
 const kopf=()=>{const h=W[1]==='g'?'var(--m-grau)':'var(--m-haar)',G=x=>`<g transform="translate(${n1(head[0])} ${n1(head[1])}) rotate(${n1(ht/rad)})">${x}</g>`,HA='var(--m-haut)',HD='var(--m-haut2)';
  if(f){if(pr.hinten)return G(`${mann?'':`<circle cx="0" cy="-13.400" r="4.800" fill="${h}"/>`}<ellipse cx="-9.400" cy="1" rx="1.900" ry="2.800" fill="${HD}"/><ellipse cx="9.400" cy="1" rx="1.900" ry="2.800" fill="${HD}"/><path d="M-9.500-1C-9.500-8-6-12-0-12S9.500-8 9.500-1C9.500 5 6 10.500 0 10.500S-9.500 5-9.500-1Z" fill="${h}"/>`);
   return G(`${mann?'':`<circle cx="0" cy="-13.600" r="4.800" fill="${h}"/>`}<ellipse cx="-9.300" cy="1" rx="1.900" ry="2.800" fill="${HD}"/><ellipse cx="9.300" cy="1" rx="1.900" ry="2.800" fill="${HD}"/><path d="M-9.300-2C-9.300-8.500-5.500-12 0-12S9.300-8.500 9.300-2C9.300 5 5 11.200 0 11.200S-9.300 5-9.300-2Z" fill="${HA}"/><path d="${mann?'M-9.700-1.500C-10.800-9-6-13.600 .5-13.400C7-13.200 10.400-8.600 9.700-1.500C8.600-4 8.200-6 6-7.400C2-6.400-3-6.600-6.400-7.200C-8.200-5.600-9-3.600-9.700-1.500Z':'M-9.900 0C-11-9-6-13.400 0-13.400S11-9 9.900 0C9-3.600 6-6.600 1.500-8.400C-2-6.400-8-4.400-9.900 0Z'}" fill="${h}"/><ellipse cx="-3.700" cy=".4" rx="1.050" ry="1.350" fill="#2a2023"/><ellipse cx="3.700" cy=".4" rx="1.050" ry="1.350" fill="#2a2023"/><path d="M-5.300-2.600C-4.500-3.300-3.200-3.400-2.300-2.800M5.300-2.600C4.500-3.300 3.200-3.400 2.300-2.800" fill="none" stroke="${h}" stroke-width=".9" stroke-linecap="round"/><path d="M-2.700 5.600C-1.400 7 1.400 7 2.700 5.600" fill="none" stroke="#a5543f" stroke-width="1.100" stroke-linecap="round"/>`)}
  return G(`${mann?'':`<circle cx="-7.400" cy="-12.200" r="4.700" fill="${h}"/>`}<path d="M-4 9.500C-9.600 7.200-11.800 2.400-11.300-2.600C-10.500-9-5.400-12.300 .4-12.100C5.800-11.900 9.400-8.600 9.700-3.800C9.800-2.600 9.400-1.800 9.700-1L12 2.300C12.400 3.100 11.800 3.600 10.600 3.700C10.900 4.400 10.900 5 10.500 5.400C10.900 5.900 10.800 6.600 10.200 7C10.500 8.700 9.800 10.600 7.500 10.900C4.600 11.200 1.800 10.200 .2 9Z" fill="${HA}"/><path d="${mann?'M9.700-4.800C8.200-7.300 5.600-6.600 3.700-6.500C2.700-5 2.700-3 2.300-.6L.6-.4C.2-2.600-1.700-3-2.900-1.400C-4 .4-3.700 2.600-4.300 4.600C-5.600 7.400-8 7-9.300 5.200C-12.600 1.600-12.900-4.500-10.300-8.600C-7.500-12.800-2-14 2.700-13.400C7.200-12.800 10.400-9.400 9.700-4.800Z':'M9.900-4.600C7.600-8 3.600-7.200 1.300-4.700C-.3-3-1.700-2.300-4.300-1.500C-6.600-.7-7.600 2.600-8.800 5.600C-12.600 1.800-13-4.400-10.400-8.600C-7.600-13-2-14.100 2.800-13.400C7.400-12.700 10.400-9.200 9.900-4.600Z'}" fill="${h}"/><ellipse cx="-1.300" cy="1.300" rx="1.800" ry="2.600" fill="${HD}"/><ellipse cx="6.500" cy="-.7" rx="1" ry="1.300" fill="#2a2023"/><path d="M4.700-3.900C5.800-4.700 7.300-4.700 8.300-4" fill="none" stroke="${h}" stroke-width="1" stroke-linecap="round"/><path d="M10.200 5.700C9.600 6.500 8.700 6.800 7.800 6.500" fill="none" stroke="#a5543f" stroke-width=".9" stroke-linecap="round"/>`)};
 const hals=()=>{const a=f?[sh[0],sh[1]+hoch*.4]:kp(.98,.6),d=Math.max(.1,1-6/nk);return glied(a,[a[0]+(head[0]-a[0])*d,a[1]+(head[1]-a[1])*d],[[-.1,4.6],[.4,4.200],[1,4]],[[-.1,4.8],[.4,4.300],[1,4.200]],'var(--m-haut2)','',mann?1.1:.92)};
 // ---------- Rumpf
 const V=mann?[[-.15,4],[-.03,7.8],[.12,8.3],[.32,8.5],[.52,8.9],[.7,10],[.84,9.6],[.96,7],[1.06,3]]:[[-.15,4],[-.03,7.6],[.12,7.8],[.32,7.3],[.5,7.7],[.68,10.600],[.8,9.4],[.94,6.4],[1.05,3]],
  Hi=mann?[[-.15,5],[-.03,9.4],[.09,9.6],[.25,7.8],[.42,7.6],[.62,9],[.82,9.6],[.96,7],[1.06,3]]:[[-.15,5.4],[-.03,10],[.08,10.200],[.25,7.4],[.42,6.8],[.62,8],[.82,8.4],[.95,6.2],[1.05,3]];
 const rumpfS=()=>{let x=rumpf(V,Hi,HEMD[1])+rumpf([[.02,-3],[.3,-2.4],[.6,-2.6],[.96,-2]],[...Hi.filter(q=>q[0]>0&&q[0]<1)],'#000',dk)+rumpf(mehr(bis(V,.13),.3),mehr(bis(Hi,.13),.3),HOSE[1]);const R=ROT[1];
  if(M.has('bauch'))x+=rumpf([[.14,7.4],[.32,7.4],[.5,7.6],[.6,7.8]],[[.14,-.6],[.35,.2],[.6,-.8]],R,mo);
  if(M.has('seit'))x+=rumpf([[.12,3.6],[.35,4.200],[.6,4]],[[.12,3.6],[.35,4],[.6,4]],R,mo);
  if(M.has('brust'))x+=rumpf([[.6,8.4],[.7,9.5],[.82,8.800],[.94,5.800]],[[.6,-2.400],[.76,0],[.94,-.6]],R,mo);
  if(M.has('lat'))x+=rumpf([[.3,-3],[.6,.4],[.86,-.6]],[[.3,6.6],[.45,6.4],[.62,7.6],[.82,8.200],[.9,6.6]],R,mo);
  if(M.has('ruo'))x+=rumpf([[.56,-3],[.76,-.4],[.98,-1.600]],[[.56,6.8],[.7,8],[.84,8.4],[.98,5]],R,mo);
  if(M.has('ruu'))x+=rumpf([[.08,-3.400],[.3,-1.600],[.5,-3]],[[.08,8.600],[.25,6.800],[.5,6.8]],R,mo);
  if(M.has('wirb'))x+=rumpf([[.06,-4],[.5,-3.400],[1,-3]],[[.06,8.6],[.25,6.8],[.5,6.700],[.8,8.200],[1,4.400]],R,mo);
  return x};
 const h=-hoch/T,VW=mann?[[-.14,6],[-.04,12.6],[.1,12.6],[.36,11],[.62,13],[.8,15],[.92+h,15.2],[1+h,12],[1.05+h*.8,6.5],[1.08+h*.5,3.6]]:[[-.14,6],[-.04,13.400],[.08,13.2],[.36,9.8],[.6,12.2],[.8,13.4],[.92+h,14],[1+h,11.2],[1.04+h*.8,6],[1.07+h*.5,3.4]];
 const rumpfV=()=>{ // von vorne oder hinten
  const Z=(u,w)=>[p.hip[0]+(sh[0]-p.hip[0])*u+c*w,p.hip[1]+(sh[1]-p.hip[1])*u+s*w],W=VW,Q=(v,col,x)=>form([...je(v,q=>Z(q[0],q[1])),...je(v,q=>Z(q[0],-q[1])).reverse()],col,x);
  let x=(o.mb?Q(ab(W,.02),HAUT[1])+(mann?[-1,1].map(q=>`<path d="M${[Z(.66,q*1.4),Z(.6,q*5.5),Z(.66,q*10)].map(v=>v.map(n1).join(' ')).join('Q').replace(/Q([^Q]*)$/,' $1')}" fill="none" stroke="${HAUT[0]}" stroke-width="1.100" stroke-linecap="round"/>`).join(''):Q(mehr(ab(W,.56),.3),HEMD[1]))+`<ellipse cx="${n1(Z(.24,0)[0])}" cy="${n1(Z(.24,0)[1])}" rx="1" ry="1.500" fill="${HAUT[0]}"/>`:Q(W,HEMD[1]))+Q(mehr(bis(W,.13),.3),HOSE[1]);const R=ROT[1],E=(u,w,a,b)=>{const q=Z(u,w);return`<ellipse cx="${n1(q[0])}" cy="${n1(q[1])}" rx="${a}" ry="${b}" transform="rotate(${n1(p.t)} ${n1(q[0])} ${n1(q[1])})" fill="${R}"${mo}/>`};
  if(M.has('brust'))x+=E(.76,-6,5.600,4.600)+E(.76,6,5.600,4.600);
  if(M.has('bauch')||M.has('wirb'))x+=Q([[.16,4.4],[.4,4.800],[.62,4.600]],R,mo);
  if(M.has('seit'))x+=E(.36,-7.6,3,10)+E(.36,7.6,3,10);
  if(M.has('ruo')||M.has('nack'))x+=E(1.0+h,-7,5.400,2.400)+E(1.0+h,7,5.400,2.400);
  if(M.has('po')&&pr.hinten)x+=E(0,-6,5.600,5.600)+E(0,6,5.600,5.600);
  return x};
 // Maßband um Rumpf, Arm oder Bein, nur von vorne. o.mb = Stellen aus mass.js, BD = [Glied, Stelle 0 bis 1, halbe Breite, Bogen]
 const BD={br:[0,.76,0,2.6],ta:[0,.42,0,2.2],ba:[0,.24,0,2.6],hu:[0,-.06,15.8,3],ar:[1,.5,5.4,1.200],os:[2,.34,8,1.800],wa:[3,.3,6.300,1.500]};
 const gurt=(...L)=>L.filter(k=>o.mb?.includes(k)).map(k=>{const[t,u,b,q]=BD[k],[a,e]=t?t===1?[arms[1][0],arms[1][1]]:t===2?[legs[1][0],legs[1][1]]:[legs[1][1],legs[1][2]]:[p.hip,sh],w=b||(i=>VW[i-1][1]+(VW[i][1]-VW[i-1][1])*(u-VW[i-1][0])/(VW[i][0]-VW[i-1][0]))(VW.findIndex(x=>x[0]>u)),m=[a[0]+(e[0]-a[0])*u,a[1]+(e[1]-a[1])*u],r=Math.atan2(e[1]-a[1],e[0]-a[0])/rad+(t?-90:90),d=`M${-w-.6} 0Q0 ${2*q} ${w+.6} 0`,z=(f,s,x='')=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${s}"${x}/>`;return`<g class="mb" data-k="${k}" transform="translate(${n1(m[0])} ${n1(m[1])}) rotate(${n1(r)})">${z('var(--mbd2)',5.2)}${z('var(--mbd)',4)}<g transform="translate(0 -1)">${z('var(--mbd2)',1.900,' stroke-dasharray=".6 1.700"')}</g></g>`}).join('');
 const herz=q=>`<path transform="translate(${n1(q[0])} ${n1(q[1])})" d="M0 4.600C-6 .6-5.400-3.600-2.700-3.800C-1.200-3.900-.3-2.900 0-2C.3-2.900 1.200-3.900 2.700-3.800C5.400-3.600 6 .6 0 4.600Z" fill="var(--fig-on)" stroke="#fff" stroke-width="1.300" paint-order="stroke"/>`;
 const poS=()=>{let x='';if(M.has('po'))x+=rumpf([[-.16,-2.6],[-.02,-1.600],[.13,-3]],[[-.16,5.4],[-.03,9.4],[.07,9.500],[.16,8]],ROT[1],mo);if(M.has('huef'))x+=rumpf([[-.16,6.8],[-.02,8],[.14,7.200]],[[-.16,-1],[-.02,-1],[.14,-1]],ROT[1],mo);if(M.has('auss'))x+=rumpf([[-.12,4],[.02,4.600],[.14,3]],[[-.12,4],[.02,4.600],[.14,3]],ROT[1],mo);return x};
 if(f){g+=bein(0)+bein(1)+hals()+rumpfV()+gurt('br','ta','ba','hu')+arm(0)+arm(1)+gurt('ar','os','wa')+(M.has('herz')&&!pr.hinten?herz([p.hip[0]+(sh[0]-p.hip[0])*.74+5*c,p.hip[1]+(sh[1]-p.hip[1])*.74+5*s]):'')+kopf()}
 else g+=arm(0)+hand2(0)+bein(0)+hals()+rumpfS()+bein(1)+poS()+(M.has('herz')?herz(kp(.72,2.600)):'')+(M.has('nack')?rumpf([[.9,-1],[1.05,-.6],[1.14,-1]],[[.9,6],[1.05,5],[1.14,4]],ROT[1],mo):'')+kopf();
 if(pr.pad){const q=legs[1][2];g+=`<circle cx="${n1(q[0]+pr.pad[0])}" cy="${n1(q[1]+pr.pad[1])}" r="7" fill="var(--fig-iron)"/>`}
 if(pr.bandh)g+=L([hand0,hand],'var(--gras)',3);
 const fl=q=>`<rect x="${n1(q[0]-5)}" y="${n1(q[1]-14)}" width="10" height="24" rx="3" fill="var(--fig-wasser,#5aa7d6)"/><rect x="${n1(q[0]-2.5)}" y="${n1(q[1]-19)}" width="5" height="6" rx="1.5" fill="var(--fig-line)"/>`;
 if(pr.fl)g+=(f?fl(hand0):'')+fl(hand);
 const db=q=>`<path d="M${n1(q[0]-9)} ${n1(q[1])}h18" stroke="var(--fig-line)" stroke-width="4"/><rect x="${n1(q[0]-12)}" y="${n1(q[1]-7)}" width="7" height="14" rx="2" fill="var(--fig-iron)"/><rect x="${n1(q[0]+5)}" y="${n1(q[1]-7)}" width="7" height="14" rx="2" fill="var(--fig-iron)"/>`;
 const kb=q=>`<path d="M${n1(q[0]-6)} ${n1(q[1]+7)}V${n1(q[1])}a6 5 0 0112 0v7" fill="none" stroke="var(--fig-iron)" stroke-width="4"/><circle cx="${n1(q[0])}" cy="${n1(q[1]+16)}" r="11" fill="var(--fig-iron)"/>`;
 if(pr.kb)g+=kb(hand);
 if(pr.strap)g+=L([pr.strap,hand],'var(--fig-line)',3);
 if(pr.rope)g+=`<path d="M${n1(hand[0])} ${n1(hand[1])}C${k>.5?'150 -30 50 -30':'160 200 40 200'} ${n1(hand[0]-6)} ${n1(hand[1])}" fill="none" stroke="var(--gras)" stroke-width="2.500"/>`;
 if(pr.db&&f)g+=db(hand0);
 if(pr.db)g+=db(hand);
 if(pr.bb)g+=`<circle cx="${n1(hand[0])}" cy="${n1(hand[1])}" r="17" fill="var(--fig-iron)"/><circle cx="${n1(hand[0])}" cy="${n1(hand[1])}" r="5" fill="var(--fig-line)"/>`;
 if(pr.plate)g+=`<path d="M${n1(legs[1][2][0]-5.2)} ${n1(legs[1][2][1]-19.700)}l24 34" stroke="var(--fig-iron)" stroke-width="7" stroke-linecap="round"/>`;
 if(!f)g+=arm(1);
 g+=f?hand2(0)+hand2(1):hand2(1);
 if(pr.handle)g+=`<path d="M${n1(hand[0])} ${n1(hand[1]-8)}v16" stroke="var(--fig-iron)" stroke-width="5" stroke-linecap="round"/>`;
 if(o.ring){const[w,fa]=o.ring;if(!f&&(w==='ruecken'||w==='lende'))g+=L([0,.12,.25,.37,.5,.62,.75,.87,.98].map(u=>kp(u,-8.6)),fa,3.6);const mi=q=>[q[2][0]+4,Math.min(174,q[2][1]+2)],Z={knie:[legs[1][1]],knie0:[legs[0][1]],knies:[legs[0][1],legs[1][1]],hueft:[p.hip],lende:[kp(.2,-4)],ruecken:[kp(.55,-4)],schulter:f?[arms[0][0],arms[1][0]]:[sh],kopf:[head],ellb:[arms[1][1]],hand:[arms[1][2]],fuss:[mi(legs[1])],fuss0:[mi(legs[0])]}[w];for(const q of Z)g+=`<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${w==='knies'||f&&w==='schulter'?13:16}" fill="${fa}" fill-opacity=".16" stroke="${fa}" stroke-width="3.5"/>`}
 return vorn+um(g)}
// Wer vormacht: w oder m, mit g dahinter graue Haare
let wer=()=>'w';
// Haltung aus haltung.js: k = 0 falsch, k = 1 richtig, dazwischen wird ausgebessert
function haltung(id,k){const H=HAL[id],e=UEB[id],[w,p,,x={}]=H,r=x.r==null?e.a[1]:typeof x.r==='number'?e.a[x.r]:x.r;return draw({...e,f:x.f??e.f,tl:x.tl,pr:{...e.pr,...x.pr},a:[p,r],kn:x.kn?.map(v=>v+(1-v)*k),nk:x.nk&&k<1?x.nk+(19-x.nk)*k:0,hk:1-k},k,0,{ruhig:1,ring:[w,k>.5?'var(--gras)':'var(--bahn)']})}
const svg=(id,o={})=>`<svg class="fig ${o.c||''}" viewBox="0 -14 200 206" ${o.live?`data-fig="${id}"`:''} role="img" aria-label="Darstellung: ${UEB[id].n}">${draw(UEB[id],1)}</svg>`;
const calm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
// Einseitige Übungen zeigen die Seite, die gerade dran ist: Das Bild wird gespiegelt, wenn es von sich aus die andere zeigt. b = 1 bis -1, dazwischen dreht sich der Mensch um
const dreh=(x,b=1)=>b===1?x:`<g transform="translate(${n1(100-100*b)} 0) scale(${b.toFixed(3)} 1)">${x}</g>`,wie=(id,s)=>!s||s===SEI[id]?.[0]?1:-1;
// s = l, r oder w (abwechselnd, mindestens vier Sekunden je Seite). Liefert Seite und Drehung
function seite(ex,s,x){if(s!=='w')return[s,wie(ex.id,s)];const n=ex.a.length*Math.max(1,Math.round(4*(ex.sp||.75)/ex.a.length)),z=Math.floor(x/n),q=z%2?'r':'l',b=wie(ex.id,q),u=(x-z*n)/(ex.sp||.75)/.36;return[q,u<1&&z&&!calm?-b*Math.cos(Math.PI*u):b]}
const zeig=(id,s)=>{const q=s==='w'?'l':s;return dreh(draw(UEB[id],1),wie(id,q))};
// Maßband anlegen: die ganze Person mit allen Stellen oder ein Ausschnitt mit einer. Mitte und halbe Größe des Ausschnitts
const STEH={id:'mass',mu:'',f:1,a:[[100,100.4,0,[[69.5,101.5],[130.5,101.5]],[[87,176],[113,176]]]],pr:{}},RU=[100,82,32],BE=[107,138,38],AUS={br:RU,ar:[118,68,28],ta:RU,ba:RU,hu:RU,os:BE,wa:BE};
const mass=(k,t='')=>{const[x,y,r]=AUS[k]||[];return`<svg class="fig" viewBox="${k?`${x-r} ${y-r} ${2*r} ${2*r}`:'48 6 104 182'}" ${t?`role="img" aria-label="${t}"`:'aria-hidden="true"'}>${draw(STEH,1,0,{ruhig:1,mb:k?[k]:Object.keys(AUS)})}</svg>`};
let last=0;
function loop(t){if(t-last>32&&!document.hidden){last=t;for(const s of document.querySelectorAll('[data-fig]')){const ex=UEB[s.dataset.fig],sp=(ex.sp||.75)*(calm?.25:1),x=t/1000*sp,i=Math.floor(x),u=x-i,k=Math.min(1,Math.max(0,(u-.08)/.78)),[q,b]=seite(ex,s.dataset.seite,x);s.innerHTML=dreh(draw(ex,k*k*(3-2*k),i),b);if(s.dataset.seite==='w'&&s.q!==q){s.q=q;const B=s.parentNode.querySelector('.seb');if(B)B.innerHTML=AVO.seb(ex.id,q)}}}requestAnimationFrame(loop)}
if(typeof requestAnimationFrame!=='undefined')requestAnimationFrame(loop);
return{svg,draw,zeig,haltung,muskeln,mass,wer:f=>{wer=typeof f==='function'?f:()=>f}}})();
