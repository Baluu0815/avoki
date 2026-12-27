// Planlogik: aus dem Profil wird eine Trainingswoche und ein Ernährungsziel.
const PLAN=(()=>{
const KN={bal:'Kraft und Balance',geh:'Gehen',lauf:'Laufen',kraft:'Kraft',cali:'Calisthenics',hiit:'HIIT',ath:'Athletik',mob:'Beweglichkeit'};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const key=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const wd=(d=new Date())=>(d.getDay()+6)%7;
const monday=(d=new Date())=>key(new Date(d.getFullYear(),d.getMonth(),d.getDate()-wd(d)));
const bmi=p=>p.kg/(p.cm/100)**2;
// ---------- Wer braucht was
// sanft: vorsichtig starten · alltag: Übungen am Stuhl und an der Küchenzeile sind sinnvoll
const gentle=p=>!!(p.health||p.uns||p.boden||bmi(p)>=32||bmi(p)<17.5||p.age>=75||(p.age>=65&&!(p.akt>=2&&p.push>=2)));
const alltag=p=>gentle(p)||p.age>=60||p.goal==='alltag';
const kLevel=p=>clamp(Math.round((p.push+p.akt)/2)-(gentle(p)?1:0),0,3);
// Gleichgewicht an mindestens drei Tagen (WHO, ab 65 oder bei Unsicherheit)
const braucht=p=>p.age>=65||!!p.uns||p.goal==='alltag';
const darf=(k,p)=>k==='lauf'?!p.uns&&!p.preg&&p.stuhl!==0:k==='hiit'?!p.health&&!p.preg&&!p.uns&&p.age<70:k==='ath'?!gentle(p)&&!p.preg&&p.age<60&&!(p.limits||[]).includes('knie'):k==='cali'?!p.boden&&!p.preg&&p.age<75:true;
const ERSATZ={lauf:'geh',hiit:'geh',ath:'kraft',cali:'kraft'};
const arten=p=>{const t=[...new Set((p.types||[]).map(k=>darf(k,p)?k:ERSATZ[k]||'mob'))];return t.length?t:['geh','mob']};
// Vorschlag für die Trainingsarten, damit die meisten nur weiter tippen müssen
function vorschlag(p){
 const g=p.goal,alt=p.age>=65||p.uns||p.boden,schwer=bmi(p)>=32||p.age>=60||p.limits?.includes('knie');
 if(g==='alltag')return['bal','geh','mob'];
 if(g==='sport')return darf('ath',p)?['ath','kraft','lauf','mob']:['kraft','lauf','mob'];
 if(g==='muskeln')return alt?['kraft','bal','geh']:['kraft','mob'];
 if(g==='beweglich')return alt?['mob','bal']:['mob','kraft'];
 if(alt)return['bal','geh','mob'];
 if(schwer)return['geh','kraft','mob'];
 return['lauf','kraft','mob']}
const WG={abnehmen:{lauf:3,geh:3,kraft:3,cali:2.4,hiit:2,mob:1,bal:2.2,ath:1.5},muskeln:{kraft:4,cali:3.4,lauf:1,geh:1,hiit:1,mob:1,bal:1.6,ath:1.5},ausdauer:{lauf:5,geh:4,hiit:1.2,kraft:1.6,cali:1.5,mob:1,bal:1.4,ath:1.2},gesund:{lauf:2.4,geh:2.4,kraft:2.4,cali:2.2,mob:1.6,hiit:1.2,bal:2.5,ath:1},beweglich:{mob:4,cali:1.6,kraft:1.6,lauf:1.5,geh:1.5,hiit:.8,bal:2,ath:.8},alltag:{bal:4,geh:2.6,kraft:2,mob:1.4,lauf:1.4,cali:1.2,hiit:.5,ath:.5},sport:{ath:3,kraft:3,lauf:2.4,cali:2,hiit:1.6,mob:1.2,geh:.8,bal:1}};
const STR=['kraft','cali','bal','ath'],HART=['hiit','ath','cali','kraft','lauf'];
// Trainingsort: Studio nur für Arten, die Geräte nutzen
const ORTE=['kraft','cali','hiit','ath'];
const ortAm=(p,day,k)=>!ORTE.includes(k)?'':p.ort==='gym'||(p.ort==='mix'&&(p.gymd||[]).includes(day))?'gym':'heim';
const at=(p,ort)=>({...p,gear:ort==='gym'?['gym']:(p.gear||[]).filter(g=>g!=='gym')});
// Einheiten auf Trainingsarten verteilen (Sainte-Laguë), danach harte Tage trennen
function kinds(p){
 const n=p.days.length,t=arten(p),W=WG[p.goal]||WG.gesund,c={};t.forEach(k=>c[k]=0);
 [...t].sort((a,b)=>W[b]-W[a]).slice(0,n).forEach(k=>c[k]=1);
 let used=Object.values(c).reduce((a,b)=>a+b,0);
 while(used<n){const k=t.reduce((a,b)=>W[b]/(2*c[b]+1)>W[a]/(2*c[a]+1)?b:a);c[k]++;used++}
 // Obergrenze für anstrengende Tage
 const lv=kLevel(p),cap=[4,4,5,6][Math.max(lv,gentle(p)?0:p.akt)],max={hiit:lv>1?2:1,ath:lv>2?3:2,bal:4};let extra=0;
 for(const k in max)while((c[k]||0)>max[k]){c[k]--;extra++}
 const zahl=()=>HART.reduce((a,k)=>a+(c[k]||0),0);let hard=zahl();
 while(hard>cap){const k=HART.filter(k=>c[k]>0).sort((a,b)=>c[b]-c[a])[0];c[k]--;hard--;extra++}
 while(extra&&hard<cap){const k=['lauf','kraft','cali'].find(k=>c[k]>0);if(!k)break;c[k]++;hard++;extra--}
 if(extra){const k=t.includes('geh')&&extra>1?'geh':'mob';c[k]=(c[k]||0)+Math.ceil(extra/2);c.mob=(c.mob||0)+Math.floor(extra/2)}
 const L=[];for(const k in c)for(let i=0;i<c[k];i++)L.push(k);
 // beste Reihenfolge suchen
 const D=[...p.days].sort((a,b)=>a-b),str=k=>STR.includes(k),ruhig=k=>k==='mob'||k==='geh';let best=null,bs=1e9;
 const score=o=>{let s=0;for(let i=0;i<o.length;i++){const j=(i+1)%o.length,gap=(D[j]-D[i]+7)%7||7,a=o[i],b=o[j];
  if(o.length>1&&gap===1){if(a===b&&a!=='mob')s+=a==='geh'?1.5:6;else if(str(a)&&str(b))s+=5;if(a==='hiit'&&!ruhig(b)||b==='hiit'&&!ruhig(a))s+=2;if(a==='mob'&&b==='mob')s+=3}
  if((a==='lauf'||a==='geh')&&D[i]>=5)s-=.5;
  if(p.ort==='mix'){const g=(p.gymd||[]).includes(D[i]);if(g)s+=a==='kraft'?-4:ORTE.includes(a)?-1.5:1}}return s};
 const go=(a,r)=>{if(!r.length){const s=score(a);if(s<bs){bs=s;best=a}return}const u=new Set();r.forEach((k,i)=>{if(u.has(k))return;u.add(k);go([...a,k],r.filter((_,j)=>j!==i))})};
 go([],L);return D.map((d,i)=>({day:d,kind:best[i]}))}
const ok=(e,p)=>!e.no.some(x=>p.limits.includes(x))
 &&!(e.b&&(p.boden||p.preg))
 &&!(e.j&&(gentle(p)||p.age>=60||bmi(p)>=30||p.preg))
 &&!(e.lt&&(bmi(p)>=32||p.age>=70||p.preg))
 &&!(p.preg&&e.m==='core'&&e.d>0)
 &&!(e.al&&!alltag(p));
const GYM=['gym','kh','kb','lh','stange','ball'];
const mit=(e,p)=>e.g.split('|').filter(g=>g&&(p.gear.includes(g)||(p.gear.includes('gym')&&GYM.includes(g))));
const has=(e,p)=>!e.g||mit(e,p).length>0;
// Gewichte, die für eine Übung zu Hause liegen (leer = frei wählbar)
const gewichte=(e,p)=>p.gear.includes('gym')?[]:[...new Set(mit(e,p).flatMap(g=>p.wt?.[g]||[]))].sort((a,b)=>a-b);
const pool=(p,f)=>Object.values(UEB).filter(e=>ok(e,p)&&has(e,p)&&f(e));
const tausch=(e,p,used)=>{const n=p.swap?.[e.id],x=n&&UEB[n];return x&&!used.has(n)&&ok(x,p)&&has(x,p)?x:e};
function pick(p,pat,kind,cap,v,used,erst=true){
 const cal=e=>(kind!=='cali'||!e.g||e.g==='stange')&&(erst||e.id!=='kreuzheben');
 let c=pool(p,e=>e.m===pat&&e.d<=cap+.01&&!used.has(e.id)&&cal(e));
 if(!c.length)c=pool(p,e=>e.m===pat&&e.d<=cap+1&&!used.has(e.id)&&cal(e));
 if(!c.length)return null;
 const gym=p.gear.includes('gym');
 if(kind==='kraft'){const G=c.filter(e=>e.g);if(G.length>1)c=G}
 const sc=e=>e.d*2+(kind==='kraft'&&e.g?3+(e.g==='gym'||e.g==='lh'?1:0)+(gym&&cap<1&&e.g==='gym'?2:0):0)+(e.g==='stange'?1.5:0)-(e.al&&!p.boden&&!p.uns?1:0)-(e.id==='tuerrud'&&kind==='cali'&&!p.boden?1:0);
 c.sort((a,b)=>sc(b)-sc(a));
 const top=c.filter((e,i)=>sc(e)>=sc(c[0])-(i<3?4:2.6));
 return top[v%top.length]}
const alt=(p,id)=>{const e=UEB[id];const pats={push:['push','pushv'],pushv:['pushv','push'],pull:['pull','pullv'],pullv:['pullv','pull'],squat:['squat','lunge','bein'],lunge:['lunge','squat','bein'],bein:['bein','lunge','hinge'],sprung:['sprung','cardio']}[e.m]||[e.m];return pool(p,x=>pats.includes(x.m)&&x.id!==id&&(!['mob','bal'].includes(e.m)||x.u===e.u)&&x.d<=kLevel(p)+1).sort((a,b)=>(pats.indexOf(a.m)-pats.indexOf(b.m))||a.d-b.d)};
const FULL=[['squat','push','hinge','pull','core','lunge','pushv','pullv','calf'],['lunge','pullv','pushv','hinge','core','push','pull','squat','arms'],['hinge','push','pull','squat','core','pushv','lunge','arms','calf']];
const SANFT=[['squat','push','hinge','pull','core','bein','pushv','calf','arms'],['squat','pull','bein','push','core','hinge','arms','calf'],['hinge','push','squat','pullv','pull','core','bein','calf','pushv']];
const UP=[['push','pull','pushv','pullv','arms','core'],['pullv','pushv','pull','push','core','arms']],LO=[['squat','hinge','lunge','core','calf','hinge'],['lunge','hinge','squat','core','hinge','calf']];
const erste=(p,L,n)=>L.filter(i=>ok(UEB[i],p)&&has(UEB[i],p)).slice(0,n);
const W0=(p,run)=>{if(!run&&p.gear.includes('gym'))return[{id:'rad',s:180},...erste(p,['schulterkreis','rumpfdreh'],2).map(id=>({id,s:40}))];
 const c=run?['beinpendel','schulterkreis','marsch']:p.boden||p.preg?['marsch','rumpfdreh','schulterkreis']:['marsch','schulterkreis','katzekuh','brustdreh','beinpendel'];return erste(p,c,run?2:3).map(id=>({id,s:40}))};
const CD={lauf:['wadendehn','hueftbeuger','liegevier','hueftstand','posit'],geh:['wadendehn','hueftstand','beinsitz'],kraft:['hueftbeuger','liegevier','kind','kobra','hueftstand','brustwand','beinsitz'],cali:['kobra','hueftbeuger','kind','liegevier','brustwand'],hiit:['wadendehn','hueftbeuger','liegevier','hueftstand','beinsitz'],ath:['hueftbeuger','quad','wadendehn','liegevier'],bal:['beinsitz','brustwand','seitneig','atem','posit']};
const cool=(p,k)=>{const L=p.boden||p.preg||p.age>=70?CD[k].filter(i=>!UEB[i].b):CD[k];return erste(p,L,2).map(id=>({id,s:30}))};
const est=b=>(b||[]).reduce((a,x)=>a+x.s*(UEB[x.id].side?2:1)+5,0);
// ---------- Gleichgewicht: vom Festhalten zum freien Stehen (0 beide Hände, 1 eine Hand, 2 Fingerspitzen, 3 frei)
const halt=(p,step,adj=0)=>{const st=(p.uns||p.stuhl===0?0:p.age>=75||p.stuhl===1?1:2)+Math.floor(step/3)+Math.round(adj);return clamp(st,0,p.uns&&step<12?2:3)};
const BAL=[['gewicht','tandem','seitgeh'],['tandem','einbein','seitgeh'],['einbein','fersezeh','tandem','zehengang'],['fersezeh','einbein','achter','zehengang']];
// h:1 lässt alle Stufen zu, h:2 höchstens eine Hand (beim Gehen und mit einer Hand am Kopf)
const hl=(e,h)=>e.h?Math.max(h,e.h-1):undefined;
// Halten beginnt kurz, Übungen in Bewegung brauchen mindestens 20 Sekunden
const balSek=(id,h,step)=>Math.max(/^(gewicht|achter|seitgeh|fersezeh|zehengang)$/.test(id)?20:10,Math.round(clamp(10+h*5+Math.min(step,8)*1.25,10,30)/5)*5);
const kurzBal=(p,step,v,adj)=>{if(!braucht(p))return[];const h=halt(p,step,adj),L=BAL[h].filter(i=>ok(UEB[i],p));return[0,1].map(i=>L[(v+i)%L.length]).map(id=>({id,s:balSek(id,h,step),halt:hl(UEB[id],h)}))};
function strength(p,kind,step,adj,v,total){
 const wk=step%4,deload=wk===3,lv=kLevel(p),cap=clamp(lv+adj+Math.floor(step/4)*.5,0,3),sanft=gentle(p);
 const split=total>=4&&lv>=1&&!sanft;const list=split?(v%2?LO[(v>>1)%2]:UP[(v>>1)%2]):sanft?SANFT[v%3]:FULL[v%3];
 const rest=p.mins<=20?30:p.goal==='muskeln'||p.goal==='sport'?75:p.goal==='abnehmen'?40:55,warm=W0(p),cd=cool(p,kind);
 let bud=p.mins*60-est(warm)-est(cd);const sets=clamp((p.mins<=20?2:3)+(p.mins>=50&&lv>1?1:0)+(wk===2&&lv>0&&p.mins>=40?1:0)-(deload?1:0)-(sanft&&step<2?1:0),2,5);
 const used=new Set(),main=[];
 for(const pat of list){let e=pick(p,pat,kind,cap,v+Math.floor(step/4),used,v===0);if(!e)continue;e=tausch(e,p,used);
  const lo=p.goal==='muskeln'?8:p.goal==='sport'?6:10,hard=e.d>=cap&&e.d>0,x={id:e.id,sets,rest};
  if(e.u==='s')x.s=clamp(20+lv*8+wk*5+Math.round(adj)*5,15,75);else x.r=clamp(lo+(hard?0:3)+Math.min(wk,2)*2-(e.d>cap?4:0)+(deload?-2:0)+(e.side?-2:0)-(sanft&&step<2?2:0)+(['schnee','bauchzug','bandrudern'].includes(e.id)?2:0)-(['negklimm','klimmzug','nordic','pistol','archer'].includes(e.id)?6:0),3,20);
  if(x.r&&e.id==='kreuzheben')x.r=Math.min(x.r,8);
  const t=sets*((x.s||x.r*3.2)*(e.side?2:1)+rest);if(main.length>=3&&t>bud*1.1)break;bud-=t;used.add(e.id);main.push(x);if(main.length>=8||(bud<60&&main.length>=3))break}
 const nm=split?(v%2?'Unterkörper':'Oberkörper'):'Ganzkörper';
 return{title:kind==='cali'?`Calisthenics ${nm}`:`Kraft ${nm}`,main,warm,cool:cd}}
// Kraft und Balance für den Alltag. Aufbau angelehnt an das Otago-Programm: Kraft im Stehen und am Stuhl, dann Gleichgewicht
const ALLT=[['aufstehen','wandlieg','beinseit','tuerrud','waden','schulterblatt'],['aufstehen','schulterblatt','fersepo','flaschendruck','zehen','beinhinten'],['aufstehen','wandlieg','kniestreck','tuerrud','beinseit','flaschencurl']];
function balance(p,step,adj,v){
 const sitz=p.stuhl===0,h=halt(p,step,adj),wk=step%4;
 const warm=erste(p,sitz?(v%2?['sitzboxen','rumpfdreh','fusskreis','schulterkreis']:['sitzmarsch','schulterkreis','rumpfdreh','fusskreis']):['marsch','rumpfdreh','schulterkreis','fusskreis'],p.mins<=15?2:3).map(id=>({id,s:40}));
 const cd=erste(p,[['beinsitz','brustwand'],['posit','seitneig'],['wadendehn','atem']][v%3].concat('seitneig','atem'),2).map(id=>({id,s:30}));
 let bud=p.mins*60-est(warm)-est(cd);const used=new Set(),kr=[],ba=[];
 const st=clamp(Math.floor(step/2)+Math.round(adj)+(p.akt>1?1:0),0,6),sets=p.mins<=15||(st<1&&p.mins<30)?1:st>4&&p.mins>=30?3:2,r=clamp(8+st*1.5-(wk===3?2:0),6,15);
 const nb=p.mins<=15?2:3,rest=25,L=BAL[h].filter(i=>ok(UEB[i],p));
 for(let i=0;i<nb&&i<L.length;i++){const e=UEB[L[(v+i)%L.length]],x={id:e.id,sets:sets>1?2:1,rest:20,s:balSek(e.id,h,step),halt:hl(e,h)};ba.push(x);bud-=x.sets*(x.s*(e.side?2:1)+x.rest)}
 for(const id of ALLT[v%3]){let e=UEB[id];if(!ok(e,p)){e=alt(p,id).find(y=>!used.has(y.id));if(!e)continue}e=tausch(e,p,used);if(used.has(e.id))continue;
  const x={id:e.id,sets,rest,halt:hl(e,Math.min(h,1+(h>2?1:0)))};if(e.u==='s')x.s=20;else x.r=Math.round(e.side?Math.max(6,r-2):r);
  const t=sets*((x.s||x.r*4.5)*(e.side?2:1)+rest);if(kr.length>=3&&t>bud*1.1)break;bud-=t;used.add(e.id);kr.push(x)}
 // Bleibt viel Zeit übrig, gibt es für die ersten Übungen einen zweiten Satz
 if(sets===1&&p.mins>15)for(const x of kr){const t=(x.s||x.r*4.5)*(UEB[x.id].side?2:1)+x.rest;if(bud-t<p.mins*8)break;x.sets=2;bud-=t}
 return{title:'Kraft und Balance',main:[...kr,...ba],warm,cool:cd,halt:h}}
function hiit(p,step,adj,v){
 const lv=kLevel(p),low=lv===0||bmi(p)>=30||p.age>=60||p.limits.includes('knie'),wk=step%4,on=clamp(20+lv*5+wk*3+adj*4,20,45),off=clamp(40-lv*7-adj*3,15,45);
 let c=pool(p,e=>((e.m==='cardio'&&e.g!=='gym'&&!e.id.startsWith('sitz'))||['kniebeuge','stuhl','plank','bruecke','knielieg','tischplank','schraeglieg','aufstehen'].includes(e.id))&&e.d<=lv+.5&&(!low||e.low||e.m!=='cardio'));
 if(!low&&lv>0&&mit(UEB.swing,p).length&&ok(UEB.swing,p))c.push(UEB.swing);
 c=c.sort((a,b)=>((b.m==='cardio')+(b.g?2:0))-((a.m==='cardio')+(a.g?2:0))||b.d-a.d);const n=Math.min(p.mins<=20?5:6,c.length);const rot=c.slice(v%2).concat(c.slice(0,v%2)).slice(0,n);
 const warm=W0(p),cd=cool(p,'hiit'),bud=p.mins*60-est(warm)-est(cd);const rounds=clamp(Math.floor(bud/(n*(on+off)+45)),1,lv===0?3:4);
 return{title:low?'HIIT ohne Sprünge':'HIIT-Zirkel',warm,cool:cd,rounds,main:rot.map(e=>({id:e.id,s:Math.round(on),rest:Math.round(off)}))}}
// Athletik: Sprünge zuerst und ausgeruht, dann Kraft, die vor Verletzungen schützt, zum Schluss Rumpf
function athletik(p,step,adj,v){
 const lv=kLevel(p),wk=step%4,de=wk===3,used=new Set(),main=[],warm=erste(p,['marsch','kniehebe','beinpendel','welt','schulterkreis'],4).map(id=>({id,s:30})),cd=cool(p,'ath');
 let bud=p.mins*60-est(warm)-est(cd);const S=clamp((p.mins<=20?2:3)+(p.mins>=50?1:0)-(de?1:0),2,4);
 const add=(id,x)=>{let e=UEB[id];if(!e||!ok(e,p)||!has(e,p))return;e=tausch(e,p,used);if(used.has(e.id))return;const t=x.sets*((x.s||x.r*3.2)*(e.side?2:1)+x.rest);if(main.length>=3&&t>bud*1.1)return;bud-=t;used.add(e.id);main.push({id:e.id,...x})};
 const spr=pool(p,e=>e.m==='sprung'&&e.d<=lv+.01).sort((a,b)=>b.d-a.d),n=p.mins<=20?1:2;for(let i=0;i<n&&spr.length;i++)add(spr[(v+i)%spr.length].id,{sets:S,r:clamp(4+Math.min(wk,2)+Math.round(adj),3,8),rest:75});
 const gym=p.gear.includes('gym');
 if(gym)add(v%2?'hipthrust':'lhknie',{sets:S,r:de?6:clamp(6+wk,5,8),rest:90});
 const N=clamp(3+Math.floor(step/2)+Math.round(adj),3,10);
 if(v%2)add('kopenhagen',{sets:2,s:clamp(Math.round(15+Math.min(step,6)*2.5),15,30),rest:45});add('nordic',{sets:de?2:Math.min(S,3),r:N,rest:75});
 add(v%2?'pistol':'einbeinstuhl',{sets:2,r:clamp(5+wk,5,8),rest:60});add('einbeinwaden',{sets:2,r:clamp(12+wk*2,12,18),rest:40});
 if(!(v%2))add('kopenhagen',{sets:2,s:clamp(Math.round(15+Math.min(step,6)*2.5),15,30),rest:45});
 for(const id of v%2?['baer','seitstuetz','hollow']:['plank','baer','seitstuetz'])add(id,{sets:2,s:clamp(25+lv*5+wk*3,25,50),rest:30});
 return{title:'Athletik',main,warm,cool:cd}}
function mob(p,step,v){
 const B=[['katzekuh','brustdreh','hund','hueftbeuger','liegevier','kobra','kind','wadendehn','quad','schmetter','nacken'],['schulterkreis','welt','hueftbeuger','hocke','vorbeuge','liegevier','brustdreh','schmetter','kobra','wadendehn','katzekuh'],['nacken','katzekuh','kind','hund','wadendehn','quad','liegevier','schmetter','hueftbeuger','vorbeuge']];
 const O=[['katzesitz','rumpfdreh','brustwand','hueftstand','wadendehn','beinsitz','posit','seitneig','nacken'],['schulterkreis','rumpfdreh','seitneig','hueftstand','quad','beinsitz','brustwand','wadendehn','fusskreis'],['nacken','katzesitz','schulterkreis','posit','beinsitz','seitneig','wadendehn','brustwand','atem']];
 const oben=p.boden||p.preg||B[v%3].filter(i=>ok(UEB[i],p)).length<5,S=(oben?O:B)[v%3];
 const L=S.filter(id=>ok(UEB[id],p)),T=s=>L.reduce((a,id)=>a+s*(UEB[id].side?2:1)+6,0),bud=Math.min(p.mins,45)*60,s0=(p.mins>=45?35:30)+Math.min(step,6)*2.5;
 while(L.length>4&&T(30)>bud*1.05)L.pop();const mr=clamp(Math.round(bud/T(s0)),1,3);let s=30;while(s<60&&T(s+5)*mr<=bud)s+=5;
 const main=L.map(id=>({id,s,rest:0}));
 return{title:oben?['Rücken und Hüfte im Sitzen','Beweglich im Stehen','Entspannt dehnen'][v%3]:['Rücken und Hüfte','Ganzkörper-Flow','Entspannt dehnen'][v%3],main,mr,warm:[],cool:[]}}
// Laufstufen: [Laufen min, Gehen min, Runden]; 0 Laufen = zügiges Gehen
const RUN=[[0,20,1],[.5,2,8],[1,2,8],[1.5,2,7],[2,2,6],[3,2,5],[4,2,4],[5,2,4],[8,2,3],[10,1.5,2],[13,1,2]];
// Wochen mit reinem Gehen, bevor das Laufen beginnt
const vorlauf=p=>p.run>0?0:bmi(p)>=35?6:bmi(p)>=30||p.age>=65||gentle(p)?3:0;
function run(p,step,adj,v,total){
 const seg=[],wk=step%4,push=(t,s)=>s>0&&seg.push({t,s:Math.round(s)}),vor=vorlauf(p);
 if(step<vor)return walk({...p,geh:p.geh??1},step,adj,v,total,1);
 let start=[2,5,11,13][p.run]-(vor?2:0)-(gentle(p)||p.limits.includes('knie')?1:0);
 const st=Math.max(vor?1:0,Math.round(start+step-vor+adj*1.5)),cap=p.mins*60;let title,sub;
 const wu=p.mins<=20?180:300,au=p.mins<=20?120:240;if(st<RUN.length){let[r,w,n]=RUN[st];push('warm',wu);let b=cap-wu-au;
  if(!r){push('geh',clamp(b,600,2400));title='Zügig gehen';sub='so schnell, dass du leicht ins Schwitzen kommst'}
  else{n=clamp(Math.floor((b+w*60)/((r+w)*60)),1,n+2);if(n===1)r=clamp(Math.floor(b/60*[.6,.7,.8][clamp(st-8,0,2)]),3,20);for(let i=0;i<n;i++){push('lauf',r*60);if(i<n-1)push('geh',w*60)}title='Laufen und Gehen';sub=n===1?`${String(r).replace('.',',')} Min. am Stück laufen`:`${n} × ${String(r).replace('.',',')} Min. laufen`}
  push('aus',au)}
 else{const grow=1+Math.min(st-RUN.length,12)*.05,de=wk===3?.75:1,types=p.fix?'easy':total===1?['easy','inter'][step%2]:total===2?['easy','long'][v]:v===total-1?'long':v===0?'inter':'easy';
  if(!p.fix&&p.goal==='sport'&&!gentle(p)&&(types==='inter'||(total===1&&step%2===0)||(total===2&&v===0&&step%2===0))){
   if(step%2===0){const on=10+Math.min(step,5),w1=Math.min(600,p.mins*15),a1=Math.min(300,p.mins*8),n=clamp(Math.min(Math.round((6+Math.min(step,8)*.5)*de),Math.floor((cap*1.1-w1-a1)/(on+80))),4,12);push('warm',w1);for(let i=0;i<n;i++){push('sprint',on);if(i<n-1)push('lo',80)}push('aus',a1);title='Sprints';sub=`${n} × ${10+Math.min(step,5)} Sek. schnell`}}
  if(title);
  else if(types==='inter'&&!gentle(p)){const lv=p.run,on=lv>2?180:120,off=90;const n=clamp(Math.floor((cap-900)/(on+off)),3,Math.round((5+Math.min(step,8)*.4)*de));push('warm',Math.min(540,p.mins*12));for(let i=0;i<n;i++){push('schnell',on);if(i<n-1)push('trab',off)}push('aus',240);title='Intervalle';sub=`${n} × ${on/60} Min. zügig`}
  else if(types==='long'){const m=clamp(p.mins*1.05*grow*de,20,p.mins*1.3);push('warm',wu);push('lauf',m*60-wu-au);push('aus',au);title='Langer Lauf';sub='ruhig, du kannst dabei reden'}
  else{const m=p.fix?p.mins:clamp(p.mins*.85*grow*de,20,p.mins);push('warm',wu);push('lauf',m*60-wu-au);push('aus',au);title='Lockerer Lauf';sub='ruhig, du kannst dabei reden'}}
 return{title,sub,seg,main:[],warm:[],cool:cool(p,'lauf')}}
// Gehen: mit wenigen Minuten anfangen, jede Woche etwas länger. Ab 18 Minuten auch im Wechsel zügig und locker
function walk(p,step,adj,v,total,vor){
 const seg=[],push=(t,s)=>s>0&&seg.push({t,s:Math.round(s/30)*30}),wk=step%4,st=Math.max(0,step+adj*1.5);
 const m=p.fix?p.mins:Math.round(clamp([8,12,20,30][p.geh??1]+st*2.5-(wk===3?4:0),8,Math.max(10,p.mins)));let title,sub;
 const wechsel=m>=18&&(total===1?step%2===1:v%2===1)&&!(p.health&&step<4);
 if(wechsel){const z=clamp(1+Math.floor(st/2)*.5,1,3),l=z<2?2:3,n=clamp(Math.floor((m-6)/(z+l)),2,6);push('locker',180);for(let i=0;i<n;i++){push('zueg',z*60);if(i<n-1)push('lo',l*60)}push('aus',180);title='Gehen im Wechsel';sub=`${n} × ${String(z).replace('.',',')} Min. zügig`}
 else{push('locker',m<12?90:180);push('geh',m*60-(m<12?150:300));push('aus',m<12?60:120);title=vor?'Zügig gehen':'Gehen';sub=vor?'so baust du die Basis fürs Laufen auf':'aufrecht und zügig, du kannst dabei reden'}
 return{title,sub,seg,main:[],warm:[],cool:cool(p,'geh')}}
const minutes=s=>{let t=est(s.warm)+est(s.bal)+est(s.cool);if(s.seg)t+=s.seg.reduce((a,x)=>a+x.s,0);else if(s.rounds)t+=s.rounds*s.main.reduce((a,x)=>a+x.s+x.rest,0)+(s.rounds-1)*45;else t+=(s.mr||1)*s.main.reduce((a,x)=>a+(x.sets||1)*((x.s||x.r*(s.kind==='bal'?4.5:3.2))*(UEB[x.id].side?2:1)+(x.rest||6)),0);return Math.max(1,Math.round(t/60))};
// v = wievielte Einheit dieser Art in der Woche, total = wie viele davon. ort = gym, heim oder leer (egal)
function session(p,kind,step,adj={},v=0,total=1,ort){
 const o=ORTE.includes(kind)?ort??(p.ort==='gym'?'gym':'heim'):'',q=o?at(p,o):{...p,gear:(p.gear||[]).filter(g=>g!=='gym')};
 const a=clamp(adj[kind]||0,-2,3),s=kind==='lauf'?run(q,step,a,v,total):kind==='geh'?walk(q,step,a,v,total):kind==='hiit'?hiit(q,step,a,v):kind==='ath'?athletik(q,step,a,v):kind==='bal'?balance(q,step,a,v):kind==='mob'?mob(q,step,v+step):strength(q,kind,step,a,v,total);
 if(kind!=='bal'){const b=kurzBal(q,step,v,clamp(adj.bal||0,-2,3));if(b.length&&p.mins>10)s.bal=b}
 s.kind=kind;s.ort=o;s.v=v;s.tot=total;s.min=minutes(s);return s}
function week(p,step=0,adj={},wk=monday()){
 const K=kinds(p),n={},tot={},str=k=>k==='cali'||k==='kraft'?'str':k;K.forEach(x=>tot[str(x.kind)]=(tot[str(x.kind)]||0)+1);
 return{wk,step,ses:K.map((x,i)=>{const g=str(x.kind),v=n[g]=(n[g]??-1)+1;return{id:wk+'-'+i,day:x.day,...session(p,x.kind,step,adj,v,tot[g],ortAm(p,x.day,x.kind))}})}}
// ---------- Ernährung
const grund=p=>10*p.kg+6.25*p.cm-5*p.age+(p.sex==='m'?5:p.sex==='w'?-161:-78);
const zielG=p=>p.preg||p.age<18?'halten':p.gew||(p.goal==='abnehmen'?'ab':p.goal==='muskeln'?'zu':'halten');
// ohne=1: Bedarf ohne Training. Im Tagebuch kommt Sport erst dazu, wenn er gemacht ist
function food(p,ohne){
 const y=p.age<18,m=p.cm/100,b=grund(p),B=bmi(p),z=zielG(p),alt=p.age>=65;
 const pal=[1.4,1.55,1.75][p.job??0]+(ohne?0:Math.min(.3,p.days.length*p.mins/45*.045));const voll=b*pal;let k=voll;
 // Ab 65 kein Minus bei BMI unter 30, weil sonst Muskeln verloren gehen
 const cut=z==='ab'&&B>=(alt?30:20);
 if(cut)k=Math.max(b*1.05,voll-(alt?Math.min(500,voll*.15):B>=30?Math.min(600,voll*.2):Math.min(500,voll*(B>=25?.15:.1))));
 if(z==='zu')k=voll+clamp(voll*.1,200,400);
 const mind=Math.max(1200,Math.round(b/50)*50);k=Math.round(Math.max(k,1200)/50)*50;const auto=k;if(p.eig&&!y&&!p.preg)k=Math.max(p.eig,mind);
 const ref=clamp(p.kg,18.5*m*m,25*m*m),g0=z==='ab'||p.goal==='muskeln'||p.goal==='sport'||z==='zu'?1.6:p.goal==='ausdauer'?1.4:1.2;
 // Aufteilung: automatisch, mehr Eiweiß (e), weniger Kohlenhydrate (k) oder selbst festgelegt (eig)
 const M=(!y&&!p.preg&&p.mak)||{},g=M.a==='e'?2:M.a==='k'?Math.max(1.6,g0):g0;
 let e=Math.round(ref*g/5)*5,f=Math.round(k*(M.a==='k'?.4:.3)/9/5)*5;if(M.a==='eig'&&M.e&&M.f){e=M.e;f=M.f}
 const c=Math.max(50,Math.round((k-e*4-f*9)/4/5)*5);
 return{kcal:k,e,f,c,cut,z,alt,auto,mind,mak:M.a||'auto',emin:Math.round(ref*(alt?1:.8)),emax:Math.round(ref*2.5),fmin:Math.round(k*.2/9),fmax:Math.round(k*.5/9),bmr:Math.round(b),voll:Math.round(voll/50)*50,plus:z==='zu',young:y||!!p.preg,
  kein:z==='ab'&&!cut?(alt?'alt':'leicht'):'',ba:30,zu:Math.round(k*.18/4/5)*5,gs:Math.round(k*.1/9),sa:6,water:clamp(Math.round(p.kg*.026*4)/4,1.5,2.5)}}
// Verbrauch durch Sport, ohne den Grundumsatz in dieser Zeit (Richtwerte aus dem Compendium of Physical Activities)
const MET={lauf:7,geh:4,kraft:4,cali:4.3,hiit:7,ath:6,mob:2.3,bal:2.8};
// Teile einer Lauf- oder Geheinheit. Dehnen und Gleichgewicht danach zählen als leichte Bewegung
const TEIL={warm:3.8,geh:4.3,lauf:7.5,schnell:10,trab:6,sprint:12,aus:3,locker:3.3,zueg:4.8,lo:3.3},LEICHT=2.3;
// z = [Sekunden, Teil] von allem, was gemacht wurde. Ergebnis: met im Schnitt und gm = Minuten auf den Beinen
const teile=(z,titel)=>{let s=0,m=0,g=0;for(const[t,k]of z){const w=TEIL[k]?(titel==='Sprints'&&k==='warm'?7:TEIL[k]):LEICHT;s+=t;m+=t*w;if(TEIL[k])g+=t}return s?{met:Math.round(m/s*10)/10,gm:Math.round(g/6)/10}:null};
const planT=s=>teile([...s.seg.map(x=>[x.s,x.t]),[Math.max(0,s.min*60-s.seg.reduce((a,x)=>a+x.s,0)),'']],s.title);
// Strecke oder Zeit, nie beides: Die Strecke gilt nur, wenn sie zur Zeit passt. Je km kostet Gehen etwa 0,55 und Laufen 0,95 kcal pro kg
const tempo=l=>l.km/((l.gm||l.min)/60),strecke=l=>l.km>0&&(l.kind==='lauf'||l.kind==='geh')&&l.min>0&&tempo(l)>=(l.kind==='lauf'?3.5:2)&&tempo(l)<=(l.kind==='lauf'?24:11);
const burn=(l,kg)=>Math.round((strecke(l)?clamp(.55+(tempo(l)-5.5)*.16,.55,.95)*kg*l.km+Math.max(0,l.min-(l.gm||l.min))*(LEICHT-1)*kg/60:((l.met||MET[l.kind]||3.5)-1)*kg*l.min/60)/5)*5;
// Schritte: Der Tagesbedarf enthält schon so viele Schritte, wie zum Alltag gehören. Nur was darüber liegt, zählt dazu
const GRUND=[3000,5000,8000],schrittL=p=>p.cm*.00414;
const schrittK=(p,n)=>Math.round(.53*p.kg*Math.max(0,n)*schrittL(p)/1000/5)*5;
const BMI=p=>{const b=bmi(p),y=p.age<18;return{b:Math.round(b*10)/10,t:y?'':b<18.5?'unter dem Normalbereich':b<25?'im Normalbereich':b<30?'etwas über dem Normalbereich':'deutlich über dem Normalbereich'}};
// Abnehmen in kleinen Etappen von 5 Prozent. Die Leitlinie nennt ab BMI 35 zehn Prozent, das sind dann zwei Etappen
const etappe=(p,start)=>{const b=start/(p.cm/100)**2;if(zielG(p)!=='ab'||b<25||(p.age>=65&&b<30))return null;return{start,ziel:Math.round(start*.95*2)/2,weit:b>=35?Math.round(start*.9*2)/2:0}};
const calc=(r,f=1)=>{let k=0,e=0,c=0,t=0,zu=0,ba=0,tags='';for(const z in r.z){const Z=ZUT[z],g=r.z[z]*f/100;k+=Z[1]*g;e+=Z[2]*g;c+=Z[3]*g;t+=Z[4]*g;zu+=ZB[z][0]*g;ba+=ZB[z][1]*g;tags+=Z[5]}return{k:Math.round(k/5)*5,e:Math.round(e),c:Math.round(c),f:Math.round(t),z:Math.round(zu),b:Math.round(ba),tags}};
const fits=(r,p)=>{const t=calc(r).tags,no=[...(p.diet==='vegan'?'mfdeh':p.diet==='vegi'?'mf':p.diet==='pesc'?'m':''),...(p.avoid||[])];return!no.some(x=>t.includes(x))};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const SHARE={f:.25,m:.34,a:.31,s:.1};
function meals(p,day,saved={},ohne){
 const F=food(p,ohne),L=t=>REZ.filter(r=>r.t===t&&fits(r,p)),d=Math.floor(new Date(day+'T12:00').getTime()/864e5),o={};
 for(const s of['f','m','a','s']){const l=L(s==='m'||s==='a'?'h':s);if(!l.length){o[s]=null;continue}
  const h=hash(p.name+p.goal)%l.length;let i=(s==='a'?d+h+Math.ceil(l.length/2):d+h)%l.length;let r=l.find(x=>x.id===saved[s])||l[i];
  if(s==='a'&&!saved.a&&o.m&&r.id===o.m.r.id&&l.length>1)r=l[(i+1)%l.length];
  const f=F.young?1:clamp(Math.round(F.kcal*SHARE[s]/calc(r).k*4)/4,.75,2);o[s]={r,f,v:calc(r,f),n:l.length}}
 return o}
const hr=p=>{const m=208-.7*p.age;return[Math.round(m*.6/5)*5,Math.round(m*.75/5)*5]};
return{mit,has,gewichte,KN,ORTE,arten,ERSATZ,key,wd,monday,bmi,BMI,etappe,gentle,alltag,braucht,darf,vorschlag,kLevel,at,ortAm,kinds,session,week,alt,pool,food,zielG,burn,strecke,teile,planT,GRUND,schrittL,schrittK,MET,calc,fits,meals,hr,clamp,minutes,ok,halt,hl,vorlauf}})();
if(typeof module!=='undefined')module.exports=PLAN;
