// Avoki: die Avocado, die alles zeigt und erklärt. Die Übungen macht immer ein Mensch, sie steht als Trainerin daneben.
const AVO=(()=>{
// Mitte ist 0/0, die Füße stehen bei y = 54
const HAUT='#4c7d31',DUNKEL='#3a6224',FLEISCH='#b5d364',HELL='#e9f1b6',KERN='#8d5b34',ROT='#d63a28',TINTE='#2a2320';
const birne=(x,y0,y1)=>`M0 ${y0}C${.35*x} ${y0} ${.58*x} ${y0+8} ${.61*x} ${y0+19}C${.65*x} ${y0+31} ${x} ${y0+41} ${x} ${y1-29}C${x} ${y1-11} ${.58*x} ${y1} 0 ${y1}C${-.58*x} ${y1} ${-x} ${y1-11} ${-x} ${y1-29}C${-x} ${y0+41} ${-.65*x} ${y0+31} ${-.61*x} ${y0+19}C${-.58*x} ${y0+8} ${-.35*x} ${y0} 0 ${y0}Z`;
const li=(d,w,c=TINTE)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,zug=(a,b,c)=>li(`M${a}Q${b} ${c}`,5.2,DUNKEL);
const faust=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.300" fill="${HAUT}"/>`,band=(x,y,w)=>`<rect x="-3.600" y="-1.900" width="7.200" height="3.800" rx="1.300" fill="${ROT}" transform="translate(${x} ${y}) rotate(${w})"/>`;
const offen=(x,y,w=0)=>`<g transform="translate(${x} ${y}) rotate(${w})">${li('M-3.900 2.500V-2.600M-1.400 1V-5.600M1.400 1V-5.600M4 2V-3M-4 3L-7 .4',2.6,HAUT)}<ellipse cy="1.600" rx="5" ry="4.300" fill="${HAUT}"/></g>`;
// Arme aus Sicht des Betrachters: links, rechts
const LI=zug('-26 0','-41 5','-29 15')+faust(-28.5,15),RE=zug('26 0','41 5','29 15')+faust(28.5,15);
const ARM={
 steh:LI+RE,
 wink:LI+`<g class="wi">${zug('25 -3','39 -7','38 -23')}${band(38.3,-19.5,4)}${offen(38,-29,8)}</g>`,
 zeig:zug('-25 -3','-33 -4','-41 -13')+band(-37.7,-8.8,-45)+li('M-43-15.500L-50.500-22',3,HAUT)+faust(-42.5,-14.8)+RE,
 ok:LI+zug('25 0','42 3','37 -10')+band(38.4,-6.5,-14)+li('M36-14.500V-22',3.8,HAUT)+`<rect x="31.500" y="-17" width="10" height="8.500" rx="3.400" fill="${HAUT}"/>`,
 halt:zug('-25 -2','-41 0','-40 -15')+band(-40.2,-11,2)+offen(-40,-21,-4)+RE,
 jubel:zug('-24 -5','-39 -13','-35 -31')+band(-36,-27,12)+offen(-34.5,-37,-10)+zug('24 -5','39 -13','35 -31')+band(36,-27,-12)+offen(34.5,-37,10),
 denk:LI+li('M26 1Q36 7 29 11Q20 6 12.500-7',5.2,DUNKEL)+band(16.5,-1.2,-32)+faust(11,-10),
 ruhe:zug('-26 0','-36 7','-33 18')+faust(-32.6,20)+zug('26 0','36 7','33 18')+faust(32.6,20),
 koch:LI+zug('25 -2','40 -3','38 -15')+li('M38-12L40.500-36',3,'#c99a5b')+`<ellipse cx="41" cy="-41" rx="4.200" ry="6" fill="#c99a5b" transform="rotate(6 41 -41)"/>`+faust(38.3,-17),
 glas:LI+zug('25 -2','41 -2','38 -14')+`<path d="M32-34H45L43.500-17H33.500Z" fill="#d9eef9" opacity=".95"/><path d="M32.700-27H44.400L43.500-17H33.500Z" fill="#5aa7d6"/>`+faust(38.5,-15.5),
 plan:zug('-25 0','-40 6','-30 8')+`<g transform="rotate(-8 -33 2)"><rect x="-46" y="-14" width="21" height="27" rx="2.500" fill="#a9713f"/><rect x="-44" y="-10.500" width="17" height="21.500" rx="1" fill="#fff"/><rect x="-40" y="-16" width="9" height="5" rx="1.500" fill="#8c979f"/>${li('M-41.500-5H-35M-41.500 0H-31M-41.500 5H-33',1.6,'#9fb0bb')}${li('M-32.500-6.500L-31-5L-28.500-8',1.7,'#1f7a4a')}</g>`+faust(-28,9)+RE};
// Gesichter
const au=(b=0)=>`<g class="au">${[-6.6,6.6].map(x=>`<ellipse cx="${x}" cy="-25" rx="2.900" ry="3.500" fill="${TINTE}"/><circle cx="${x+1}" cy="${-26.4+b}" r="1.150" fill="#fff"/>`).join('')}</g>`,zu=(a,b)=>[-6.6,6.6].map(x=>li(`M${x-3} ${a}Q${x} ${b} ${x+3} ${a}`,2)).join('');
const GES={froh:au()+li('M-5-18.600Q0-13 5-18.600',2),
 lach:au()+'<path d="M-5.500-19.300H5.500Q4.600-12.400 0-12.400T-5.500-19.300Z" fill="#7d2b22"/><path d="M-3.200-14Q0-16.600 3.200-14Q1.800-12.400 0-12.400T-3.200-14Z" fill="#f08a78"/>',
 jubel:zu(-24.5,-28.8)+'<path d="M-6-20H6Q5-11.500 0-11.500T-6-20Z" fill="#7d2b22"/><path d="M-3.500-13.300Q0-16.300 3.500-13.300Q2-11.500 0-11.500T-3.500-13.300Z" fill="#f08a78"/>',
 ernst:au()+li('M-10.500-30.200L-4.600-31.600M10.500-30.200L4.600-31.600',1.7)+'<ellipse cy="-16.400" rx="2.500" ry="2.800" fill="#7d2b22"/>',
 denk:au(-.6)+li('M4-31.500Q7-33.600 10-31.800',1.6)+li('M-3.500-16.500Q-.5-18 3-16.800',1.9),
 schlaf:zu(-25.5,-22)+li('M-2.500-17Q0-15.200 2.500-17',1.9)+`<g font-family="BC,sans-serif" font-weight="700" fill="${HAUT}"><text x="31" y="-33" font-size="13">z</text><text x="39" y="-43" font-size="10">z</text></g>`};
const ZUM={wink:'lach',halt:'ernst',jubel:'jubel',denk:'denk',ruhe:'schlaf'};
const STIRN=`<path d="M-18.300-41.500Q0-34.500 18.300-41.500L18.900-35.600Q0-28.600-18.900-35.600Z" fill="${ROT}"/>${li('M-18.600-38.200Q0-31.400 18.600-38.200',1.5,'#fff')}<path d="M18-40L25.500-43.500L24-38.500L27-35L18.500-37Z" fill="#b32c1d"/>`,HAUBE=`<path d="M-15-40C-24-44-22-57-11-55C-8-62 8-62 11-55C22-57 24-44 15-40V-35.500Q0-31-15-35.500Z" fill="#fff" stroke="#d9d4cf"/>${li('M-15-40.500Q0-36.500 15-40.500',1.2,'#d9d4cf')}`;
const PFEIFE=li('M-17.500-13Q-9-4 0-3.500Q9-4 17.500-13',1.7,ROT)+`<circle cy="0" r="4" fill="${ROT}"/><path d="M0-4H8.500V-.2H3Z" fill="${ROT}"/><circle r="1.500" fill="#fff"/>`;
const WANGEN='<circle cx="-11.300" cy="-19.300" r="2.500" fill="#f0a08a" opacity=".85"/><circle cx="11.300" cy="-19.300" r="2.500" fill="#f0a08a" opacity=".85"/>',KOERPER=`<path d="${birne(31.5,-50,38)}" fill="${HAUT}"/><path d="M8-48.500C15-45 18.300-38 19.200-31C20.500-19 31.500-9 31.500 9C31.500 27 18.300 38 0 38C14 34 25.500 26 25.500 9C25.500-6 15.500-15 14.500-29C14-37 12-44 8-48.500Z" fill="${DUNKEL}" opacity=".55"/><path d="${birne(27,-45.8,33.8)}" fill="${FLEISCH}"/><path d="${birne(23.5,-42.5,30.5)}" fill="${HELL}"/>`,
 STEIN=`<circle cy="14" r="12" fill="${KERN}"/><path d="M9.200 6.300A12 12 0 0 1-7.100 23.700A13.300 13.300 0 0 0 9.200 6.300Z" fill="#6f4425"/><ellipse cx="-4.300" cy="9.200" rx="3.700" ry="2.300" fill="#bd8a5c" transform="rotate(-38 -4.300 9.200)"/>`;
const BEINE=li('M-9.500 34V46M9.500 34V46',5.4,DUNKEL)+[-1,1].map(q=>`<g transform="translate(${q*9.5} 47) scale(${q} 1)"><path d="M-4-3C-5 0-5.300 3-5 5.500H11C12 2.500 9 .8 6.500-.5C5-1.400 4.300-2.300 4-3Z" fill="var(--schuh,${ROT})"/><path d="M-5.100 4.500H11.300C11.500 6.200 10.800 7 9.700 7H-4C-5 7-5.500 6-5.100 4.500Z" fill="var(--sohle,#fff)"/></g>`).join('');
// dx: so weit schaut sie zur Seite
const bild=(p='wink',g,dx=0)=>`<g class="leib">${BEINE}${KOERPER}${STEIN}${p==='koch'?HAUBE:STIRN}<g transform="translate(${dx} 0)">${WANGEN}${GES[g||ZUM[p]||'froh']}</g>${p==='koch'||p==='ruhe'?'':PFEIFE}${ARM[p]}</g>`;
const svg=(p,o={})=>`<svg class="avo ${o.c||''}" viewBox="-54 -62 108 118" aria-hidden="true"><ellipse cy="54" rx="27" ry="3.200" fill="#0000001c"/>${bild(p,o.g)}</svg>`;
// Nur das Gesicht, für Knöpfe
const kopf=(g='froh')=>`<svg class="avk" viewBox="-29 -57 58 58" aria-hidden="true">${KOERPER}${STIRN}${WANGEN}${GES[g]}</svg>`;

// ---------- Sprechblasen. Seite: li (Avoki links), un (die Blase ist unter ihr), ob (die Blase hängt unter einer Szene), ueber (die Blase ist über ihr). Ohne Pose steht sie schon da
const sagt=(p,h,o={})=>`<div class="avs ${o.s||'li'} ${o.c||''}">${p?svg(p,{g:o.g}):''}<div class="blase">${h}</div></div>`;

// ---------- Trainerszene: Mensch links, Avoki rechts daneben
const GR=.8,steht=(p,g)=>`<g transform="translate(233 ${(183-54*GR).toFixed(1)}) scale(${GR})">${bild(p,g,-2.4)}</g>`,rahmen=(mensch,avo,t,x='')=>`<svg class="fig szene" viewBox="0 -14 270 206" role="img" aria-label="${t}" ${x}><path d="M196 183H266" stroke="var(--fig-line)" stroke-width="2"/><ellipse cx="233" cy="184" rx="27" ry="3.500" fill="var(--fig-sh)"/>${mensch}<g class="tr">${avo}</g></svg>`;
// Welche Seite dran ist, sagt eine kleine Blase über Avoki. s = l, r oder w (abwechselnd)
const seb=(id,s)=>{const L=seiteZ(id,s),h=L.length*15+9,y=93-h;return`<rect x="194.500" y="${y}" width="75" height="${h}" rx="9" fill="var(--hellg)"/><path d="M226 ${y+h-1}L233 ${y+h+7}L240 ${y+h-1}Z" fill="var(--hellg)"/>${L.map((z,i)=>`<text x="233" y="${y+17+i*15}">${z}</text>`).join('')}`};
const szene=(id,p='zeig',s='')=>{if(!SEI[id])s='';return rahmen(`<g data-fig="${id}"${s?` data-seite="${s}"`:''}>${FIG.zeig(id,s)}</g>${s?`<g class="seb">${seb(id,s==='w'?'l':s)}</g>`:''}`,steht(p),`${UEB[id].n}${s==='l'||s==='r'?', '+seiteT(id,s):''}: So sieht die Bewegung aus. Avoki steht daneben.`)};
// Ausbessern: erst der Fehler, dann bessert der Mensch die Haltung aus. Antippen hält ein Bild fest
const FAL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',RI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const besser=id=>!HAL[id]?'':`<div class="bes" data-bes="${id}"><div class="fbig">${rahmen(`<g class="me">${FIG.haltung(id,0)}</g>`,steht('halt'),`${UEB[id].n}: zuerst der Fehler, dann die richtige Haltung`)}</div><div class="avs ob"><div class="blase"><button class="fa" data-a="bes" data-v="0" aria-pressed="true">${FAL}<span><b>Falsch:</b> ${UEB[id].x}</span></button><button class="ri" data-a="bes" data-v="1" aria-pressed="false">${RI}<span><b>Richtig:</b> ${HAL[id][2]}</span></button></div></div></div>`;
const calm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
// Ablauf in Sekunden: Fehler zeigen, ausbessern, richtig zeigen, zurück
const Z=[2.6,.9,3.2,.5],GANZ=Z.reduce((a,b)=>a+b);
function stand(t){if(t<Z[0])return 0;t-=Z[0];if(t<Z[1]){const k=t/Z[1];return k*k*(3-2*k)}t-=Z[1];if(t<Z[2])return 1;const k=1-(t-Z[2])/Z[3];return k*k*(3-2*k)}
function male(b,t){const h=b.dataset.halt;b.t0??=t;const k=h!=null?+h:calm?1:stand((t-b.t0)/1000%GANZ);if(b.k===k)return;b.k=k;b.querySelector('.me').innerHTML=FIG.haltung(b.dataset.bes,k);const r=k>.5;if(b.r===r)return;b.r=r;b.classList.toggle('gut',r);b.querySelector('.tr').innerHTML=steht(r?'ok':'halt');b.querySelector('.fa').setAttribute('aria-pressed',!r);b.querySelector('.ri').setAttribute('aria-pressed',r)}
if(typeof requestAnimationFrame!=='undefined'){let l=0;const lauf=t=>{if(t-l>32&&!document.hidden){l=t;for(const b of document.querySelectorAll('[data-bes]'))male(b,t)}requestAnimationFrame(lauf)};requestAnimationFrame(lauf)}
const A={bes(v,el){const b=el.closest('[data-bes]');if(b.dataset.halt===v){delete b.dataset.halt;b.t0=performance.now()-(v==='1'?(Z[0]+Z[1])*1000:0)}else b.dataset.halt=v}};

return{svg,bild,kopf,sagt,szene,seb,besser,A,POSEN:Object.keys(ARM)}})();
