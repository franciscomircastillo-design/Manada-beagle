/* Dos desafíos en tiempo real sobre el mismo patio: "Defensa" (tower defense con piezas) y "Paseo" (la manada en fila). */
function Patio(K){
const{$,A,fx,R,snd,ctr,bubble,sparks,confetti,dust,RM,xmas,bone}=K,TAU=Math.PI*2;
const cv=$('cv2'),g=cv.getContext('2d'),im=n=>{const i=new Image();i.src=n+'.webp';return i};
const pz=im('piezas'),C2=Cari,{cos,sin,hypot,atan2,PI}=Math,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const COL=['#f4604a','#ffb733','#53b1f7'],DK=['#b93a2a','#cf8412','#2c7cc4'],LT=['#ff9c88','#ffd982','#9ad5ff'];
let M=null,mode='',num=0,cell=40,dpr=1,ox=0,oy=0,W=8,H=10,raf=0,dead=true,last=0,shake=0,FXS=[],moved=false,ended=false,tk=0,wt=0,said={},face2T=0,topH=.8,botH=.7;
const CV={l:0,t:0};const scr=(x,y)=>({x:CV.l+ox+(x+.5)*cell,y:CV.t+oy+(y+.5)*cell});
const word=(t,big)=>{const s=document.createElement('span');s.className='wd2'+(big?' gr':'');s.textContent=t;for(const v of[...$('cvw2').querySelectorAll('.wd2')])v.remove();$('cvw2').append(s);A(s,[{transform:'scale(.2) rotate(-8deg)',opacity:0},{transform:'scale(1.2) rotate(3deg)',opacity:1,offset:.2},{transform:'scale(1)',opacity:1,offset:.75},{transform:'scale(1.1) translateY(-26px)',opacity:0}],big?1500:900);setTimeout(()=>s.remove(),RM?800:big?1480:880)};
const size=()=>{const v=$('duel');if(v.hidden||!M)return;const cs=getComputedStyle(v),bottom=mode==='d'?118:Math.max(84,v.clientHeight*.13);topH=mode==='d'?.85:.45;botH=mode==='d'?.75:.2;
 const free=v.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-$('dtop').offsetHeight-$('hud').offsetHeight-bottom;W=M.W;H=M.H;cell=Math.max(24,Math.min((Math.min(v.clientWidth,620)-20)/W,free/(H+topH+botH)));dpr=Math.min(2.5,devicePixelRatio||1);
 const w=cell*W+20,h=cell*(H+topH+botH);ox=10;oy=cell*topH;cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);const b=cv.getBoundingClientRect();CV.l=b.left;CV.t=b.top;suelo();if(mode==='d')for(let k=0;k<3;k++)carta(k)};
/* ---------- fondo fijo ---------- */
let bg=null,casa=null,seto=null;
const suelo=()=>{bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const q=bg.getContext('2d');q.scale(dpr,dpr);const x=ox-6,y=oy-6,w=W*cell+12,h=H*cell+12,noche=getComputedStyle($('duel')).getPropertyValue('--noche').trim()==='1';let z=num*97+7;const rn=()=>(z=(z*1103515245+12345)%2147483648)/2147483648;
 q.shadowColor='#1c3a0c66';q.shadowBlur=10*dpr;q.shadowOffsetY=4*dpr;q.fillStyle='#3f7f2c';q.beginPath();q.roundRect(x,y,w,h,20);q.fill();q.shadowColor='transparent';
 q.save();q.beginPath();q.roundRect(x+3.5,y+3.5,w-7,h-7,16.5);q.clip();q.fillStyle='#95d862';q.fillRect(x,y,w,h);for(let i=0;i<W*H;i++)if((i%W+(i/W|0))%2){q.fillStyle='#8acf57';q.beginPath();q.roundRect(ox+i%W*cell+1,oy+(i/W|0)*cell+1,cell-2,cell-2,cell*.2);q.fill()}
 q.lineCap='round';for(let i=0;i<W*H*.55;i++){const a=ox+rn()*W*cell,b=oy+rn()*H*cell,k=cell*(.07+rn()*.05);if(rn()<.16){C2.flor(q,a,b,cell*.10,rn()<.5?'#fff':'#ffd9ec');continue}q.strokeStyle=rn()<.6?'#6fb843':'#b6ea86';q.lineWidth=cell*.03;for(const d of[-1,0,1]){q.beginPath();q.moveTo(a+d*k*.5,b);q.lineTo(a+d*k*1.3,b-k*(d?1.3:1.9));q.stroke()}}
 if(noche){q.fillStyle='#101f5c80';q.fillRect(x,y,w,h)}q.restore();
 const mata=(a,b,k,v,z=q)=>{z.save();z.translate(a,b);z.scale(k,k);C2.arbusto(z,v);z.restore()};
 if(mode==='d'){seto=document.createElement('canvas');seto.width=cv.width;seto.height=Math.round(cell*1.4*dpr);const z=seto.getContext('2d');z.scale(dpr,dpr);for(let i=0;i<W;i++)mata(ox+(i-.07)*cell,oy-cell*.95,cell*1.14,i%3===1?1:0,z)}
 else for(let i=0;i<M.N;i++)if(M.wall[i]===1)mata(ox+(i%W-.07)*cell,oy+((i/W|0)-.12)*cell,cell*1.14,i%2);
 if(mode==='p'){const k=Math.round(cell*2.9*dpr);casa=document.createElement('canvas');casa.width=casa.height=k;const e=casa.getContext('2d');e.translate(k/2,k*.93);e.scale(k/2.55,k/2.55);C2.casita(e)}};
/* ---------- dibujo de animales y bloques ---------- */
const AN=new Map();let cuadro=0;
const angd=(a,b)=>atan2(sin(b-a),cos(b-a)),sua=(k,dt)=>1-Math.exp(-k*dt);
/* cada animal recuerda su posición, giro y paso: el lomo sigue a los hombros y las patas avanzan según lo que camina */
const ente=(id,x,y,ang=0)=>{let a=AN.get(id);if(!a){a={x,y,ang,bx:x-sin(ang)*.3,by:y-cos(ang)*.3,ph:Math.random()*6,run:0,v:0,t:Math.random()*9,bl:1+Math.random()*3,s:C2.alma(),q:'n',qt:0};AN.set(id,a)}a.c=cuadro;return a};
const gesto=(id,p,t=.6)=>{const a=AN.get(id);if(a){a.s.pose(p);a.qt=t;a.q=p}};
const anda=(a,x,y,dt,o)=>{const z=o.z;if(dt>0){const u=o.k?sua(o.k,dt):1,nx=mix(a.x,x,u),ny=mix(a.y,y,u),dx=nx-a.x,dy=ny-a.y,L=hypot(dx,dy),sp=Math.min(9,L/dt);a.x=nx;a.y=ny;a.t+=dt;a.v=mix(a.v,o.quieto?0:sp,sua(9,dt));
  const to=!o.quieto&&sp>.25?atan2(dx,dy):o.mira;if(to!==undefined&&to!==null)a.ang+=angd(a.ang,to)*sua(o.quieto?6:14,dt);a.run=mix(a.run,o.quieto?0:clamp(a.v/1.3,0,1),sua(10,dt));a.ph+=o.quieto?0:Math.min(L/z*7.2,dt*26);
  if(a.qt>0){a.qt-=dt;if(a.qt<=0)a.s.pose('n')}else if((a.bl-=dt)<=0){a.s.pose('pes');a.qt=.11;a.bl=1.6+Math.random()*3.4}
  a.s.paso(dt,-cos(a.ph*2)*a.run*15)}
 const fx=a.x+sin(a.ang)*.14*z,fy=a.y+cos(a.ang)*.11*z,T=.34*z,rx=fx-sin(a.ang)*T,ry=fy-cos(a.ang)*T;let bx=a.bx-fx,by=a.by-fy;const l=hypot(bx,by)||1;bx=fx+bx/l*T;by=fy+by/l*T;const w=dt>0?sua(o.quieto?8:3.5,dt):0;a.bx=mix(bx,rx,w);a.by=mix(by,ry,w);a.fx=fx;a.fy=fy;return a};
const dibuja=(a,o)=>{const z=o.z*(o.e||1),k=cell*z;g.save();g.translate(ox+(a.x+.5)*cell,oy+(a.y+.5+.30)*cell);if(o.a!==undefined&&o.a<1)g.globalAlpha=Math.max(0,o.a);g.scale(k,k);const f=[(a.fx-a.x)/o.z,(a.fy-a.y)/o.z*.8],b=[(a.bx-a.x)/o.z,(a.by-a.y)/o.z*.8],by=atan2(f[0]-b[0],(f[1]-b[1])/.8);
 C2.andar(g,{kind:o.kind||'dog',f,b,yaw:a.ang,by,hyaw:a.ang-.42*sin(a.ang)+(o.giro||0),ph:a.ph,run:a.run,alto:(o.alto||0)/z,cola:sin(a.t*(a.run>.3?13:o.feliz?17:5))*(o.feliz||a.run>.3?1:.5),col:o.col,lw:Math.max(.026,1.5/k),h:a.s.ver(o.h)});g.restore()};
const COLL=['#e8402f','#3f8fe8','#ffb020','#9a5be0','#2faa6a','#ef5fa5'];
const sombra=(x,y,r,a=.22,dy=.31)=>{g.fillStyle=`rgba(24,60,12,${a})`;g.beginPath();g.ellipse(ox+(x+.5)*cell,oy+(y+.5+dy)*cell,cell*r,cell*r*.40,0,0,TAU);g.fill()};
const bloque=(q,C,px,py,c,ty,al=1)=>{ // C: casillas [x,y] en unidades de celda
 const has=new Set(C.map(([a,b])=>a+','+b)),th=c*.13,p=c*.055,r=c*.22,ln=Math.max(1.6,c*.05);const cap=(dy,fill,e=0)=>{q.fillStyle=fill;for(const[a,b]of C){const x=px+a*c+p-e,y=py+b*c+p+dy-e,z=c-2*p+2*e;q.beginPath();q.roundRect(x,y,z,z,r+e);q.fill();if(has.has((a+1)+','+b))q.fillRect(x+z/2,y,c,z);if(has.has(a+','+(b+1)))q.fillRect(x,y+z/2,z,c)}};
 q.save();q.globalAlpha=al;cap(th*.75,'#1c3a0c38',ln*.5);cap(th*.1,C2.INK,ln);cap(-th,C2.INK,ln);cap(th*.1,DK[ty]);cap(-th,COL[ty]);q.fillStyle=LT[ty];for(const[a,b]of C){if(has.has(a+','+(b-1)))continue;const x=px+a*c,y=py+b*c-th;q.beginPath();q.roundRect(x+c*.18,y+c*.13,c*.40,c*.10,c*.05);q.fill();q.beginPath();q.arc(x+c*.70,y+c*.18,c*.05,0,TAU);q.fill()}q.restore()};
const cabeza=(q,x,y,z,o={})=>{const k=z*.345;q.save();q.translate(x,y-z*.04);q.scale(k,k);C2.cabeza(q,{lw:Math.max(.09,1.4/k),...o});q.restore()};
const HS=new Map(),caral=id=>{let h=HS.get(id);if(!h){h={s:C2.alma(),f:null,bl:1+Math.random()*4};HS.set(id,h)}h.c=cuadro;return h};
/* ================= DEFENSA ================= */
let anim={},look={},ruta=[],rt=0,drag=null,puntos=0;
const carta=k=>{const c=$('hand').children[k].firstElementChild,p=M.hand[k],z=Math.round(92*dpr);c.width=z;c.height=z;const q=c.getContext('2d');q.scale(dpr,dpr);$('hand').children[k].classList.toggle('vac',!p);if(!p)return;const w=Math.max(...p.c.map(a=>a[0]))+1,h=Math.max(...p.c.map(a=>a[1]))+1,s=Math.min(24,80/Math.max(w,h)),x=46-w*s/2,y=48-h*s/2;bloque(q,p.c,x,y,s,p.ty);const d=p.c[p.d];cabeza(q,x+(d[0]+.5)*s,y+(d[1]+.32)*s,s*1.12)};
const trazaRuta=()=>{ruta=[];const f=M.field;let b=0,m=1e9;for(let x=0;x<W;x++)if(f[x]<m-.01){m=f[x];b=x}let i=b,n=0;ruta.push([b,-.7]);while(i>=0&&n++<90){ruta.push([i%W,i/W|0]);const x=i%W,y=i/W|0;if(y===H-1){ruta.push([x,H-.3]);break}let nb=-1,mm=f[i];for(const[a,c]of[[0,1],[1,0],[-1,0],[0,-1]]){const X=x+a,Y=y+c;if(X<0||X>=W||Y<0||Y>=H)continue;if(f[Y*W+X]<mm){mm=f[Y*W+X];nb=Y*W+X}}i=nb}};
const hudD=()=>{const n=M.left(),k=M.wave+'|'+M.bones+'|'+n+'|'+(M.wave<0?Math.ceil(M.wt):'');if(said.h===k)return;said.h=k;$('mv').innerHTML=M.wave<0?`<b>${Math.max(0,Math.ceil(M.wt))}</b><span>prepárate</span>`:`<b>${M.wave+1}<small>/${said.of}</small></b><span>oleada</span>`;$('goals').innerHTML=`<div class="gl hs">${[0,1,2].map(i=>bone(i<M.bones)).join('')}<em>protege</em></div><div class="gl"><i class="an" style="--r:2"></i><b>${n}</b></div>`};
const pasoD=dt=>{M.step(dt);for(const e of M.ev){
 if(e.k==='mano'){carta(e.h);const s=$('hand').children[e.h];A(s.firstElementChild,[{transform:'translateY(40px) scale(.4)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none'}],{duration:320,easing:'ease-out'})}
 else if(e.k==='cambia'){for(let k=0;k<3;k++)carta(k)}
 else if(e.k==='pone'){for(const i of e.cells)anim[i]=0;snd('pone',{v:.8});const[a]=e.cells;for(const i of e.cells){const p=scr(i%W,(i/W|0)+.4);dust(p.x,p.y,cell*.8)}snd('yip',{v:.35,d:.05});trazaRuta();shake=Math.max(shake,2)}
 else if(e.k==='fila'){FXS.push({k:'fila',r:e.r,t:0,ms:520});shake=11;word(e.dogs.length>1?'¡A correr, manada!':'¡Fila completa!',true);snd('explota',{v:.55});snd('linea',{v:.7});if(e.dogs.length)snd('manada',{v:.75,d:.08,gap:.5});for(let x=0;x<W;x++){const p=scr(x,e.r);sparks(p.x,p.y,5,[...COL,'#ffd95a','#fff'],cell*5,x%2?'chip':'star',cell*.2)}trazaRuta()}
 else if(e.k==='rompe'){const p=scr(e.i%W,e.i/W|0);sparks(p.x,p.y,10,[COL[e.ty],DK[e.ty],LT[e.ty]],cell*4,'chip',cell*.24);snd('madera',{v:.7});if(e.dog)FXS.push({k:'salta',x:e.i%W,y:e.i/W|0,t:0,ms:800,id:'s'+Math.random()});trazaRuta()}
 else if(e.k==='ladra'){const z=M.D.find(q=>q.i===e.i);look[e.i]={f:Math.random()<.5?5:2,t:.2,hop:1};if(z)FXS.push({k:'onda',x0:z.x,y0:z.y-.25,x1:e.x,y1:e.y,t:0,ms:210});snd('guau',{v:.20+.06*Math.random(),r:.96+Math.random()*.16,gap:.16,pan:(e.i%W-3.5)/6})}
 else if(e.k==='lanza'){look[e.i]={f:2,t:.22,hop:1};snd('pelota',{v:.5,gap:.09})}
 else if(e.k==='pum'){FXS.push({k:'pum',x:e.x,y:e.y,t:0,ms:300});const p=scr(e.x,e.y);sparks(p.x,p.y,7,['#d9f06a','#fff','#c3e436'],cell*3.4,'chip',cell*.15);snd('nota2',{v:.22,r:.8,gap:.08})}
 else if(e.k==='aulla'){const z=e.i;look[z]={f:7,t:.45,hop:0};FXS.push({k:'aro',x:z%W,y:z/W|0,r:M.DOG[2].r,t:0,ms:620});snd('nota1',{v:.16,r:.75,gap:.4})}
 else if(e.k==='huye'){const p=scr(e.x,e.y);dust(p.x,p.y+cell*.2,cell);bubble($('cvw2'),p.x-CV.l,p.y-CV.t-cell*.5,'!');snd(e.e==='gaviota'?'gaviota':e.e==='gato'?(Math.random()<.5?'bufido':'miau'):'zorro',{v:e.e==='gato'?.34:.5,gap:.22,r:e.e==='jefe'?.7:1});if(e.e==='jefe'){word('¡Zorro mayor espantado!',true);shake=9}}
 else if(e.k==='roba'){shake=13;snd('roba',{v:.85});const p=scr(e.x,H-.2);sparks(p.x,p.y,12,['#e6b478','#c98a4c','#fff'],cell*4.5,'chip',cell*.2);bubble($('cvw2'),p.x-CV.l,p.y-CV.t-cell*.7,'¡Un hueso!');A($('goals'),[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'none'}],260)}
 else if(e.k==='golpe')snd('choque',{v:.4});
 else if(e.k==='oleada'){word(e.n===e.of?'¡Última oleada!':'Oleada '+e.n,true);snd('corno',{v:.6})}
 else if(e.k==='gana'||e.k==='pierde')fin(e.k==='gana')}
 for(const i in anim){anim[i]+=dt/.28;if(anim[i]>=1)delete anim[i]}for(const i in look){look[i].t-=dt;if(look[i].t<=0)delete look[i]}
 for(let k=0;k<3;k++){const b=$('hand').children[k].lastElementChild;b.style.transform=`scaleX(${M.hand[k]?0:Math.max(0,1-M.rt[k]/4)})`}hudD()};
const pintaD=(now,dt)=>{
 // camino que tomarían los ladrones
 rt=(rt+dt*1.1)%1;if(ruta.length>1&&M.over===0)for(let k=0;k<ruta.length-1;k++){const a=ruta[k],b=ruta[k+1],x=a[0]+(b[0]-a[0])*rt,y=a[1]+(b[1]-a[1])*rt;if(y<-.4)continue;g.fillStyle='#ffffff6b';g.beginPath();g.arc(ox+(x+.5)*cell,oy+(y+.5)*cell,cell*.075,0,TAU);g.fill()}
 // huesos en la base
 for(let i=0;i<3;i++)if(i<M.bones){const z=cell*1.1,x=ox+(W/2+(i-1)*1.35)*cell,y=oy+(H+.36)*cell+Math.sin(now/400+i)*1.5;sombra((x-ox)/cell-.5,H-.14,.5,.22,.34);g.save();g.translate(x,y);g.rotate(Math.sin(now/700+i*2)*.05);C2.hueso(g,z,2);g.restore()}
 // piezas
 const P={};for(let i=0;i<M.N;i++){const c=M.g[i];if(c)(P[c.p]??=[]).push(i)}
 for(const id in P){const L=P[id],ty=M.g[L[0]].ty,u=anim[L[0]];if(u!==undefined){const s=u<.5?1.25-.5*u:u<.75?.98:1;const cx=L.reduce((a,i)=>a+i%W,0)/L.length+.5,cy=L.reduce((a,i)=>a+(i/W|0),0)/L.length+.5;g.save();g.translate(ox+cx*cell,oy+cy*cell-(1-Math.min(1,u*2))*cell*.6);g.scale(s,s);bloque(g,L.map(i=>[i%W-cx,(i/W|0)-cy]),0,0,cell,ty);g.restore()}else bloque(g,L.map(i=>[i%W,i/W|0]),ox,oy,cell,ty)}
 if(drag&&drag.at){const p=M.hand[drag.k];if(p){const C=p.c.map(([a,b])=>[a+drag.at[0],b+drag.at[1]]);const R2=drag.ok?M.rows(C.map(([a,b])=>b*W+a)):[];for(const r of R2){g.fillStyle=`rgba(255,240,150,${.45+.2*Math.sin(now/90)})`;g.beginPath();g.roundRect(ox,oy+r*cell,W*cell,cell,cell*.25);g.fill()}
   if(drag.ok){bloque(g,C,ox,oy,cell,p.ty,.62);const d=C[p.d];g.strokeStyle='#ffffffb0';g.lineWidth=2;g.setLineDash([7,6]);g.beginPath();g.arc(ox+(d[0]+.5)*cell,oy+(d[1]+.5)*cell,M.DOG[p.ty].r*cell,0,TAU);g.stroke();g.setLineDash([])}
   else for(const[a,b]of C)if(a>=0&&a<W&&b>=0&&b<H){g.fillStyle='#d8263a66';g.beginPath();g.roundRect(ox+a*cell+2,oy+b*cell+2,cell-4,cell-4,cell*.22);g.fill()}}}
 // por profundidad
 const L=[[-.35,()=>g.drawImage(seto,0,0,seto.width/dpr,seto.height/dpr)]];for(const d of M.D)L.push([d.y+.05,()=>{const k=look[d.i],u=anim[d.i],h=caral(d.i+'|'+(M.g[d.i]?.p??0));if(dt>0){if(k){if(!k.on){k.on=1;h.s.pose(C2.HOJA.dg[k.f]);h.f=1}}else{if(h.f){h.f=null;h.s.pose('n')}d.look*=1-Math.min(1,dt*.9);const y=clamp(d.look/3,-1,1);h.s.to.yaw=y*.55;h.s.to.px=y*.8;h.s.to.py=Math.abs(y)>.1?-.5:0;h.bl-=dt;h.s.to.open=h.bl<0?0:1;if(h.bl<-.1)h.bl=1.5+Math.random()*4}h.s.paso(dt)}
  const hop=k&&k.hop?Math.sin(clamp(k.t/.2,0,1)*PI)*.14:0;cabeza(g,ox+(d.x+.5)*cell,oy+(d.y+.30-hop-(u!==undefined?(1-u)*.5:0))*cell,cell*1.18*(1+hop*.5),h.s.ver())}]);
 for(const e of M.E)L.push([e.y,()=>{const kind=e.k==='gato'?'cat':'fox',s=e.k==='jefe'?1.75:e.k==='zorro'?1.22:1.12,cava=e.digging>=0&&e.dig>0,q=e.stun>0||cava,jx=cava?sin(now/35)*.05:e.hit>0?sin(now/20)*.05:0,al=e.out===1&&e.y<-.6?1+(e.y+.6)*.8:1;let alto=0;
   if(e.air){sombra(e.x,e.y,.26,.20,.75);const a=ente(e.id,e.x,e.y);a.ph+=dt*(e.out?17:e.slow>0?5:9);a.x=mix(a.x,e.x,sua(12,dt));g.save();g.translate(ox+(a.x+.5+jx)*cell,oy+(e.y+.5-.40+.07*sin(now/200))*cell);if(al<1)g.globalAlpha=Math.max(0,al);g.rotate(sin(now/420+e.ph)*.10);g.scale(cell*1.12,cell*1.12);C2.gaviota(g,{ph:a.ph,back:e.out===1,lw:.035});g.restore();alto=.45}
   else{const asoma=e.y<-.35&&!e.out?(-.35-e.y)*.75:0;if(!asoma)sombra(e.x,e.y,s*.27);if(e.slow>0&&!e.out){g.fillStyle='#53b1f766';g.beginPath();g.ellipse(ox+(e.x+.5)*cell,oy+(e.y+.82)*cell,cell*.46*s,cell*.19*s,0,0,TAU);g.fill()}
    const a=ente(e.id,e.x,e.y,0);anda(a,e.x,e.y,dt,{z:s,k:16,quieto:q,mira:cava?atan2(e.digging%W-e.x,(e.digging/W|0)-e.y):null});if(cava){a.ph+=dt*22;a.run=.7}if(e.stun>0&&a.q!=='pes'){a.s.pose('pes');a.q='pes';a.qt=e.stun}a.x+=jx;a.y+=asoma;dibuja(a,{kind,z:s,a:al,e:e.hit>0?1.08:1,h:{mask:e.k!=='gato'||0,corona:e.k==='jefe'}});a.x-=jx;a.y-=asoma}
   if(!e.out&&e.hp<e.max){const w=cell*(e.k==='jefe'?1.3:.7),x=ox+(e.x+.5)*cell-w/2,y=oy+(e.y+.5)*cell-cell*(e.air?1.0:s*.88);g.fillStyle=C2.INK;g.beginPath();g.roundRect(x-2,y-2,w+4,9,4.5);g.fill();g.fillStyle=e.hp/e.max>.5?'#7ed957':e.hp/e.max>.25?'#ffc531':'#f0483a';g.beginPath();g.roundRect(x,y,w*Math.max(.06,e.hp/e.max),5,2.5);g.fill()}}]);
 for(const s of M.shots)L.push([s.k==='pelota'?20:s.y,()=>{if(s.k==='corre'){sombra(s.x,s.y,.32);const a=ente('r'+s.id,s.x,s.y,PI);anda(a,s.x,s.y,dt,{z:1.25});dibuja(a,{z:1.25,alto:Math.abs(sin(a.ph*.5))*.14,h:{hat:xmas}})}else{const u=Math.min(1,s.t/s.T),z=cell*.36;sombra(s.x,s.y,.12,.2,.2);g.save();g.translate(ox+(s.x+.5)*cell,oy+(s.y+.5-Math.sin(u*Math.PI)*.9)*cell);g.rotate(u*9);g.drawImage(pz,156,0,156,156,-z/2,-z/2,z,z);g.restore()}}]);
 L.sort((a,b)=>a[0]-b[0]);for(const q of L)q[1]()};
/* arrastre de piezas desde la mano */
const suelta=()=>{if(!drag)return;$('drag').hidden=true;$('hand').children[drag.k].classList.remove('fuera');drag=null};
$('hand').addEventListener('pointerdown',e=>{const s=e.target.closest('.sl2');if(!s||dead||ended||mode!=='d'||drag)return;const k=[...$('hand').children].indexOf(s);if(!M.hand[k])return;e.preventDefault();drag={k,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mv:false,at:null,ok:false};snd('x',{v:.5})});
const mueve=e=>{const p=M.hand[drag.k];if(!p){suelta();return}if(!drag.mv){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;drag.mv=true;const c=$('drag'),w=Math.max(...p.c.map(a=>a[0]))+1,h=Math.max(...p.c.map(a=>a[1]))+1;drag.w=w;drag.h=h;c.width=Math.round((w*cell+8)*dpr);c.height=Math.round((h*cell+cell*.5)*dpr);c.style.width=w*cell+8+'px';c.style.height=h*cell+cell*.5+'px';const q=c.getContext('2d');q.scale(dpr,dpr);bloque(q,p.c,4,cell*.4,cell,p.ty);const d=p.c[p.d];cabeza(q,4+(d[0]+.5)*cell,cell*.4+(d[1]+.30)*cell,cell*1.18,C2.POSE.feliz);c.hidden=false;$('hand').children[drag.k].classList.add('fuera')}
 const px=e.clientX-drag.w*cell/2,py=e.clientY-drag.h*cell-cell*.9;$('drag').style.transform=`translate(${px-4}px,${py-cell*.4}px)`;const x=Math.round((px-CV.l-ox)/cell),y=Math.round((py-CV.t-oy)/cell);if(x<-1||x+drag.w>W+1||y<-1||y+drag.h>H+1){drag.at=null;drag.ok=false}else{const cx=Math.max(0,Math.min(W-drag.w,x)),cy=Math.max(0,Math.min(H-drag.h,y)),nk=cx+','+cy;if(nk!==drag.nk){drag.nk=nk;drag.at=[cx,cy];drag.ok=M.ok(p,cx,cy)}else drag.ok=M.ok(p,cx,cy)}};
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){mueve(e);return}if(mode==='p'&&!dead&&sw&&e.pointerId===sw.id){const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(Math.max(Math.abs(dx),Math.abs(dy))>17){gira(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?0:2));sw.x=e.clientX;sw.y=e.clientY}}});
addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id){const d=drag;if(!d.mv){M.turn(d.k);carta(d.k);snd('quita',{v:.6,r:1.2});A($('hand').children[d.k].firstElementChild,[{transform:'rotate(-90deg)'},{transform:'rotate(8deg)',offset:.75},{transform:'none'}],{duration:210,easing:'ease-out'})}else if(d.at&&M.ok(M.hand[d.k],...d.at)){moved=true;M.place(d.k,...d.at);carta(d.k)}else snd('quita',{v:.5});suelta()}if(sw&&e.pointerId===sw.id)sw=null});
addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)suelta();sw=null});
/* ================= PASEO ================= */
let sw=null,huellas=[],hT=0,ent=[];
const gira=d=>{if(dead||ended||mode!=='p')return;moved=true;M.turn(d);snd('x',{v:.28,r:.8})};
$('duel').addEventListener('pointerdown',e=>{if(mode!=='p'||dead||e.target.closest('button'))return;e.preventDefault();sw={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('keydown',e=>{const d={ArrowDown:0,ArrowRight:1,ArrowUp:2,ArrowLeft:3}[e.key];if(d!==undefined&&mode==='p'&&!dead){e.preventDefault();gira(d)}});
const hudP=()=>{const s=Math.ceil(M.left),k=s+'|'+M.saved+'|'+M.bones+'|'+M.n;if(said.h===k)return;if(said.s!==s){said.s=s;if(s<=8&&s>0&&!ended)snd('tiempo',{v:.5})}said.h=k;$('mv').innerHTML=`<b>${s}</b><span>segundos</span>`;$('mv').classList.toggle('low',s<=10);$('goals').innerHTML=`<div class="gl hs">${[0,1,2].map(i=>bone(i<M.bones)).join('')}<em>en fila: ${M.n}</em></div><div class="gl"><span class="dg" style="--f:0"></span><b>${M.saved}<small>/${M.meta}</small></b></div>`};
const cara=(f,ms=900)=>{C2.gesto($('dh'),f);face2T=performance.now()+ms;A($('dcab'),[{transform:'none'},{transform:'scale(1.06,.94)'},{transform:'translateY(-7%) rotate(3deg)'},{transform:'none'}],{duration:380,easing:'ease-in-out'})};
const pasoP=dt=>{M.step(dt);for(const e of M.ev){
 if(e.k==='junta'){const p=scr(e.i%W,e.i/W|0),z=AN.get(e.id);if(z){z.j={x:z.x,y:z.y,t:0};gesto(e.id,'feliz',.7)}gesto('guia','risa',.5);sparks(p.x,p.y,8,['#ff8fa3','#ff5f7a','#ffd95a'],cell*3.5,'heart',cell*.18);snd('nota'+Math.min(8,e.n),{v:.7,fijo:1});snd('yip',{v:.4,d:.06});cara(1,700);if(e.n>=4)word(e.n>=6?'¡Tremenda fila!':'¡Buena fila!')}
 else if(e.k==='nace'){const p=scr(e.i%W,e.i/W|0);sparks(p.x,p.y,5,['#fff','#ffd95a'],cell*2.4,'star',5)}
 else if(e.k==='llega'){cara(0,1600);if(e.n>2)word(e.n>=5?'¡Todos a casa!':'¡A casa!',true)}
 else if(e.k==='entra'){snd('nota'+Math.min(8,e.n),{v:.65,fijo:1,gap:.01});const p=scr(M.P,1);sparks(p.x,p.y,6,['#ffd95a','#fff'],cell*3,'star',6);ent.push({t:0})}
 else if(e.k==='sale')snd('entrega',{v:.55});
 else if(e.k==='dano'){shake=13;gesto('guia','triste',1.3);snd('choque',{v:.9});snd('mal',{v:.5,d:.1});cara(4,1300);word(e.why==='cola'?'¡Se pisó la cola!':'¡Zorro!');const p=scr(...e.at);sparks(p.x,p.y,14,['#fff','#ffd95a','#e6b478'],cell*5,'star',7)}
 else if(e.k==='asusta'){snd('zorro',{v:.6});snd('yip',{v:.5,d:.08});shake=6;const p=scr(...e.at);dust(p.x,p.y,cell);bubble($('cvw2'),p.x-CV.l,p.y-CV.t-cell*.5,'¡Ay!')}
 else if(e.k==='tope'){}
 else if(e.k==='hueso'){const p=scr(e.i%W,e.i/W|0);snd('vida',{v:.6});sparks(p.x,p.y,10,['#ffd95a','#e6b478','#fff'],cell*4,'star',6);bubble($('cvw2'),p.x-CV.l,p.y-CV.t-cell*.4,'+6 segundos')}
 else if(e.k==='gana'||e.k==='pierde')fin(e.k==='gana',e.why)}
 hT-=dt;if(hT<=0&&!M.inside&&!M.over){hT=.17;const[x,y]=M.pos(0);huellas.push({x:x+R(-.12,.12),y:y+.3,t:0,a:AN.get('guia')?.ang??0})}huellas=huellas.filter(h=>(h.t+=dt)<2.4);hudP();
 if(performance.now()>face2T&&Math.random()<dt*.7){const q=Math.random();C2.gesto($('dh'),q<.5?2:q<.7?4:q<.9?5:1)}};
const puerta=(x,y)=>Math.abs(x-M.P)<.62&&y<1.6?clamp((y-1.08)/.36,0,1):1;
const pintaP=(now,dt)=>{for(const h of huellas){g.save();g.globalAlpha=.20*(1-h.t/2.4);g.translate(ox+(h.x+.5)*cell,oy+(h.y+.5)*cell);g.rotate(PI-h.a);g.fillStyle='#2f5a18';const s=cell*.1;g.beginPath();g.ellipse(0,s*.5,s*.8,s*.65,0,0,TAU);for(const[a,b]of[[-.9,-.5],[-.3,-1],[.3,-1],[.9,-.5]]){g.moveTo(a*s,b*s);g.arc(a*s,b*s,s*.28,0,TAU)}g.fill();g.restore()}
 const L=[],[hx,hy]=M.pos(0);
 L.push([1.4,()=>{const z=cell*2.9;ent=ent.filter(q=>(q.t+=dt*3)<1);const b=1+(ent.length?sin(ent.at(-1).t*PI)*.05:0);g.save();g.translate(ox+(M.P+.5)*cell,oy+2.04*cell);g.scale(2-b,b);g.drawImage(casa,-z/2,-z*.93,z,z);g.restore()}]);
 for(const q of M.items)L.push([q.i/W|0,()=>{const x=q.i%W,y=q.i/W|0,z=cell*.82*(1+.06*sin(now/160)),al=q.t<2.5?.55+.45*cos(now/70):1;g.save();g.globalAlpha=al;g.translate(ox+(x+.5)*cell,oy+(y+.5)*cell);g.fillStyle='#fff6bd99';g.beginPath();for(let k=0;k<16;k++){const a=k*TAU/16+now/1400,w=cell*(k%2?.40:.54);g.lineTo(cos(a)*w,sin(a)*w)}g.closePath();g.fill();g.rotate(sin(now/260)*.18);C2.hueso(g,z,2);g.restore()}]);
 for(const p of M.pups)L.push([p.y,()=>{const vuela=p.t<.1&&(p.fly||p.t<0),u=vuela?clamp((p.t+.5)/.6,0,1):1,nace=p.t<0?1:Math.min(1,p.t*3.2),e=nace<1?nace*(1+.6*sin(nace*PI)):1,a=ente(p.id,p.x,p.y,0),dx=hx-p.x,dy=hy-p.y,cerca=hypot(dx,dy)<3.4;const m=clamp(atan2(dx,dy)*.45,-.8,.8);
   anda(a,p.x,p.y,dt,{z:.98,quieto:!vuela,mira:cerca?m:.25*sin(now/900+p.id)});a.s.to.px=clamp(dx/3,-1,1);a.s.to.py=clamp(dy/4,-1,1);const salto=vuela?sin(u*PI)*.7:Math.max(0,sin(now/210+p.id))*(cerca?.10:.03);sombra(p.x,p.y,.25*Math.min(1,e));dibuja(a,{z:.98,e,feliz:1,alto:salto,col:COLL[p.id%6]});
   if(p.t>.2&&!cerca){const w=(now/1000+p.id*.37)%2.4;if(w<1.1){const t=Math.min(1,w*6,(1.1-w)*6),X=ox+(p.x+.98)*cell,Y=oy+(p.y-.02)*cell;g.save();g.translate(X,Y);g.scale(t,t);g.beginPath();g.arc(0,0,cell*.17,0,TAU);C2.pinta(g,'#fff',1.6);g.fillStyle='#e23d26';g.font=`800 ${cell*.27}px "Baloo 2",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('!',0,1);g.restore()}}}]);
 for(let k=M.n;k>=1;k--){const z=M.fol[k-1],[tx,ty]=M.pos(k),a=ente(z.id,tx,ty,0);let x=tx,y=ty,alto=0;if(a.j){a.j.t+=dt;const u=Math.min(1,a.j.t/.42),e=u*u*(3-2*u);x=mix(a.j.x,tx,e);y=mix(a.j.y,ty,e);alto=sin(u*PI)*.45;if(u>=1)a.j=null}
  const al=puerta(tx,ty);anda(a,x,y,dt,{z:.98});if(al>0)L.push([Math.max(y,al<1?1.45:0),()=>{sombra(x,y,.25*al);dibuja(a,{z:.98,a:al,alto,feliz:1,col:COLL[z.id%6]})}])}
 {const a=ente('guia',hx,hy,PI),al=M.inside&&hy<1.05?0:puerta(hx,hy);anda(a,hx,hy,dt,{z:1.24,mira:0});if(a.qt<=0){a.s.to.mouth=.72;a.s.to.brow=0}if(al>0){const bl=M.inv>0&&M.t>2.2?.68+.32*cos(now/55):1;L.push([Math.max(hy,al<1?1.45:0)+.01,()=>{sombra(hx,hy,.33*al);dibuja(a,{z:1.24,a:al*bl,feliz:1,h:{hat:xmas}})}])}}
 for(const f of M.foxes)L.push([f.y,()=>{const near=hypot(hx-f.x,hy-f.y)<2.6,a=ente(f.id,f.x,f.y,0);anda(a,f.x,f.y,dt,{z:1.26});a.s.to.brow=near||f.hunt?.9:.4;sombra(f.x,f.y,.33);dibuja(a,{kind:'fox',z:1.26,h:{mask:f.hunt?1:0}});a.av=mix(a.av||0,near||f.hunt?1:0,sua(12,dt));if(a.av>.05){g.save();g.translate(ox+(a.x+.5)*cell,oy+(a.y-.98)*cell+sin(now/100)*2);g.scale(a.av,a.av);g.fillStyle=near?'#e23d26':'#ff9a1f';g.font=`800 ${cell*.52}px "Baloo 2",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#fff';g.strokeText('!',0,0);g.fillText('!',0,0);g.restore()}}]);
 L.sort((a,b)=>a[0]-b[0]);for(const q of L)q[1]()};
/* ================= comun ================= */
const efectos=dt=>{FXS=FXS.filter(e=>{e.t+=dt*1000;const u=e.t/e.ms;if(u>=1)return false;g.save();
 if(e.k==='onda'){const x=e.x0+(e.x1-e.x0)*u,y=e.y0+(e.y1-e.y0)*u,a=Math.atan2(e.y1-e.y0,e.x1-e.x0);g.translate(ox+(x+.5)*cell,oy+(y+.5)*cell);g.rotate(a);g.strokeStyle='#fff';g.lineCap='round';for(let k=0;k<3;k++){g.globalAlpha=.95-k*.28;g.lineWidth=cell*(.085-.02*k);g.beginPath();g.arc(-cell*.16*k-cell*.1,0,cell*(.30-.05*k),-.75,.75);g.stroke()}}
 else if(e.k==='aro'){g.globalAlpha=(1-u)*.8;g.strokeStyle='#a9dcff';g.lineWidth=cell*.12*(1-u)+1;g.beginPath();g.arc(ox+(e.x+.5)*cell,oy+(e.y+.4)*cell,e.r*cell*(.2+.8*u),0,TAU);g.stroke();g.globalAlpha=(1-u)*.18;g.fillStyle='#6ec0ff';g.fill()}
 else if(e.k==='pum'){g.globalAlpha=1-u;g.lineWidth=cell*.14*(1-u)+1;g.strokeStyle='#eaffa0';g.beginPath();g.arc(ox+(e.x+.5)*cell,oy+(e.y+.5)*cell,cell*(.2+.85*u),0,TAU);g.stroke()}
 else if(e.k==='fila'){const h=cell*(1+.9*Math.sin(u*Math.PI)),y=oy+(e.r+.5)*cell;g.globalAlpha=1-u;const q=g.createLinearGradient(0,y-h/2,0,y+h/2);q.addColorStop(0,'#fff0');q.addColorStop(.5,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(ox-8,y-h/2,W*cell+16,h)}
 else if(e.k==='salta'){const a=ente(e.id,e.x,e.y,PI);anda(a,e.x,e.y-u*4,dt,{z:1.15});dibuja(a,{z:1.15,a:Math.min(1,(1-u)*2.5),alto:Math.sin(u*PI)*.6,h:{hat:xmas}})}
 g.restore();return true})};
const loop=now=>{if(dead)return;raf=requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;const pausa=document.hidden||document.querySelector('dialog[open]');if(pausa)dt=0;
 if(!ended&&dt>0&&tk>0){tk-=dt}else if(dt>0){if(mode==='d')pasoD(dt);else pasoP(dt)}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(shake>.2){shake*=.88;g.translate(R(-1,1)*shake*dpr,R(-1,1)*shake*dpr)}if(bg)g.drawImage(bg,0,0);g.scale(dpr,dpr);if(mode==='d')pintaD(now,dt);else pintaP(now,dt);efectos(dt);cuadro++;if(cuadro%40===0){for(const[k,a]of AN)if(cuadro-a.c>40)AN.delete(k);for(const[k,a]of HS)if(cuadro-a.c>40)HS.delete(k)}const s=M.score;if(said.p!==s){said.p=s;$('dpts').textContent=s.toLocaleString('es-CL')}};
const fin=(ok,why)=>{if(ended)return;ended=true;suelta();const z=wt,k=num;if(ok){word(mode==='d'?'¡Patio a salvo!':'¡Todos en casa!',true);snd('manada',{v:.6,d:.2});confetti(90,.6);if(mode==='p')cara(0,4000);setTimeout(()=>{if(z===wt)K.win(k,M.bones,M.score)},1900)}
 else{shake=14;word(why==='tiempo'?'¡Se acabó el tiempo!':mode==='d'?'¡Se llevaron los huesos!':'¡Sin huesos!',true);snd('pierde',{v:.8,d:.2});if(mode==='p')cara(4,3000);const g2=mode==='d'?[{h:'<i class="an" style="--r:2"></i>',n:M.left(),t:'por espantar'}]:[{h:'<span class="dg" style="--f:0"></span>',n:M.meta-M.saved,t:'por llevar'}];setTimeout(()=>{if(z===wt)K.lose(k,g2)},1900)}};
addEventListener('resize',()=>{if(!dead)size()});
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
return{conf:(m,j)=>(m==='d'?MotorDefensa:MotorPaseo).nivel(j,rng(j*991+(m==='d'?1:2))),
 open(k,m,j){wt++;mode=m;num=k;const cf=this.conf(m,j);M=m==='d'?MotorDefensa(cf):MotorPaseo(cf);dead=false;ended=false;moved=false;FXS=[];anim={};look={};huellas=[];ent=[];AN.clear();HS.clear();sw=null;suelta();said={of:cf.waves?.length};shake=0;tk=m==='d'?.3:1.5;$('dn').textContent=k;$('mv').classList.remove('low');size();if(m==='d'){trazaRuta();hudD();setTimeout(()=>word('¡Protege los huesos!',true),350)}else{hudP();setTimeout(()=>word('¡Vamos!',true),500)}
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)},
 stop(){wt++;dead=true;suelta();sw=null;cancelAnimationFrame(raf)},get moved(){return moved},get motor(){return M},get dbg(){return{cell,ox,oy,CV,mode,AN}},gira}}
