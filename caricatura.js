/* Personajes en caricatura 2D dibujados con trazos. Giran en cualquier ángulo: 0 mira hacia abajo (a la cámara), PI/2 a la derecha, PI hacia arriba. */
(function(root){
const TAU=Math.PI*2,PI=Math.PI,{sin,cos,hypot,atan2,max,min,abs}=Math;
const INK='#43210f',clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const PAL={
 dog:{b:'#f0a24a',s:'#d98330',e:'#a65420',es:'#86400f',w:'#fffaf0',ws:'#ecdcc8',k:'#4d332b',p:'#fffaf0'},
 cat:{b:'#a9b0c4',s:'#8991a8',e:'#a9b0c4',es:'#f3a5b0',w:'#f4f3f7',ws:'#d5d6e2',k:'#6d748c',p:'#f4f3f7'},
 fox:{b:'#ff8a34',s:'#e26a18',e:'#ff8a34',es:'#4a2a22',w:'#fff6e8',ws:'#f0dcc4',k:'#e26a18',p:'#4a2a22'}};
/* proyección: inclina la cabeza, la gira y la mira un poco desde arriba */
const cam=(yaw,pit,el)=>{const cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit),ce=cos(el),se=sin(el);return(x,y,z)=>{const y1=y*cp-z*sp,z1=y*sp+z*cp,x2=x*cy+z1*sy,z2=z1*cy-x*sy;return[x2,-(y1*ce-z2*se),y1*se+z2*ce]}};
/* plano tangente a la cabeza en una dirección: sirve para pintar ojos y manchas con la perspectiva correcta */
const plano=(P,az,el,k=1)=>{const ce=cos(el),n=[sin(az)*ce,sin(el),cos(az)*ce],u=[cos(az),0,-sin(az)],v=[-sin(az)*sin(el),ce,-cos(az)*sin(el)],c=P(n[0]*k,n[1]*k,n[2]*k),U=P(...u),V=P(...v);return{c,U,V,z:P(...n)[2]}};
const en=(g,T,f)=>{g.save();g.transform(T.U[0],T.U[1],-T.V[0],-T.V[1],T.c[0],T.c[1]);f();g.restore()};
const ov=(g,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,max(.001,a),max(.001,b),r,0,TAU)};
const pinta=(g,f,l,s=INK)=>{if(f){g.fillStyle=f;g.fill()}if(l){g.strokeStyle=s;g.lineWidth=l;g.stroke()}};
/* ---------- cabeza: centro en 0,0 y radio 1 ---------- */
function cabeza(g,o){const{kind='dog',yaw=0,pitch=0,roll=0,open=1,curve=0,mouth=0,brow=0,px=0,py=0,hat=0,earL=0,earR=0,lw=.09,el=.10,hatS=0,mask=0}=o,C=PAL[kind],P=cam(yaw,pitch,el),dog=kind==='dog';
 g.save();g.rotate(roll);g.lineJoin=g.lineCap='round';
 const RX=dog?1.03:1.08,RY=dog?.97:.90;
 const oreja=s=>{const f=s<0?earL:earR;
  if(dog){const a=P(s*.90,.52,-.10),t=.13+f,b=P(s*(.90+sin(t)*1.24),.52-cos(t)*1.24,.02),L=hypot(b[0]-a[0],b[1]-a[1])||1,d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-d[1],d[0]],w=mix(.33,.50,abs(sin(yaw)))*1.12,q=(k,m)=>[a[0]+d[0]*k*L+n[0]*m,a[1]+d[1]*k*L+n[1]*m];
   g.beginPath();g.moveTo(...q(-.08,.20));g.bezierCurveTo(...q(.25,w*1.02),...q(1.03,w*1.28),...q(1.03,0));g.bezierCurveTo(...q(1.03,-w*1.28),...q(.25,-w*1.02),...q(-.08,-.20));g.quadraticCurveTo(...q(-.22,0),...q(-.08,.20));g.closePath();pinta(g,C.e,0);
   g.save();g.clip();g.fillStyle=C.es;g.beginPath();g.moveTo(...q(.15,-w*1.6));g.bezierCurveTo(...q(.5,-w*.3),...q(.86,w*.1),...q(1.2,w*1.2));g.lineTo(...q(1.3,-w*1.6));g.closePath();g.fill();g.restore();
   g.beginPath();g.moveTo(...q(-.08,.20));g.bezierCurveTo(...q(.25,w*1.02),...q(1.03,w*1.28),...q(1.03,0));g.bezierCurveTo(...q(1.03,-w*1.28),...q(.25,-w*1.02),...q(-.08,-.20));pinta(g,0,lw)}
  else{const h=kind==='fox'?1.66:1.46,a=P(s*.86,.42,-.26),b=P(s*.20,.88,.20),t=P(s*(kind==='fox'?.80:.80)+f*.3,h,-.10);const pa=()=>{g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(mix(a[0],t[0],.6)+s*cos(yaw)*.06,mix(a[1],t[1],.5),t[0],t[1]);g.quadraticCurveTo(mix(b[0],t[0],.6),mix(b[1],t[1],.55),b[0],b[1]);g.closePath()};pa();pinta(g,C.e,lw);
   if(kind==='fox'){g.save();g.clip();g.fillStyle=C.es;g.beginPath();g.arc(t[0],t[1],.50,0,TAU);g.fill();g.restore();pa();pinta(g,0,lw)}
   if(cos(yaw)>.15){g.beginPath();const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];const k=(p,u)=>[mix(m[0],p[0],u),mix(m[1],p[1],u)];g.moveTo(...k(a,.45));g.lineTo(...k(t,kind==='fox'?.55:.66));g.lineTo(...k(b,.45));g.closePath();g.fillStyle=kind==='fox'?C.w:C.es;g.fill()}}};
 const zL=P(-.8,.3,-.1)[2],zR=P(.8,.3,-.1)[2],lim=dog?-.36:-9,hocico=P(0,-.3,1),atras=hocico[2]<-.02;
 const morro=()=>{if(kind==='dog'){const j=P(0,-.62,.80),m=mouth;if(m>.03){ov(g,j[0],j[1]+.10*m,.27*max(.35,abs(cos(yaw)))+.05,.12+.24*m);pinta(g,'#7c1f22',lw);g.save();g.clip();ov(g,j[0],j[1]+.24*m+.06,.19*max(.45,abs(cos(yaw)))+.03,.13+.16*m);pinta(g,'#ff8592',0);g.restore();if(m>.55){const k=(m-.55)/.45;ov(g,j[0]+.02,j[1]+.30*m+.03,.15,.10+.17*k);pinta(g,'#ff8592',lw*.8);g.beginPath();g.moveTo(j[0]+.02,j[1]+.22*m);g.lineTo(j[0]+.02,j[1]+.30*m+.10*k);pinta(g,0,lw*.45,'#d9566a');}}
   const a=P(-.215,-.32,.93),b=P(.215,-.32,.93),c=P(0,-.10,.92),r=.345,far=a[2]<b[2]?a:b,near=a[2]<b[2]?b:a;for(const q of[far,near]){ov(g,q[0],q[1],r,r*.88);pinta(g,0,lw*2)}ov(g,c[0],c[1],.27,.25);pinta(g,C.w,0);for(const q of[far,near]){ov(g,q[0],q[1],r,r*.88);pinta(g,C.ws,0);ov(g,q[0]-.02,q[1]-.045,r*.95,r*.80);pinta(g,C.w,0)}
   const n=P(0,-.04,1.22),k=P(0,-.36,1.27),u=P(0,-.56,1.18);if(n[2]>.1){g.beginPath();g.moveTo(n[0],n[1]);g.quadraticCurveTo(k[0],k[1],u[0],u[1]);pinta(g,0,lw*.72);g.fillStyle='#c98f63';for(const s of[-1,1])for(const[x,y]of[[.24,-.30],[.33,-.38],[.22,-.43]]){const f=P(s*x,y,1.20);if(f[2]>.55){g.beginPath();g.arc(f[0],f[1],.026,0,TAU);g.fill()}}}
   const w=mix(.17,.235,abs(cos(yaw)));ov(g,n[0],n[1],w,.165);pinta(g,'#2b1512',lw*.7);ov(g,n[0]-w*.30,n[1]-.065,w*.36,.045,-.25);pinta(g,'#ffffffd8',0)}
  else if(kind==='cat'){const a=P(-.13,-.26,.96),b=P(.13,-.26,.96);for(const q of[a,b]){ov(g,q[0],q[1],.20,.165);pinta(g,0,lw*1.6)}for(const q of[a,b]){ov(g,q[0],q[1],.20,.165);pinta(g,C.w,0)}const n=P(0,-.13,1.10);if(n[2]>0){g.beginPath();g.moveTo(n[0]-.10,n[1]-.05);g.quadraticCurveTo(n[0],n[1]-.10,n[0]+.10,n[1]-.05);g.lineTo(n[0],n[1]+.07);g.closePath();pinta(g,'#f0788a',lw*.6);for(const s of[-1,1])for(const y of[-.22,-.34]){const p=P(s*.32,y,.92),q=P(s*1.12,y+(y<-.3?-.10:.06),.62);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);pinta(g,0,lw*.45)}}}
  else{const n=P(0,-.30,1.52),a=P(-.40,-.30,.80),b=P(.40,-.30,.80),t=P(0,.02,.98),u=P(0,-.58,.88);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(mix(a[0],n[0],.6),a[1]-.06,n[0]-.03,n[1]-.12);g.quadraticCurveTo(n[0]+.13,n[1],n[0]+.02,n[1]+.12);g.quadraticCurveTo(u[0],u[1]+.10,mix(a[0],u[0],.4),u[1]);g.closePath();pinta(g,0,lw*2);g.beginPath();g.moveTo(b[0],b[1]);g.quadraticCurveTo(mix(b[0],n[0],.6),b[1]-.06,n[0]+.03,n[1]-.12);g.quadraticCurveTo(n[0]-.13,n[1],n[0]-.02,n[1]+.12);g.quadraticCurveTo(u[0],u[1]+.10,mix(b[0],u[0],.4),u[1]);g.closePath();pinta(g,0,lw*2);
   ov(g,mix(t[0],u[0],.5),mix(t[1],u[1],.5)+.02,.36,.30);pinta(g,C.w,0);for(const q of[a,b]){g.beginPath();g.moveTo(q[0],q[1]);g.quadraticCurveTo(mix(q[0],n[0],.6),q[1]-.06,n[0],n[1]-.12);g.quadraticCurveTo(n[0]+(q===a?.13:-.13),n[1],n[0],n[1]+.12);g.quadraticCurveTo(u[0],u[1]+.10,mix(q[0],u[0],.4),u[1]);g.closePath();pinta(g,C.w,0)}if(n[2]>-.1){ov(g,n[0],n[1]-.04,.15,.125);pinta(g,'#2b1512',lw*.6);ov(g,n[0]-.04,n[1]-.08,.05,.03);pinta(g,'#ffffffd0',0)}}};
 if(zL<=lim||!dog)oreja(-1);if(zR<=lim||!dog)oreja(1);if(atras)morro();
 ov(g,0,0,RX,RY);pinta(g,C.s,0);g.save();g.clip();ov(g,-.07,-.12,RX*.99,RY*.97);pinta(g,C.b,0);
 const tira=(L,c,za=0,ze=0)=>{if(P(sin(za)*cos(ze),sin(ze),cos(za)*cos(ze))[2]<-.42)return;g.beginPath();for(const[az,e]of L){let p=P(sin(az)*cos(e),sin(e),cos(az)*cos(e));if(p[2]<0){const h=hypot(p[0],p[1])||1;p=[p[0]/h*1.2,p[1]/h*1.2]}g.lineTo(p[0]*RX,p[1]*RY)}g.closePath();g.fillStyle=c;g.fill()};
 if(dog){const W=[[1.50,.9],[1.2,.36],[.9,.17],[.6,.11],[.3,.10],[.05,.22],[-.2,.52],[-.5,.72],[-.9,.7]];tira([...W.map(([e,w])=>[-w,e]),...W.slice().reverse().map(([e,w])=>[w,e])],C.w)}
 else if(kind==='fox'){for(const s of[-1,1])tira([[s*.10,-.02],[s*.42,.02],[s*.85,-.02],[s*1.35,-.25],[s*1.3,-.8],[s*.6,-1.2],[s*.1,-1.0]],C.w,s*.75,-.4)}
 else for(const[a,b,e0,e1]of[[-.10,.10,1.5,.72],[.26,.42,1.25,.78],[-.42,-.26,1.25,.78],[1.25,1.45,.30,.12],[1.25,1.45,-.10,-.26],[-1.45,-1.25,.30,.12],[-1.45,-1.25,-.10,-.26],[2.7,3.6,.6,.42],[2.7,3.6,.15,-.03],[2.7,3.6,-.3,-.48]])tira([[a,e0],[b,e0],[(a+b)/2+(b-a)*.35,e1],[(a+b)/2-(b-a)*.35,e1]],C.k,(a+b)/2,(e0+e1)/2);
 if(mask||kind==='cat'){const q=(a,e)=>P(sin(a)*cos(e),sin(e),cos(a)*cos(e)),hi=a=>.47-.12*max(0,1-abs(a)*2.2),lo=a=>-.04+.09*max(0,1-abs(a)*2.2);g.fillStyle=g.strokeStyle='#3a2c36';g.lineWidth=.02;for(let k=0;k<26;k++){const a=-PI+k*TAU/26,b=a+TAU/26,back=abs(a+TAU/52)>1.5,h=x=>back?.30:hi(x),l=x=>back?.16:lo(x);const Q=[q(a,h(a)),q(b,h(b)),q(b,l(b)),q(a,l(a))];if(Q.some(z=>z[2]<-.06))continue;g.beginPath();for(const z of Q)g.lineTo(z[0]*RX,z[1]*RY);g.closePath();g.fill();g.stroke()}}
 g.restore();ov(g,0,0,RX,RY);pinta(g,0,lw);
 /* ojos */
 const ez=dog?.34:.40,ee=dog?.30:.20,ex=dog?.268:.215,ey=dog?.345:.215;
 for(const s of[-1,1]){const T=plano(P,s*ez,ee,.985);if(T.z<.10)continue;const az=ex,al=ey;
  if(open>.16){const H=al*(.30+.70*min(1,open));g.save();g.beginPath();en(g,T,()=>{g.ellipse(0,(al-H)*.55,az,H,0,0,TAU)});g.fillStyle=dog?'#fff':'#ffe26b';g.fill();g.save();g.clip();
    const qx=clamp(px,-1,1)*az*.36,qy=clamp(py,-1,1)*al*.32+(al-H)*.4;en(g,T,()=>{const R=dog?az*.74:az*.52,Q=dog?az*.90:az*.86;g.beginPath();g.ellipse(qx-s*az*.08,qy+.01,R,Q,0,0,TAU);g.fillStyle='#2b1410';g.fill();if(dog){g.beginPath();g.ellipse(qx-s*az*.08,qy+Q*.42,R*.66,Q*.40,0,0,TAU);g.fillStyle='#8a4a1e';g.fill();}g.beginPath();g.ellipse(qx-s*az*.08-R*.30,qy-Q*.38,R*.38,R*.42,0,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.ellipse(qx-s*az*.08+R*.36,qy+Q*.34,R*.17,R*.17,0,0,TAU);g.fill();
     /* párpado según la ceja: triste cae afuera, enojado cae adentro */
     if(abs(brow)>.05||!dog){const k=dog?brow:max(.45,brow),y0=-al*(1-.62*abs(k));g.beginPath();g.moveTo(-az*1.6,-al*1.6);g.lineTo(az*1.6,-al*1.6);const inn=-s*az*1.3,out=s*az*1.3;g.lineTo(k>0?inn:out,y0+al*.34);g.lineTo(k>0?out:inn,y0-al*.42);g.closePath();const x1=k>0?inn:out,x2=k>0?out:inn;g.beginPath();g.moveTo(x1,-al*2);g.lineTo(x2,-al*2);g.lineTo(x2,y0-al*.42);g.lineTo(x1,y0+al*.34);g.closePath();g.fillStyle=dog?C.b:'#3a2c36';g.fill()}});g.restore();
    if(abs(brow)>.05||!dog){const k=dog?brow:max(.45,brow),y0=-al*(1-.62*abs(k)),inn=-s*az*1.0,out=s*az*1.0;g.save();g.beginPath();en(g,T,()=>{g.ellipse(0,(al-H)*.55,az,H,0,0,TAU)});g.clip();g.beginPath();en(g,T,()=>{g.moveTo(k>0?inn:out,y0+al*.30);g.lineTo(k>0?out:inn,y0-al*.38)});pinta(g,0,lw*.8);g.restore()}
    g.beginPath();en(g,T,()=>{g.ellipse(0,(al-H)*.55,az,H,0,0,TAU)});pinta(g,0,lw*.78);g.restore()}
  else{const c=curve>=0?1:-1,k=max(.35,abs(curve));g.beginPath();en(g,T,()=>{g.moveTo(-az*1.02,al*(.18*c));g.quadraticCurveTo(0,al*(.18*c-1.05*c*k),az*1.02,al*(.18*c))});pinta(g,0,lw*1.15)}
  if(dog){const B=plano(P,s*(ez+.05),ee+.60,1.0),t=brow*.13;g.beginPath();en(g,B,()=>{g.moveTo(-s*.12,.03+t*.9+(open<.16&&curve>0?-.03:0));g.quadraticCurveTo(0,-.05-abs(t)*.2,s*.13,.03-t*.9)});if(B.z>.1)pinta(g,0,lw*.95,'#7a3c12')}}
 if(!atras)morro();
 if(dog){if(zL>lim)oreja(-1);if(zR>lim)oreja(1)}
 if(hat){const Q=cam(0,pitch,el),pts=[];for(let i=0;i<=14;i++){const t=PI*(-.04+1.08*i/14);pts.push(Q(-.78*cos(t),.74,.78*sin(t)))}const a=pts[0],b=pts.at(-1),t=P(.95,1.02,-.35),tx=t[0]+hatS*.35,ty=t[1]+.02+abs(hatS)*.1,k=tx>=0?1:-1;
  g.beginPath();g.moveTo(a[0]+.03,a[1]);g.bezierCurveTo(-.78,-1.40,-.40-.1*k,-1.92,k*.18,-1.84);g.bezierCurveTo(k*.58,-1.78,mix(tx,k,.2)*.96+k*.14,-1.52,tx,ty);g.bezierCurveTo(tx-k*.18,ty-.24,k*.66,-1.34,k*.56,-1.16);g.lineTo(b[0]-.03,b[1]);g.closePath();
  if(k<0){g.beginPath();g.moveTo(b[0]-.03,b[1]);g.bezierCurveTo(.78,-1.40,.50,-1.92,-.18,-1.84);g.bezierCurveTo(-.58,-1.78,mix(tx,-1,.2)*.96-.14,-1.52,tx,ty);g.bezierCurveTo(tx+.18,ty-.24,-.66,-1.34,-.56,-1.16);g.lineTo(a[0]+.03,a[1]);g.closePath()}
  pinta(g,'#e8402f',lw);g.save();g.clip();g.beginPath();g.ellipse(k*.60,-.86,.36,.95,k*.35,0,TAU);g.fillStyle='#c42a20';g.fill();g.restore();
  g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));pinta(g,0,.27+lw*1.9);pinta(g,0,.27,'#e9dfd8');g.save();g.translate(0,-.035);g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*.99,p[1]));pinta(g,0,.20,'#fff');g.restore();ov(g,tx,ty+.06,.20,.20);pinta(g,'#fff',lw)}
 if(o.corona){const Q=cam(0,pitch,el),y=.80,R=.52,A=[],B=[];for(let i=0;i<=8;i++){const t=PI*i/8,x=-R*cos(t),z=R*sin(t);A.push(Q(x,y,z));B.push(Q(x*1.12,y+(i%2?.30:.62),z*1.12))}g.beginPath();A.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=8;i>=0;i--)g.lineTo(B[i][0],B[i][1]);g.closePath();pinta(g,'#ffce3a',lw);ov(g,A[4][0],A[4][1]-.16,.08,.08);pinta(g,'#ff4a5c',lw*.5)}
 g.restore()}
/* ---------- cuerpo que camina ----------
 o.f y o.b: hombros y caderas en el suelo (unidades de celda, relativas al origen); la espalda se curva sola al doblar */
function andar(g,o){const{kind='dog',f=[0,.17],b=[0,-.17],yaw=0,by=yaw,ph=0,run=1,alto=0,hr=.31,lw=.026,cola=0,sit=0}=o,C=PAL[kind],dog=kind==='dog',cat=kind==='cat';
 const HF=[sin(yaw),cos(yaw)*.8],HB=[sin(by),cos(by)*.8],r1=cat?.15:.185,r2=cat?.155:.18,h1=.27,h2=.27,bob=abs(sin(ph))*.045*run+alto;
 const N=(v,k)=>[v[1]/.8*k,-v[0]*k*.8],L=[];g.lineJoin=g.lineCap='round';
 const c1=[f[0],f[1]-h1-bob],c2=[b[0],b[1]-h2-bob*.8];
 for(const[p,H,del]of[[f,HF,1],[b,HB,0]])for(const s of[-1,1]){const n=N(H,.115*s),t=ph+(((s>0)===!!del)?0:PI),st=sin(t)*.125*run,up=max(0,cos(t))*.10*run,x=p[0]+n[0]+H[0]*st,y=p[1]+n[1]+H[1]*st;
  L.push([y+(del?.02:-.02),()=>{const top=[p[0]+n[0]*.9,p[1]+n[1]*.6-.19-bob],ft=[x,y-.045-up-alto],m=[mix(top[0],ft[0],.5)+H[0]*(del?.03:-.03),mix(top[1],ft[1],.5)];const w=.115;g.beginPath();g.moveTo(...top);g.quadraticCurveTo(...m,...ft);pinta(g,0,w+lw*2);g.beginPath();g.ellipse(ft[0]+H[0]*.03,ft[1]+.01,.088,.062,0,0,TAU);pinta(g,0,lw*2);pinta(g,0,.001);
   g.beginPath();g.moveTo(...top);g.quadraticCurveTo(...m,...ft);pinta(g,0,w,kind==='fox'?C.p:dog?(del?C.w:C.b):C.b);g.beginPath();g.ellipse(ft[0]+H[0]*.03,ft[1]+.01,.088,.062,0,0,TAU);g.fillStyle=C.p;g.fill();if(dog&&!del){g.beginPath();g.moveTo(mix(m[0],ft[0],.45),mix(m[1],ft[1],.45));g.lineTo(...ft);pinta(g,0,w,C.w)}}])}
 /* cola */
 L.push([b[1]-HB[1]*.20+(HB[1]>.2?-.2:.12),()=>{const a=[b[0]-HB[0]*.13,b[1]-HB[1]*.13-h2-.05-bob],w=cola,n=N(HB,1);
  if(kind==='fox'){const z=max(0,-HB[1]),e=[a[0]-HB[0]*.42+n[0]*w*.16+z*.12,a[1]-HB[1]*.36-.12-z*.30+n[1]*w*.16],d=[e[0]-a[0],e[1]-a[1]],l=hypot(...d)||1,q=[-d[1]/l*.15,d[0]/l*.15],tip=[a[0]+d[0]*1.28,a[1]+d[1]*1.28-.05];const pa=()=>{g.beginPath();g.moveTo(...a);g.bezierCurveTo(a[0]+q[0]*.8+d[0]*.3,a[1]+q[1]*.8+d[1]*.3,e[0]+q[0]*1.5,e[1]+q[1]*1.5,...tip);g.bezierCurveTo(e[0]-q[0]*1.5,e[1]-q[1]*1.5,a[0]-q[0]*.8+d[0]*.3,a[1]-q[1]*.8+d[1]*.3,...a);g.closePath()};pa();pinta(g,C.b,0);g.save();g.clip();g.beginPath();g.arc(tip[0],tip[1],l*.46,0,TAU);g.fillStyle=C.w;g.fill();g.restore();pa();pinta(g,0,lw);return}
  const T=[a[0]-HB[0]*.20+n[0]*w*.15,a[1]-HB[1]*.16-.30+n[1]*w*.08],m=[a[0]-HB[0]*.20,a[1]-HB[1]*.16-.06],t2=cat?[T[0]+.05+w*.05,T[1]-.12]:T;const cu=()=>{g.beginPath();g.moveTo(...a);if(cat)g.bezierCurveTo(...m,T[0]-.10,T[1]+.02,...t2);else g.quadraticCurveTo(...m,...t2)};
  cu();pinta(g,0,.075+lw*2);cu();pinta(g,0,.075,dog?C.k:C.b);if(dog){g.beginPath();g.moveTo(mix(m[0],T[0],.62),mix(m[1],T[1],.62));g.lineTo(...T);pinta(g,0,.075,C.w)}else{g.beginPath();g.moveTo(mix(m[0],t2[0],.85),mix(m[1],t2[1],.85));g.lineTo(...t2);pinta(g,0,.075,C.k)}}]);
 /* tronco */
 L.push([(f[1]+b[1])/2,()=>{const d=[c2[0]-c1[0],c2[1]-c1[1]],l=hypot(...d),a=atan2(d[1],d[0]),k=l>abs(r1-r2)?Math.acos(clamp((r1-r2)/max(l,.001),-1,1)):PI/2;const pa=(e=0,ox=0,oy=0)=>{g.beginPath();g.arc(c1[0]+ox,c1[1]+oy,r1+e,a+k,a-k);g.arc(c2[0]+ox,c2[1]+oy,r2+e,a-k,a+k);g.closePath()};
  pa();pinta(g,dog?C.b:C.b,0);g.save();g.clip();
  /* vientre y pecho claros */
  g.fillStyle=C.w;const vf=max(0,HF[1]);if(abs(d[0])>.08||HF[1]>-.2){g.beginPath();g.ellipse(mix(c1[0],c2[0],.5),mix(c1[1],c2[1],.5)+.20,l*.55+.16,.10,a>PI/2||a<-PI/2?a+PI:a,0,TAU);g.fill()}if(HF[1]>-.55){g.beginPath();g.ellipse(c1[0]+HF[0]*.13,c1[1]+HF[1]*.10+.05,.12+.02*vf,.14,0,0,TAU);g.fill()}
  if(dog){g.fillStyle=C.k;const q=[mix(c1[0],c2[0],.42),mix(c1[1],c2[1],.42)],z=[mix(c1[0],c2[0],1.02),mix(c1[1],c2[1],1.02)];g.beginPath();g.lineWidth=.25;g.strokeStyle=C.k;g.moveTo(q[0],q[1]-.10);g.lineTo(z[0],z[1]-.09);g.stroke()}
  else if(cat){g.strokeStyle=C.k;g.lineWidth=.045;for(const u of[.25,.55,.85]){const x=mix(c1[0],c2[0],u),y=mix(c1[1],c2[1],u),n=[-d[1]/(l||1),d[0]/(l||1)];g.beginPath();if(abs(d[0])>abs(d[1])){g.moveTo(x,y-.2);g.lineTo(x+.015,y-.02)}else{g.moveTo(x-.09,y-.10);g.quadraticCurveTo(x,y-.15,x+.09,y-.10)}g.stroke()}}
  g.restore();pa();pinta(g,0,lw)}]);
 /* cuello, collar y cabeza */
 const hx=f[0]+HF[0]*.11+(o.hx||0),hy=f[1]+HF[1]*.07-.585-bob*1.25+(o.hy||0);
 L.push([f[1]+HF[1]*.12+(HF[1]>-.45?.16:-.03),()=>{if(dog){const x=mix(c1[0],hx,.36),y=mix(c1[1],hy,.36)+.02;g.beginPath();g.ellipse(x,y,.155,.075,HF[0]*-.25,0,TAU);pinta(g,o.col||'#e8402f',lw);if(HF[1]>-.1){g.beginPath();g.arc(x+HF[0]*.13,y+.085,.042,0,TAU);pinta(g,'#ffce3a',lw*.7)}}
  g.save();g.translate(hx,hy);g.scale(hr,hr);cabeza(g,{...o.h,kind,yaw:o.hyaw??yaw,lw:lw/hr*1.02});g.restore()}]);
 L.sort((p,q)=>p[0]-q[0]);for(const q of L)q[1]()}
/* ---------- gaviota en vuelo ---------- */
function gaviota(g,o){const{ph=0,back=false,lw=.03}=o,w=sin(ph),u=.05-.24*w;g.lineJoin=g.lineCap='round';
 for(const s of[-1,1]){const e=[s*.36,-u*.9-.06],t=[s*.72,-u*2.0+.10+.10*w];const pa=()=>{g.beginPath();g.moveTo(s*.07,-.09);g.quadraticCurveTo(s*.20,-u-.18,e[0],e[1]-.05);g.quadraticCurveTo(s*.58,e[1]-.04,...t);g.quadraticCurveTo(s*.46,e[1]+.17,s*.30,e[1]+.15);g.quadraticCurveTo(s*.18,.06,s*.06,.10);g.closePath()};pa();pinta(g,'#c9d3df',0);g.save();g.clip();g.beginPath();g.arc(t[0],t[1],.21,0,TAU);g.fillStyle='#4a4550';g.fill();g.restore();pa();pinta(g,0,lw)}
 g.beginPath();g.moveTo(-.09,-.20);g.lineTo(.09,-.20);g.lineTo(.13,-.36);g.lineTo(0,-.31);g.lineTo(-.13,-.36);g.closePath();pinta(g,'#fff',lw);
 ov(g,0,0,.155,.235);pinta(g,'#fff',lw);const y=back?-.20:.18;ov(g,0,y,.145,.135);pinta(g,'#fff',lw);if(!back){g.beginPath();g.moveTo(-.055,y+.045);g.lineTo(.055,y+.045);g.lineTo(0,y+.19);g.closePath();pinta(g,'#ffb02e',lw*.8);for(const s of[-1,1]){ov(g,s*.062,y-.015,.03,.036);pinta(g,'#2b1410',0);g.beginPath();g.moveTo(s*.025,y-.055);g.lineTo(s*.105,y-.095);pinta(g,0,lw*.8)}}}
/* ---------- beagle sentado de frente (portada y desafíos): cabeza de radio 1 en 0,0 ---------- */
function sentado(g,o){const lw=.085,C=PAL.dog,br=o.br||0,w=o.cola||0;g.save();g.lineJoin=g.lineCap='round';
 /* cola */
 const T=[1.62+w*.34,1.42-abs(w)*.08];const cu=()=>{g.beginPath();g.moveTo(.72,3.02);g.bezierCurveTo(1.45,3.05,1.50+w*.10,2.35,...T)};cu();pinta(g,0,.34+lw*2);cu();pinta(g,0,.34,C.k);g.beginPath();g.moveTo(mix(1.50,T[0],.55),mix(2.0,T[1],.55));g.quadraticCurveTo(mix(1.50,T[0],.8),mix(2.0,T[1],.8),...T);pinta(g,0,.34,C.w);
 g.save();g.translate(0,3.2);g.scale(1+br*.4,1+br);g.translate(0,-3.2);
 /* ancas */
 for(const s of[-1,1]){g.beginPath();g.ellipse(s*.86,2.62,.56,.62,s*.18,0,TAU);pinta(g,C.s,0);g.save();g.clip();g.beginPath();g.ellipse(s*.80,2.54,.55,.60,0,0,TAU);g.fillStyle=C.b;g.fill();g.restore();g.beginPath();g.ellipse(s*.86,2.62,.56,.62,s*.18,0,TAU);pinta(g,0,lw);g.beginPath();g.ellipse(s*1.02,3.14,.44,.215,s*.06,0,TAU);pinta(g,C.w,lw);for(const k of[.14,.32]){g.beginPath();g.moveTo(s*(1.02+k*.9-.05),3.12);g.lineTo(s*(1.04+k*.9-.05),3.27);pinta(g,0,lw*.7)}}
 /* tronco */
 const tr=()=>{g.beginPath();g.moveTo(-.50,.86);g.bezierCurveTo(-.92,1.55,-1.02,2.35,-.80,2.95);g.quadraticCurveTo(0,3.22,.80,2.95);g.bezierCurveTo(1.02,2.35,.92,1.55,.50,.86);g.closePath()};tr();pinta(g,C.b,0);g.save();g.clip();g.fillStyle=C.k;for(const s of[-1,1]){g.beginPath();g.ellipse(s*1.02,1.75,.40,.92,s*-.12,0,TAU);g.fill()}g.fillStyle=C.ws;g.beginPath();g.ellipse(.03,2.12,.60,1.30,0,0,TAU);g.fill();g.fillStyle=C.w;g.beginPath();g.ellipse(-.04,2.05,.58,1.30,0,0,TAU);g.fill();g.restore();tr();pinta(g,0,lw);
 /* patas delanteras */
 for(const s of[-1,1]){const pa=()=>{g.beginPath();g.moveTo(s*.60,1.98);g.bezierCurveTo(s*.66,2.45,s*.60,2.80,s*.62,3.02);g.bezierCurveTo(s*.88,3.10,s*.80,3.42,s*.42,3.42);g.bezierCurveTo(s*.06,3.42,s*.04,3.14,s*.16,3.02);g.bezierCurveTo(s*.12,2.70,s*.12,2.5,s*.10,2.30)};pa();g.fillStyle=C.w;g.fill();pinta(g,0,lw);for(const k of[.32,.52]){g.beginPath();g.moveTo(s*k,3.22);g.lineTo(s*k,3.38);pinta(g,0,lw*.7)}}
 g.beginPath();g.moveTo(-.18,1.62);g.quadraticCurveTo(-.10,1.78,0,1.66);g.quadraticCurveTo(.10,1.78,.18,1.62);pinta(g,0,lw*.6,'#d8c4ae');
 /* collar */
 g.beginPath();g.moveTo(-.60,.98);g.quadraticCurveTo(0,1.36,.60,.98);pinta(g,0,.24+lw*2);pinta(g,0,.24,'#e8402f');g.beginPath();g.arc(o.cola?w*.03:0,1.40,.18,0,TAU);pinta(g,'#ffce3a',lw*.9);ov(g,-.05,1.35,.05,.05);pinta(g,'#fff3c0',0);
 g.restore();
 g.save();g.translate(o.hx||0,-.12+(o.hy||0)-br*2.2);g.scale(1.2,1.2);cabeza(g,{...o.h,lw:lw/1.2});g.restore();g.restore()}
/* ---------- objetos del patio ---------- */
const flor=(g,x,y,r,c='#fff')=>{for(let i=0;i<6;i++){const a=i*TAU/6;ov(g,x+cos(a)*r*.62,y+sin(a)*r*.62,r*.42,r*.42);g.fillStyle=c;g.fill()}ov(g,x,y,r*.42,r*.42);g.fillStyle='#ffc531';g.fill()};
/* arbusto en una celda de lado 1, base en y=1 */
const arbusto=(g,v=0)=>{const lw=.045,D=v?[[.24,.60,.25],[.50,.40,.31],[.77,.58,.25],[.34,.76,.21],[.66,.77,.21]]:[[.23,.56,.25],[.55,.38,.30],[.78,.62,.24],[.30,.77,.21],[.62,.77,.22]];g.save();g.lineJoin='round';g.fillStyle='#1c3a0c33';ov(g,.52,.96,.50,.09);g.fill();for(const[x,y,r]of D){ov(g,x,y,r,r);pinta(g,0,lw*2,'#1f5a26')}for(const[x,y,r]of D){ov(g,x,y,r,r);g.fillStyle='#3a9a3c';g.fill()}for(const[x,y,r]of D){ov(g,x-.03,y-.045,r*.86,r*.84);g.fillStyle='#55b84a';g.fill()}for(const[x,y,r]of D.slice(0,3)){ov(g,x-.07,y-.10,r*.42,r*.34,-.5);g.fillStyle='#84d768';g.fill()}g.strokeStyle='#2f8232';g.lineWidth=.03;g.lineCap='round';for(const[x,y]of[[.62,.52],[.38,.62],[.72,.72]]){g.beginPath();g.arc(x,y,.07,.3,2.2);g.stroke()}if(v)for(const[x,y]of[[.33,.50],[.70,.44],[.52,.70]]){ov(g,x,y,.045,.045);pinta(g,'#ff6a5a',.02,'#8a2a20')}g.restore()};
/* casita: ancho 2, base en y=0 */
const casita=(g,b=0)=>{const lw=.055;g.save();g.lineJoin=g.lineCap='round';g.fillStyle='#1c3a0c3a';ov(g,.03,-.02,1.02,.16);g.fill();
 const cu=()=>{g.beginPath();g.moveTo(-.72,0);g.lineTo(-.76,-.98);g.lineTo(0,-1.62);g.lineTo(.76,-.98);g.lineTo(.72,0);g.closePath()};cu();pinta(g,'#ee5744',0);g.save();g.clip();g.fillStyle='#cf3d30';g.fillRect(.46,-1.7,.4,1.8);g.fillStyle='#cf3d3088';g.fillRect(-1,-1.30,2,.34);g.strokeStyle='#b43127';g.lineWidth=.028;for(const y of[-.24,-.49,-.74,-.99]){g.beginPath();g.moveTo(-.9,y);g.lineTo(.9,y);g.stroke()}for(const[x,y]of[[-.55,-.24],[-.62,-.74],[.58,-.49],[.52,-.99],[-.5,-1.2]]){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+.25);g.stroke()}g.restore();cu();pinta(g,0,lw);
 g.beginPath();g.moveTo(-.36,0);g.lineTo(-.36,-.46);g.arc(0,-.46,.36,PI,0);g.lineTo(.36,0);g.closePath();pinta(g,'#3a1a14',.17);pinta(g,'#3a1a14',.10,'#fff1dc');g.beginPath();g.ellipse(0,-.0,.30,.16,0,PI,0);g.fillStyle='#6b3a26';g.fill();
 const te=s=>{g.beginPath();g.moveTo(0,-1.98-b);g.lineTo(s*1.06,-1.06);g.quadraticCurveTo(s*1.08,-.90,s*.90,-.88);g.lineTo(0,-1.62-b);g.closePath()};for(const s of[-1,1]){te(s);pinta(g,s<0?'#ffb648':'#f0983a',lw);g.save();te(s);g.clip();g.strokeStyle='#c8701e';g.lineWidth=.03;for(const k of[.25,.5,.75]){const x=s*1.0*k,y=-1.86+.92*k;g.beginPath();g.moveTo(x,y-.2);g.lineTo(x-s*.10,y+.32);g.stroke()}g.restore()}
 g.save();g.translate(0,-1.13);hueso(g,.44,.045);g.restore();g.restore()};
/* hueso horizontal de ancho w centrado en 0,0 */
function hueso(g,w,lw){const r=w*.135,x=w*.5-r,y=r*.72,hh=r*.72,C=[[-x,-y],[-x,y],[x,-y],[x,y]];g.lineJoin='round';const F=c=>{g.fillStyle=c;for(const[a,b]of C){ov(g,a,b,r,r);g.fill()}g.fillRect(-x,-hh,x*2,hh*2)};
 for(const[a,b]of C){ov(g,a,b,r,r);pinta(g,0,lw*2)}g.beginPath();g.rect(-x,-hh,x*2,hh*2);pinta(g,0,lw*2);F('#f0c58c');g.save();g.beginPath();g.rect(-w,-w,w*2,w+hh*.28);for(const[a,b]of C)if(b>0){g.moveTo(a+r,b+r*.35);g.arc(a,b-r*.02,r*.86,0,TAU)}g.clip();F('#ffeccb');g.restore();g.beginPath();g.moveTo(-x*.62,-hh*.45);g.lineTo(x*.30,-hh*.45);g.lineCap='round';pinta(g,0,hh*.30,'#fffdf4')}
/* ---------- gestos: cada cuadro antiguo es ahora una pose y se pasa de una a otra sin saltos ---------- */
const POSE={n:{},pes:{open:0,curve:-.6},feliz:{open:0,curve:1,mouth:.85,pitch:-.10},risa:{open:0,curve:1,pitch:-.06},izq:{yaw:-.62,px:-.7},der:{yaw:.62,px:.7},guau:{mouth:1,roll:.17,yaw:.10,pitch:-.22,open:1.05,brow:.12},triste:{brow:-1,pitch:.20,open:.86,py:.45},ladea:{roll:-.20,pitch:-.06,py:-.35},jadea:{mouth:.72},jpes:{mouth:.72,open:0,curve:-.6},jizq:{yaw:-.58,px:-.7,mouth:.6},jder:{yaw:.58,px:.7,mouth:.6}};
const HOJA={dg:['n','pes','feliz','izq','der','guau','triste','ladea'],hd:['feliz','risa','jadea','jpes','jizq','jder']};
const CAMPO={yaw:9,pitch:11,roll:10,open:34,curve:34,mouth:17,brow:13,px:16,py:16};
/* muelle de personaje: suaviza la pose y mece orejas, gorro y cola */
const alma=()=>{const v={yaw:0,pitch:0,roll:0,open:1,curve:-.6,mouth:0,brow:0,px:0,py:0},s={o:v,to:{...v},eL:0,eR:0,vL:0,vR:0,hS:0,vH:0,t:Math.random()*9,bl:1+Math.random()*3,
 pose(p){const q=typeof p==='string'?POSE[p]:p;s.to={yaw:0,pitch:0,roll:0,open:1,curve:-.6,mouth:0,brow:0,px:0,py:0,...q};if(s.to.curve>0)v.curve=s.to.curve},
 paso(dt,ext=0){s.t+=dt;const y0=v.yaw,r0=v.roll,p0=v.pitch;let mv=0;for(const k in CAMPO){const d=s.to[k]-v[k];mv=max(mv,abs(d));v[k]+=d*(1-Math.exp(-dt*CAMPO[k]))}const dy=(v.yaw-y0)/max(dt,.004),dr=(v.roll-r0)/max(dt,.004),dp=(v.pitch-p0)/max(dt,.004);
  const F=(e,w,f)=>{w+=(-150*e-11*w+f)*dt;return[e+w*dt,w]};[s.eL,s.vL]=F(s.eL,s.vL,dy*7-dr*12+abs(dp)*8+ext);[s.eR,s.vR]=F(s.eR,s.vR,-dy*7+dr*12+abs(dp)*8+ext);[s.hS,s.vH]=F(s.hS,s.vH,-dy*8-dr*10);s.eL=clamp(s.eL,-.28,1.1);s.eR=clamp(s.eR,-.28,1.1);return mv+abs(s.vL)+abs(s.vR)},
 ver(x={}){return{...v,roll:v.roll,earL:s.eL,earR:s.eR,hatS:s.hS,...x}}};return s};
/* ---------- cabezas vivas en la página: cada elemento lleva su lienzo y solo se redibuja si algo se mueve ---------- */
const VIV=new Set(),RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;let corre=false,ult=0,nq=0;
const DISP={hd:(g,w,h,v)=>{const r=v.gorro?min(h*.305,w/2.85):min(h*.40,w/2.80);g.translate(w/2,v.gorro?h-r*1.42:h*.47);g.scale(r,r);cabeza(g,v.s.ver({hat:v.gorro}))},
 dg:(g,w,h,v)=>{const r=w*45/132;g.translate(w/2,h*61/132);g.scale(r,r);cabeza(g,v.s.ver({lw:.095}))}};
const mide=v=>{const w=v.el.clientWidth,h=v.el.clientHeight,d=min(2.5,root.devicePixelRatio||1);if(!w||!h)return false;const W=Math.round(w*d),H=Math.round(h*d);if(v.c.width!==W||v.c.height!==H){v.c.width=W;v.c.height=H;v.w=w;v.h=h;v.d=d;v.sucio=2}return true};
const vuelta=t=>{const dt=min(.05,(t-ult)/1000);ult=t;nq++;let vivo=0;for(const v of VIV){if(!v.el.isConnected){VIV.delete(v);continue}vivo++;if((nq+v.n)%20===0||!v.w)v.ve=v.el.offsetParent!==null||getComputedStyle(v.el).position==='fixed'?mide(v):false;if(!v.ve)continue;
  const m=RM?0:v.s.paso(dt,v.ext?v.ext(v,dt):0);if(RM)for(const k in v.s.to)v.s.o[k]=v.s.to[k];if(!v.siempre&&m<.012&&!v.sucio)continue;if(v.sucio)v.sucio--;v.g.setTransform(v.d,0,0,v.d,0,0);v.g.clearRect(0,0,v.w,v.h);v.dib(v.g,v.w,v.h,v,dt)}
 if(vivo)requestAnimationFrame(vuelta);else corre=false};
let vn=0;
const viva=(el,o={})=>{if(!el)return null;const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';el.style.background='none';el.append(c);const hoja=o.hoja||'hd',v={el,c,g:c.getContext('2d'),s:alma(),n:vn++,gorro:o.gorro?1:0,siempre:o.siempre&&!RM,ext:o.ext,dib:o.dib||DISP[hoja],sucio:3,w:0,ve:false,
  pose(f){v.s.pose(typeof f==='number'?HOJA[hoja][f]:f);v.sucio=RM?3:max(v.sucio,1)},mira(x,y){v.s.to.px=clamp(x,-1,1);v.s.to.py=clamp(y,-1,1)}};
 v.pose(o.f??0);Object.assign(v.s.o,v.s.to);el._v=v;VIV.add(v);if(!corre){corre=true;ult=performance.now();requestAnimationFrame(vuelta)}return v};
/* cambia de gesto: suave si la cabeza está viva, por cuadro si es una imagen */
const gesto=(e,f)=>{if(!e)return;if(e._v)e._v.pose(f);else e.style.setProperty('--f',f)};
root.Cari={viva,gesto,cabeza,andar,gaviota,sentado,arbusto,casita,hueso,flor,alma,POSE,HOJA,PAL,INK,pinta,ov};
})(typeof globalThis!=='undefined'?globalThis:this);
