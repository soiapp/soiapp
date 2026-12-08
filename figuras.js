/* Soiapp · Figuras animadas de cada ejercicio (vista lateral).
   Convención de ángulos: 0 = hacia abajo, 90 = hacia delante (+x), 180 = hacia arriba, -90 = hacia atrás.
   La pierna "R" (cerca, color de acento) es la operada. */
(function(){
const LEN={tr:46,th:34,sh:32,ft:12,ua:24,fa:22,neck:5,head:9};
const rad=a=>a*Math.PI/180, deg=r=>r*180/Math.PI;
const P=(o,a,l)=>[o[0]+Math.sin(rad(a))*l,o[1]+Math.cos(rad(a))*l];
const lerp=(a,b,t)=>a+(b-a)*t;
const lerp2=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const ang=(o,t)=>deg(Math.atan2(t[0]-o[0],t[1]-o[1]));

function ik(h,t,pref){
  const L1=LEN.th,L2=LEN.sh;let dx=t[0]-h[0],dy=t[1]-h[1];let d=Math.hypot(dx,dy);
  d=Math.max(Math.abs(L1-L2)+.01,Math.min(L1+L2-.01,d));
  const a0=deg(Math.atan2(dx,dy));const off=deg(Math.acos((L1*L1+d*d-L2*L2)/(2*L1*d)));
  const end=P(h,a0,d);let best=null;
  for(const th of [a0+off,a0-off]){const k=P(h,th,L1);const mid=[(h[0]+end[0])/2,(h[1]+end[1])/2];
    const sc=(k[0]-mid[0])*pref[0]+(k[1]-mid[1])*pref[1];if(!best||sc>best.sc)best={sc,th,k}}
  return [best.th,ang(best.k,end)];
}
/* Resuelve un pie: devuelve {th,sh,ft} en ángulos */
function legAngles(root,spec){
  let th,sh;
  if(spec.to){[th,sh]=ik(root,spec.to,spec.pref||[1,0])}else{[th,sh]=spec.a}
  const ft=spec.f!=null?spec.f:sh+(spec.fr!=null?spec.fr:90);
  return {th,sh,ft};
}
function interpLeg(A,B,ra,rb,root,t){
  if(A.to&&B.to){const s={to:lerp2(A.to,B.to,t),pref:A.pref||[1,0]};const [th,sh]=ik(root,s.to,s.pref);
    const fa=legAngles(ra,A).ft,fb=legAngles(rb,B).ft;return {th,sh,ft:lerp(fa,fb,t)}}
  const a=legAngles(ra,A),b=legAngles(rb,B);
  return {th:lerp(a.th,b.th,t),sh:lerp(a.sh,b.sh,t),ft:lerp(a.ft,b.ft,t)};
}
function norm(p){const q=Object.assign({arms:[0,0]},p);if(q.legL==="same"||!q.legL)q.legL=q.legR;if(!q.armsL)q.armsL=q.arms;return q}
function interpPose(A,B,t){
  A=norm(A);B=norm(B);
  const root=lerp2(A.root,B.root,t);
  return {root,trunk:lerp(A.trunk,B.trunk,t),
    R:interpLeg(A.legR,B.legR,A.root,B.root,root,t),L:interpLeg(A.legL,B.legL,A.root,B.root,root,t),
    arms:[lerp(A.arms[0],B.arms[0],t),lerp(A.arms[1],B.arms[1],t)],armsL:[lerp(A.armsL[0],B.armsL[0],t),lerp(A.armsL[1],B.armsL[1],t)],
    head:lerp(A.head??0,B.head??0,t)};
}
function joints(p){
  const hip=p.root,sho=P(hip,p.trunk,LEN.tr),neck=P(sho,p.trunk+p.head,LEN.neck),head=P(neck,p.trunk+p.head,LEN.head);
  const leg=l=>{const k=P(hip,l.th,LEN.th),an=P(k,l.sh,LEN.sh),to=P(an,l.ft,LEN.ft);return {k,an,to}};
  const arm=a=>{const e=P(sho,a[0],LEN.ua),h=P(e,a[1],LEN.fa);return {e,h}};
  return {hip,sho,neck,head,R:leg(p.R),L:leg(p.L),aR:arm(p.arms),aL:arm(p.armsL)};
}
const f1=n=>n.toFixed(1);
const line=(pts,cls)=>`<polyline class="${cls}" points="${pts.map(p=>f1(p[0])+","+f1(p[1])).join(" ")}"/>`;
function drawFig(j){
  return line([j.sho,j.aL.e,j.aL.h],"fg-far")+line([j.hip,j.L.k,j.L.an,j.L.to],"fg-far")+
    line([j.hip,j.sho,j.neck],"fg-body")+`<circle class="fg-head" cx="${f1(j.head[0])}" cy="${f1(j.head[1])}" r="${LEN.head}"/>`+
    line([j.hip,j.R.k,j.R.an,j.R.to],"fg-op")+`<circle class="fg-knee" cx="${f1(j.R.k[0])}" cy="${f1(j.R.k[1])}" r="3.2"/>`+
    line([j.sho,j.aR.e,j.aR.h],"fg-body");
}
/* ---------- Atrezo ---------- */
const G=`<line class="pr-ground" x1="8" y1="140" x2="232" y2="140"/>`;
const mat=(x1,x2)=>`<rect class="pr-soft" x="${x1}" y="134" width="${x2-x1}" height="6" rx="3"/>`;
const box=(x,y,w,h)=>`<rect class="pr" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
const dumb=h=>`<rect class="pr-dark" x="${f1(h[0]-7)}" y="${f1(h[1]-3)}" width="14" height="6" rx="2"/>`;

const EX={
 bombeo:{k:[{root:[150,128],trunk:-90,legR:{a:[90,90],f:182},arms:[90,90]},{root:[150,128],trunk:-90,legR:{a:[90,90],f:128},arms:[90,90]}],dur:1.4,props:G+mat(70,230)},
 extpas:{k:[{root:[128,126],trunk:-90,legR:{a:[104,84],fr:88},legL:{a:[90,90],fr:85},arms:[90,90]},{root:[128,126],trunk:-90,legR:{a:[97,97],fr:85},legL:{a:[90,90],fr:85},arms:[90,90]}],dur:3.2,
   props:G+mat(60,230)+`<circle class="pr" cx="193" cy="131" r="6"/>`},
 isocuad:{k:[{root:[128,126],trunk:-90,legR:{a:[96,86],fr:80},legL:{a:[90,90],fr:85},arms:[90,90]},{root:[128,126],trunk:-90,legR:{a:[91,97],fr:88},legL:{a:[90,90],fr:85},arms:[90,90]}],dur:2.2,
   props:G+mat(60,230)+`<circle class="pr-soft2" cx="161" cy="131" r="5"/>`},
 talon:{k:[{root:[118,126],trunk:-90,legR:{to:[183,128],pref:[0,-1],fr:85},legL:{a:[90,90],fr:85},arms:[90,90]},{root:[118,126],trunk:-90,legR:{to:[148,129],pref:[0,-1],f:150},legL:{a:[90,90],fr:85},arms:[90,90]}],dur:2.6,props:G+mat(50,230)},
 slr:{k:[{root:[118,126],trunk:-90,legR:{a:[90,90],fr:88},legL:{to:[150,132],pref:[0,-1],f:92},arms:[90,90]},{root:[118,126],trunk:-90,legR:{a:[128,128],fr:88},legL:{to:[150,132],pref:[0,-1],f:92},arms:[90,90]}],dur:2.6,props:G+mat(50,230)},
 isoisq:{k:[{root:[118,126],trunk:-90,legR:{to:[160,131],pref:[0,-1],f:120},legL:{a:[90,90],fr:85},arms:[90,90]},{root:[118,126],trunk:-90,legR:{to:[157,131],pref:[0,-1],f:120},legL:{a:[90,90],fr:85},arms:[90,90]}],dur:1.8,props:G+mat(50,230)},
 puente:{k:[{root:[128,127],trunk:-90,legR:{to:[163,132],pref:[0,-1],f:92},legL:"same",arms:[90,90]},{root:[128,104],trunk:-62,legR:{to:[163,132],pref:[0,-1],f:92},legL:"same",arms:[96,92]}],dur:2.4,props:G+mat(50,215)},
 bici:{cycle:true,dur:1.6,props:G+`<line class="pr-line" x1="112" y1="92" x2="132" y2="136"/><line class="pr-line" x1="104" y1="90" x2="122" y2="90"/><line class="pr-line" x1="132" y1="136" x2="168" y2="136"/><line class="pr-line" x1="160" y1="136" x2="164" y2="64"/><line class="pr-line" x1="158" y1="62" x2="170" y2="62"/><circle class="pr" cx="168" cy="118" r="18"/><circle class="pr-dark" cx="140" cy="116" r="2.5"/>`,
   frame:t=>{const c=[140,116],r=14,a=t*360;const root=[112,86];
     const foot=d=>{const x=a+d;return [c[0]+r*Math.cos(rad(x)),c[1]+r*Math.sin(rad(x))]};
     const fR=foot(0),fL=foot(180);
     const [thR,shR]=ik(root,fR,[1,-.4]),[thL,shL]=ik(root,fL,[1,-.4]);
     return {root,trunk:158,R:{th:thR,sh:shR,ft:shR+95},L:{th:thL,sh:shL,ft:shL+95},arms:[105,125],armsL:[105,125],head:-8}}},
 talones:{k:[{root:[140,63],trunk:180,legR:{a:[0,0],f:110},legL:"same",arms:[8,4]},{root:[140,51],trunk:180,legR:{a:[0,0],f:48},legL:"same",arms:[8,4]}],dur:2,
   props:G+box(146,125,74,15)},
 sent60:{k:[{root:[118,72],trunk:180,legR:{to:[122,133],pref:[1,0],f:90},legL:"same",arms:[8,8]},{root:[104,92],trunk:152,legR:{to:[122,133],pref:[1,0],f:90},legL:"same",arms:[95,90]}],dur:2.6,props:G},
 mono:{k:[{root:[129,61],trunk:179,legR:{to:[131,123],pref:[1,0],f:90},legL:{a:[45,-25],fr:70},arms:[50,70],armsL:[-40,-20]},{root:[133,62],trunk:183,legR:{to:[131,123],pref:[1,0],f:90},legL:{a:[38,-30],fr:70},arms:[40,60],armsL:[-30,-10]}],dur:2.2,
   props:G+`<ellipse class="pr-soft2" cx="134" cy="132" rx="26" ry="7"/>`},
 step:{k:[{root:[130,80],trunk:165,legR:{to:[160,112],pref:[1,0],f:90},legL:{to:[118,134],pref:[1,0],f:90},arms:[10,10]},{root:[158,50],trunk:178,legR:{to:[160,112],pref:[1,0],f:90},legL:{to:[150,108],pref:[1,0],f:60},arms:[5,5]}],dur:2.6,
   props:G+box(146,116,70,24)},
 prensa:{k:[{root:[96,106],trunk:-128,legR:{to:[150,74],pref:[0,-1],f:170},legL:"same",arms:[10,40]},{root:[96,106],trunk:-128,legR:{to:[184,64],pref:[0,-1],f:170},legL:"same",arms:[10,40]}],dur:2.6,
   props:G+`<line class="pr-line" x1="70" y1="116" x2="118" y2="116"/><line class="pr-line" x1="70" y1="116" x2="48" y2="76"/><line class="pr-line" x1="94" y1="116" x2="94" y2="140"/>`,
   dyn:j=>{const a=j.R.to;return `<line class="pr-plate" x1="${f1(a[0]+3)}" y1="${f1(a[1]-22)}" x2="${f1(a[0]+3)}" y2="${f1(a[1]+22)}"/>`}},
 extcca:{k:[{root:[110,98],trunk:180,legR:{a:[90,0],f:90},legL:{a:[90,0],f:90},arms:[0,10]},{root:[110,98],trunk:180,legR:{a:[90,48],f:138},legL:{a:[90,0],f:90},arms:[0,10]}],dur:2.4,
   props:G+box(92,103,58,8)+`<line class="pr-line" x1="100" y1="111" x2="100" y2="140"/><line class="pr-line" x1="90" y1="103" x2="90" y2="44"/>`,
   dyn:j=>{const a=j.R.an,d=P(a,j_sh(j)+90,6);return `<circle class="pr-dark" cx="${f1(d[0])}" cy="${f1(d[1])}" r="5"/>`}},
 curl:{k:[{root:[118,92],trunk:-90,legR:{a:[90,90],fr:-90},legL:{a:[90,90],fr:-90},arms:[60,90],head:20},{root:[118,92],trunk:-90,legR:{a:[90,168],fr:-90},legL:{a:[90,90],fr:-90},arms:[60,90],head:20}],dur:2.4,
   props:G+box(52,98,128,7)+`<line class="pr-line" x1="70" y1="105" x2="70" y2="140"/><line class="pr-line" x1="160" y1="105" x2="160" y2="140"/>`,
   dyn:j=>{const a=j.R.an,d=P(a,j_sh(j)-180+0,0);const s=j_sh(j);const q=P(a,s-90,6);return `<circle class="pr-dark" cx="${f1(q[0])}" cy="${f1(q[1])}" r="5"/>`}},
 rdl:{k:[{root:[128,69],trunk:180,legR:{to:[130,133],pref:[1,0],f:90},legL:{a:[2,0],f:90},arms:[0,0]},{root:[118,73],trunk:98,legR:{to:[130,133],pref:[1,0],f:90},legL:{a:[-84,-86],fr:80},arms:[2,0]}],dur:3,
   props:G,dyn:j=>dumb(j.aR.h)},
 bulg:{k:[{root:[112,70],trunk:176,legR:{to:[142,133],pref:[1,0],f:90},legL:{to:[78,100],pref:[0,1],f:-80},arms:[0,0]},{root:[106,94],trunk:168,legR:{to:[142,133],pref:[1,0],f:90},legL:{to:[78,100],pref:[0,1],f:-80},arms:[0,0]}],dur:2.6,
   props:G+box(44,104,40,8)+`<line class="pr-line" x1="50" y1="112" x2="50" y2="140"/><line class="pr-line" x1="78" y1="112" x2="78" y2="140"/>`,dyn:j=>dumb(j.aR.h)},
 zanc:{k:[{root:[102,72],trunk:180,legR:{to:[106,133],pref:[1,0],f:90},legL:{to:[100,133],pref:[1,0],f:90},arms:[0,0]},{root:[112,98],trunk:178,legR:{to:[148,133],pref:[1,0],f:90},legL:{to:[78,132],pref:[0,1],f:30},arms:[0,0]}],dur:2.6,props:G,dyn:j=>dumb(j.aR.h)},
 sentprof:{k:[{root:[118,72],trunk:180,legR:{to:[122,133],pref:[1,0],f:90},legL:"same",arms:[-100,140]},{root:[98,110],trunk:142,legR:{to:[122,133],pref:[1,0],f:90},legL:"same",arms:[-138,102]}],dur:3,
   props:G,dyn:j=>{const s=P(j.sho,j_tr(j)+90,7);return `<line class="pr-bar" x1="${f1(s[0]-4)}" y1="${f1(s[1])}" x2="${f1(s[0]+4)}" y2="${f1(s[1])}"/><circle class="pr-dark" cx="${f1(s[0])}" cy="${f1(s[1])}" r="11"/>`}},
 carrera:{cycle:true,dur:.9,props:G+`<line class="pr-speed" x1="20" y1="60" x2="50" y2="60"/><line class="pr-speed" x1="30" y1="80" x2="56" y2="80"/>`,
   frame:t=>{const a=rad(t*360);const leg=ph=>{const th=28*Math.sin(a+ph)+6;const sh=th-(45+40*Math.max(0,Math.sin(a+ph+1.9)));return {th,sh,ft:sh+90}};
     return {root:[120,70+3*Math.abs(Math.sin(a))],trunk:172,R:leg(0),L:leg(Math.PI),arms:[-30*Math.sin(a),70-30*Math.sin(a)],armsL:[30*Math.sin(a),70+30*Math.sin(a)],head:0}}},
 saltos:{keys:[{t:0,p:{root:[118,90],trunk:150,legR:{to:[124,133],pref:[1,0],f:90},legL:"same",arms:[-40,-20]}},{t:.35,p:{root:[122,40],trunk:178,legR:{a:[2,4],f:40},legL:"same",arms:[160,170]}},{t:.7,p:{root:[118,90],trunk:150,legR:{to:[124,133],pref:[1,0],f:90},legL:"same",arms:[-40,-20]}},{t:1,p:{root:[118,90],trunk:150,legR:{to:[124,133],pref:[1,0],f:90},legL:"same",arms:[-40,-20]}}],dur:1.6,props:G},
 hopmono:{keys:[{t:0,p:{root:[52,88],trunk:150,legR:{to:[58,133],pref:[1,0],f:90},legL:{a:[30,-40],fr:70},arms:[-40,-20]}},{t:.4,p:{root:[110,48],trunk:165,legR:{a:[20,-10],f:60},legL:{a:[40,-30],fr:70},arms:[150,160]}},{t:.75,p:{root:[164,88],trunk:150,legR:{to:[170,133],pref:[1,0],f:90},legL:{a:[30,-40],fr:70},arms:[60,70]}},{t:1,p:{root:[164,88],trunk:150,legR:{to:[170,133],pref:[1,0],f:90},legL:{a:[30,-40],fr:70},arms:[60,70]}}],dur:2.4,props:G},
 cdir:{keys:[{t:0,p:{root:[60,74],trunk:168,legR:{a:[30,-20],fr:90},legL:{a:[-20,-60],fr:90},arms:[-30,40],armsL:[30,80]}},{t:.45,p:{root:[140,88],trunk:200,legR:{to:[168,133],pref:[1,0],f:90},legL:{to:[118,133],pref:[1,0],f:90},arms:[60,90],armsL:[-40,0]}},{t:.75,p:{root:[118,80],trunk:192,legR:{to:[160,133],pref:[1,0],f:90},legL:{a:[-35,-80],fr:90},arms:[-50,0],armsL:[60,90]}},{t:1,p:{root:[60,74],trunk:168,legR:{a:[30,-20],fr:90},legL:{a:[-20,-60],fr:90},arms:[-30,40],armsL:[30,80]}}],dur:2.4,
   props:G+`<path class="pr-cone" d="M30 140 L37 122 L44 140 Z"/><path class="pr-cone" d="M196 140 L203 122 L210 140 Z"/>`},
 nordic:{k:[{root:[130,100],trunk:180,legR:{a:[0,-90],f:-20},legL:"same",arms:[100,150]},{root:[151.9,108],trunk:140,legR:{a:[-40,-90],f:-20},legL:"same",arms:[60,40]}],dur:3.2,
   props:G+mat(80,170)+box(86,122,22,12)}
};
function j_sh(j){return ang(j.R.k,j.R.an)}
function j_tr(j){return ang(j.hip,j.sho)}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function poseAt(ex,time){
  const p=(time%ex.dur)/ex.dur;
  if(ex.frame)return ex.frame(p);
  if(ex.keys){const K=ex.keys;let i=0;while(i<K.length-2&&p>K[i+1].t)i++;const a=K[i],b=K[i+1];const u=Math.min(1,Math.max(0,(p-a.t)/((b.t-a.t)||1)));return interpPose(a.p,b.p,ease(u))}
  let s=p<.5?p*2:2-p*2;s=Math.min(1,Math.max(0,(s-.12)/.76));return interpPose(ex.k[0],ex.k[1],ease(s));
}
function frameSVG(id,time){const ex=EX[id];if(!ex)return "";const j=joints(poseAt(ex,time));return (ex.dyn?ex.dyn(j):"")+drawFig(j)}
const STYLE=`<style>.fg-body,.fg-op,.fg-far{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:7}
.fg-body{stroke:var(--ink)}.fg-op{stroke:var(--tape)}.fg-far{stroke:var(--muted);opacity:.45}
.fg-head{fill:var(--surface);stroke:var(--ink);stroke-width:4}.fg-knee{fill:var(--surface)}
.pr-ground{stroke:var(--line);stroke-width:2}.pr,.pr-soft,.pr-soft2{fill:var(--surface-2);stroke:var(--muted);stroke-width:1.5}
.pr-soft{fill:var(--teal-soft);stroke:none}.pr-soft2{fill:var(--teal-soft);stroke:var(--teal)}
.pr-dark{fill:var(--muted)}.pr-line{stroke:var(--muted);stroke-width:4;stroke-linecap:round;fill:none}
.pr-plate{stroke:var(--muted);stroke-width:5;stroke-linecap:round}.pr-bar{stroke:var(--muted);stroke-width:3}
.pr-cone{fill:var(--warn);opacity:.8}.pr-speed{stroke:var(--line);stroke-width:3;stroke-linecap:round}</style>`;
function svg(id,time){const ex=EX[id];if(!ex)return "";
  return `<svg class="fig" viewBox="0 -26 240 176" role="img" aria-label="Animación del ejercicio" data-fig="${id}">${STYLE}${ex.props||""}<g class="fig-live">${frameSVG(id,time||0)}</g></svg>`}
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let raf=null,t0=null;
function loop(ts){if(t0==null)t0=ts;const time=(ts-t0)/1000;let any=false;
  document.querySelectorAll("svg[data-fig]").forEach(s=>{any=true;const g=s.querySelector(".fig-live");if(g)g.innerHTML=frameSVG(s.dataset.fig,time)});
  raf=any?requestAnimationFrame(loop):null}
function start(){if(reduce){document.querySelectorAll("svg[data-fig]").forEach(s=>{const ex=EX[s.dataset.fig];const g=s.querySelector(".fig-live");if(g&&ex)g.innerHTML=frameSVG(s.dataset.fig,ex.dur*.5)});return}if(!raf){t0=null;raf=requestAnimationFrame(loop)}}
const GUIA={
 bombeo:["Túmbate boca arriba con las piernas estiradas.","Lleva las puntas de los pies hacia ti y luego estíralas, con ritmo.","Ayuda a la circulación y a bajar la hinchazón: hazlo varias veces al día."],
 extpas:["Boca arriba, con un rulo o una toalla bajo el talón, nunca bajo la rodilla.","Relaja el muslo y deja que la rodilla baje por su propio peso.","Puede tirar un poco detrás de la rodilla, pero no debe dar un dolor agudo."],
 isocuad:["Boca arriba, con una toalla enrollada bajo la rodilla.","Aprieta la rodilla contra la toalla tensando el cuádriceps: el talón se despega un poco.","Mantén la contracción los segundos indicados y relaja."],
 talon:["Boca arriba, con las piernas estiradas.","Desliza el talón hacia el glúteo doblando la rodilla y vuelve despacio.","Respeta el límite de flexión de tu fase (por ejemplo, 90º tras una sutura de menisco)."],
 slr:["Boca arriba, con la otra pierna doblada y el pie apoyado.","Tensa el cuádriceps con la rodilla bien estirada y eleva la pierna hasta la altura de la otra rodilla.","Baja despacio. Si la rodilla se dobla al subir, todavía no toca hacerlo sin ayuda."],
 isoisq:["Boca arriba, con la rodilla doblada y el talón apoyado.","Empuja el talón contra el suelo hacia ti, como si quisieras arrastrarlo, pero sin moverlo.","Mantén la tensión y relaja."],
 puente:["Boca arriba, rodillas dobladas y pies apoyados a la anchura de la cadera.","Aprieta los glúteos y eleva la cadera hasta alinear hombros, cadera y rodillas.","Baja despacio y sin arquear la zona lumbar."],
 bici:["Ajusta el sillín: con el pedal abajo, la rodilla queda casi estirada.","Pedalea suave y continuo, sin resistencia al principio.","Si aún no das la vuelta completa, haz medias vueltas adelante y atrás."],
 talones:["De pie en el borde de un escalón, apoyando solo la parte delantera del pie.","Baja los talones y después sube de puntillas todo lo que puedas.","Apóyate en una pared o barandilla para no perder el equilibrio."],
 sent60:["De pie, con los pies a la anchura de los hombros.","Baja llevando la cadera atrás hasta doblar las rodillas unos 60º, con el peso en los talones.","Las rodillas siguen la línea de los pies, sin irse hacia dentro."],
 mono:["De pie sobre la pierna operada, encima del cojín inestable.","Rodilla ligeramente flexionada: aguanta el equilibrio los segundos indicados.","Para progresar, cierra los ojos o mueve los brazos."],
 step:["Apoya el pie de la pierna operada entero sobre el escalón.","Sube empujando con esa pierna, sin impulsarte con la de atrás, y baja controlando.","La rodilla no debe irse hacia dentro."],
 prensa:["Espalda bien apoyada y pies en la plataforma a la anchura de la cadera.","Empuja hasta casi estirar las rodillas, sin bloquearlas, y vuelve hasta unos 60º.","Controla la bajada; no dejes caer el peso."],
 extcca:["Sentado en la máquina, con el rodillo apoyado sobre el tobillo.","Estira la rodilla solo en el arco permitido (de 90º a 45º) y baja despacio.","Tras una plastia de LCA, no hagas el tramo final hasta que te lo indiquen."],
 curl:["Boca abajo en la máquina, con el rodillo detrás de los tobillos.","Dobla las rodillas llevando los talones hacia los glúteos y baja controlando.","No levantes la cadera del banco."],
 rdl:["De pie sobre la pierna operada, rodilla un poco flexionada y mancuerna en la mano.","Inclina el tronco hacia delante con la espalda recta mientras la otra pierna se estira hacia atrás.","Vuelve apretando el glúteo; la cadera no debe girar."],
 bulg:["Pie de atrás apoyado en un banco y la pierna operada delante.","Baja en vertical hasta que el muslo de delante quede casi paralelo al suelo y sube empujando con el talón.","Tronco ligeramente inclinado y rodilla alineada con el pie."],
 zanc:["De pie, da un paso largo hacia delante con la pierna operada.","Baja hasta que las dos rodillas formen unos 90º y vuelve a la posición inicial.","La rodilla de delante no se va hacia dentro ni pasa mucho de la punta del pie."],
 sentprof:["Barra apoyada en la parte alta de la espalda, pies a la anchura de los hombros.","Baja por debajo de los 90º con la espalda neutra y los talones en el suelo, y sube empujando.","Empieza con poca carga y súbela de forma progresiva."],
 carrera:["Empieza con intervalos (por ejemplo, 1 minuto corriendo y 1 andando) en superficie lisa.","Zancada corta, apoyando el pie debajo de la cadera.","Si al día siguiente hay más dolor o hinchazón, baja el volumen."],
 saltos:["Pies a la anchura de la cadera.","Salta hacia arriba y aterriza suave sobre la parte delantera del pie, con rodillas y cadera flexionadas.","En el aterrizaje, las rodillas no se van hacia dentro."],
 hopmono:["Sobre la pierna operada, salta hacia delante.","Aterriza sobre la misma pierna amortiguando con rodilla y cadera, y aguanta 2 segundos.","Calidad antes que distancia."],
 cdir:["Corre hacia un cono, frena con pasos cortos y apoya el pie para cambiar de dirección.","Empieza con giros suaves de 45º y progresa a 90º.","Tronco bajo y rodilla alineada con el pie en el apoyo."],
 nordic:["De rodillas sobre una colchoneta, con un compañero o un anclaje sujetando los tobillos.","Inclínate hacia delante con el cuerpo recto, frenando con los isquiotibiales todo lo que puedas.","Detén la caída con las manos y vuelve a la posición inicial."]
};
window.Figuras={svg,start,GUIA,ids:Object.keys(EX)};
})();
