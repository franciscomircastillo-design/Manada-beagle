/* Pantalla de los desafíos: dibuja el tablero del motor, anima cada paso y lee los gestos. */
function Desafio(K){
const{$,A,fx,R,snd,ctr,bubble,sparks,confetti,RM}=K,W=8,TAU=Math.PI*2;
const cv=$('cv'),g=cv.getContext('2d'),img=new Image(),dog=new Image();img.src='piezas.webp';dog.src='perros.webp';
const COL=['#e6b478','#c3e436','#f0483a','#ffc531','#a06be0','#45b0f5'],NOM=['huesos','pelotas','grifos','estrellas','aros','huellas'];
let M=null,D=null,num=0,V=new Map(),T=[],E=[],cell=40,dpr=1,H=8,ox=0,oy=0,bg=null,busy=true,sel=-1,hint=null,raf=0,shake=0,dead=true,shown=[],token=0,lastAct=0,moved=false,boxA=[],mudA=[],faceT=0;
const cx=i=>i%W,cy=i=>i/W|0;
const ease={out:u=>1-(1-u)**3,io:u=>u*u*(3-2*u),back:u=>{const c=1.9;return 1+(c+1)*(u-1)**3+c*(u-1)**2},lin:u=>u,in:u=>u*u};
const tw=(o,to,ms,delay=0,e='io')=>new Promise(r=>{if(RM){ms=Math.min(ms,1);delay*=.2}T.push({o,to,ms,t:-delay,e:ease[e],from:null,r,k:token})});
const wait=ms=>new Promise(r=>{const k=token;setTimeout(()=>{if(k===token)r()},RM?ms*.3:ms)});
const pos=i=>({x:cv._l+ox+(cx(i)+.5)*cell,y:cv._t+oy+(cy(i)+.5)*cell});      // coordenadas de pantalla
const spr=(c,x,y,k,row)=>c.drawImage(img,k*156,row*156,156,156,x,y,1,1);
/* ---------- tamaño y fondo ---------- */
const size=()=>{const v=$('duel');if(v.hidden||!M)return;const w=$('cvw'),cs=getComputedStyle(v),free=v.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-$('dtop').offsetHeight-$('hud').offsetHeight-Math.max(84,v.clientHeight*.12);
 cell=Math.max(26,Math.min((Math.min(v.clientWidth,600)-20)/W,free/(H+.5)));dpr=Math.min(2.5,devicePixelRatio||1);const cw=cell*W+20,ch=cell*H+20;ox=oy=10;cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);
 const b=cv.getBoundingClientRect();cv._l=b.left;cv._t=b.top;
 bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const q=bg.getContext('2d');q.scale(dpr,dpr);const night=getComputedStyle($('duel')).getPropertyValue('--noche').trim()==='1';
 const rr=(x,y,a,b,r)=>{q.beginPath();q.roundRect(x,y,a,b,r)};
 q.shadowColor='#3a1c0a66';q.shadowBlur=12*dpr;q.shadowOffsetY=4*dpr;q.fillStyle=night?'#2c2420':'#fffaf2';for(let k=0;k<2;k++){for(let i=0;i<M.N;i++)if(M.act[i]){const x=ox+cx(i)*cell-7,y=oy+cy(i)*cell-7,z=cell+14;rr(x,y,z,z,14);q.fill();if(cx(i)<W-1&&M.act[i+1])q.fillRect(x+z/2,y,cell,z);if(i+W<M.N&&M.act[i+W])q.fillRect(x,y+z/2,z,cell)}q.shadowColor='transparent'}
 for(let i=0;i<M.N;i++)if(M.act[i]){q.fillStyle=night?((cx(i)+cy(i))%2?'#3f342d':'#483b33'):(cx(i)+cy(i))%2?'#f6e7d6':'#fbf0e3';rr(ox+cx(i)*cell+1,oy+cy(i)*cell+1,cell-2,cell-2,9);q.fill()}};
/* ---------- dibujo ---------- */
const clipCells=c=>{c.beginPath();for(let i=0;i<M.N;i++)if(M.act[i])c.rect(ox+cx(i)*cell-1,oy+cy(i)*cell-1,cell+2,cell+2);c.clip()};
const piece=(p,t)=>{const s=cell*.94*p.sc,bob=p.s?Math.sin(t/260+p.x*2)*.035:0;g.save();g.translate(ox+(p.x+.5)*cell,oy+(p.y+.5)*cell);if(p.a<1)g.globalAlpha=Math.max(0,p.a);
 if(p.s===3){g.save();g.rotate(t/900);const r=s*.56*(1+Math.sin(t/200)*.05);g.fillStyle='#ffb02e';g.globalAlpha*=.9;g.beginPath();for(let k=0;k<20;k++){const a=k*TAU/20,q=k%2?r*.80:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.fillStyle='#fff3c4';g.beginPath();g.arc(0,0,r*.74,0,TAU);g.fill();g.restore()}
 if(p.s===4){g.save();g.rotate(t/1100);for(let k=0;k<6;k++){g.fillStyle=COL[k];g.beginPath();g.moveTo(0,0);g.arc(0,0,s*.54,k*TAU/6,(k+1)*TAU/6);g.fill()}g.fillStyle='#fffaf0';g.beginPath();g.arc(0,0,s*.44,0,TAU);g.fill();g.restore()}
 g.rotate(p.rot);g.scale(s*p.sx*(1+bob),s*p.sy*(1-bob));
 if(p.s===4){const c=p.f!==undefined;g.scale(.355,.355);Cari.cabeza(g,{lw:.095,mouth:c?.35+.65*Math.abs(Math.sin(t/75)):.8,open:c?1:(t/140|0)%23===0?0:1,curve:-.6,yaw:c?.35:Math.sin(t/700+p.x)*.25,brow:c?.3:0,earL:c?.35+.3*Math.sin(t/60):.06*Math.sin(t/260),earR:c?.35+.3*Math.cos(t/60):-.06*Math.sin(t/260)})}
 else{const k=p.s===3?.74:1;g.scale(k,k);spr(g,-.5,-.5,p.t,p.s===1?1:p.s===2?2:0)}
 g.restore()};
const loop=now=>{if(dead)return;raf=requestAnimationFrame(loop);const dt=Math.min(40,now-(loop.l||now));loop.l=now;loop.n=(loop.n|0)+1;
 if(T.length){const done=[];T=T.filter(q=>{q.t+=dt;if(q.t<0)return true;if(!q.from){q.from={};for(const k in q.to)q.from[k]=q.o[k]}const u=q.ms?Math.min(1,q.t/q.ms):1,e=q.e(u);for(const k in q.to)q.o[k]=q.from[k]+(q.to[k]-q.from[k])*e;if(u>=1){done.push(q);return false}return true});for(const q of done)q.r()}
 if(!T.length&&!E.length&&shake<.2&&loop.n%2&&!hint)return;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(shake>.2){shake*=.88;g.translate(R(-1,1)*shake*dpr,R(-1,1)*shake*dpr)}g.drawImage(bg,0,0);g.scale(dpr,dpr);
 for(let i=0;i<M.N;i++){const m=mudA[i];if(m>0){const s=cell*(.99+(m%1?.0:0));g.save();g.globalAlpha=Math.min(1,m);g.translate(ox+cx(i)*cell+(cell-s)/2,oy+cy(i)*cell+(cell-s)/2);g.scale(s,s);spr(g,0,0,m>1?5:4,3);g.restore()}}
 if(sel>=0){const s=cell*(1+Math.sin(now/130)*.03);g.strokeStyle='#ff8a1f';g.lineWidth=3.5;g.beginPath();g.roundRect(ox+(cx(sel)+.5)*cell-s/2+2,oy+(cy(sel)+.5)*cell-s/2+2,s-4,s-4,11);g.stroke()}
 g.save();clipCells(g);for(const p of V.values())if(p.cl)piece(p,now);g.restore();
 for(const p of V.values())if(!p.cl&&!p.top)piece(p,now);
 for(let i=0;i<M.N;i++){const b=boxA[i];if(!b||b.hp<=0)continue;const s=cell*1.0*b.sc;g.save();g.translate(ox+(cx(i)+.5)*cell+b.dx*cell,oy+(cy(i)+.5)*cell);g.rotate(b.rot);g.scale(s,s);if(b.pup){g.fillStyle='#5a3216';g.fillRect(-.42,-.42,.84,.84);g.save();g.translate(0,.02+Math.sin(now/300+i)*.02);g.scale(.335,.335);Cari.cabeza(g,{lw:.10,yaw:Math.sin(now/900+i)*.45,roll:Math.sin(now/620+i*2)*.12,open:(now/170+i*7|0)%23===0?0:1,curve:-.6,brow:-.35,py:-.3});g.restore();spr(g,-.5,-.5,3,3);if(b.hp>1){g.globalAlpha=1;g.drawImage(img,2*156,3*156,156,46,-.5,-.5,1,46/156);g.drawImage(img,2*156,3*156+110,156,46,-.5,-.5+110/156,1,46/156)}}else spr(g,-.5,-.5,b.hp>1?2:1,3);g.restore()}
 for(const p of V.values())if(p.top)piece(p,now);
 E=E.filter(e=>{e.t+=dt;if(e.t<0)return true;const u=e.t/e.ms;if(u>=1)return false;g.save();const X=ox+(cx(e.i)+.5)*cell,Y=oy+(cy(e.i)+.5)*cell;
  if(e.k==='row'||e.k==='col'){if(e.k==='col'){g.translate(X,Y);g.rotate(Math.PI/2);g.translate(-X,-Y)}const L=cell*9*ease.out(u),a=1-u*u;for(const q of[-1,1]){const gr=g.createLinearGradient(X,0,X+q*L,0);gr.addColorStop(0,`rgba(255,214,90,0)`);gr.addColorStop(.6,`rgba(255,196,50,${.55*a})`);gr.addColorStop(1,`rgba(255,255,255,${a})`);g.fillStyle=gr;const h=cell*(.62-.35*u);g.beginPath();g.roundRect(q>0?X:X-L,Y-h/2,L,h,h/2);g.fill();g.save();g.translate(X+q*L,Y);g.rotate(u*14*q);g.scale(cell*.8,cell*.8);spr(g,-.5,-.5,0,0);g.restore()}}
  else if(e.k==='bomb'){const r=cell*(e.r+.75)*ease.out(u);g.globalAlpha=1-u;g.fillStyle='#fff1b8';g.beginPath();g.arc(X,Y,r*.9,0,TAU);g.fill();g.lineWidth=cell*.22*(1-u);g.strokeStyle='#ff9a2e';g.beginPath();g.arc(X,Y,r,0,TAU);g.stroke()}
  else if(e.k==='ring'){g.globalAlpha=1-u;g.lineWidth=5*(1-u)+1;g.strokeStyle='#ffd24a';g.beginPath();g.arc(X,Y,cell*(.3+.6*ease.out(u)),0,TAU);g.stroke()}
  else if(e.k==='run'){const x=-1.5*cell+(cell*11)*u,y=oy+(e.r+.5)*cell-Math.abs(Math.sin(u*16+e.r))*cell*.3;const k=cell*1.3;g.translate(ox+x-ox,oy+(e.r+.86)*cell);g.scale(k,k);const ph=u*34+e.r*1.7;Cari.andar(g,{f:[.17,0],b:[-.17,0],yaw:Math.PI/2,hyaw:1.15,ph,run:1,alto:Math.abs(Math.sin(ph/2))*.10,cola:Math.sin(u*40),lw:.03,h:{mouth:.9,open:0,curve:1,earL:.35+.3*Math.sin(ph),earR:.35+.3*Math.cos(ph)}})}
  g.restore();return true})};
/* ---------- marcador ---------- */
const gpos=(k,t)=>k==='t'?[t,0]:k==='b'?[4,3]:[-1,0];
const ico=(k,t)=>{const[a,b]=gpos(k,t);return a<0?`<span class="dg" style="--f:0"></span>`:`<span class="pz" style="background-position:${a*20}% ${b*100/3}%"></span>`};
const TXT={t:t=>`Junta ${NOM[t]}`,b:()=>'Limpia el barro',p:()=>'Rescata cachorros'};
const drawGoals=()=>{$('goals').innerHTML=M.goals.map((q,i)=>`<div class="gl" data-g="${i}">${ico(q.k,q.t)}<b>${q.n}</b></div>`).join('');shown=M.goals.map(q=>q.n)};
const setGoal=(i,n)=>{n=Math.max(0,n);if(shown[i]===n)return;shown[i]=n;const e=$('goals').children[i];e.querySelector('b').textContent=n||'✓';e.classList.toggle('ok',!n);A(e,[{transform:'none'},{transform:'scale(1.22)'},{transform:'none'}],{duration:220});if(!n){const c=ctr(e);sparks(c.x,c.y,14,['#ffd95a','#fff','#7ed36a'],170,'star',6);snd('linea',{v:.5})}};
const setMoves=n=>{$('mv').firstElementChild.textContent=n;$('mv').classList.toggle('low',n<=5&&n>0);A($('mv'),[{transform:'none'},{transform:'scale(1.12)'},{transform:'none'}],{duration:180})};
const face=(f,ms=900)=>{const h=$('dh');Cari.gesto(h,f);faceT=performance.now()+ms;A($('dcab'),[{transform:'none'},{transform:'scale(1.06,.94)'},{transform:'translateY(-7%) rotate(3deg)'},{transform:'none'}],{duration:380,easing:'ease-in-out'})};
const flyTo=(gi,i,k,t)=>{const e=$('goals').children[gi];if(!e)return;const a=pos(i),b=ctr(e.firstElementChild),q=gpos(k,t);fx.add({k:'spr',im:q[0]<0?dog:img,sx:q[0]<0?264:q[0]*156,sy:q[0]<0?0:q[1]*156,sw:q[0]<0?132:156,x0:a.x,y0:a.y,x1:b.x,y1:b.y,cx:(a.x+b.x)/2+R(-70,70),cy:Math.min(a.y,b.y)-R(0,50),s:cell*(q[0]<0?1.1:.8),s1:b.w*.9,l:q[0]<0?.85:R(.42,.56),end:()=>{if(M&&shown[gi]>M.goals[gi].n)setGoal(gi,shown[gi]-1)}})};
const word=(t,big)=>{const s=document.createElement('span');s.className='wd2'+(big?' gr':'');s.textContent=t;$('cvw').append(s);A(s,[{transform:'scale(.2) rotate(-8deg)',opacity:0},{transform:'scale(1.2) rotate(3deg)',opacity:1,offset:.22},{transform:'scale(1)',opacity:1,offset:.7},{transform:'scale(1.1) translateY(-26px)',opacity:0}],big?1500:900);setTimeout(()=>s.remove(),RM?700:big?1480:880)};
const guau=t=>{const h=$('duel'),c=ctr($('dh')),b=h.getBoundingClientRect();bubble(h,c.x-b.left+c.w*.42,c.y-b.top-c.b.height*.18,t)};
/* ---------- pasos ---------- */
const at=(d,f)=>{const k=token;if(d<=0)f();else setTimeout(()=>{if(k===token)f()},RM?d*.2:d)};
const mk=(id,i,t,s)=>({id,x:cx(i),y:cy(i),t,s,sc:1,sx:1,sy:1,a:1,rot:0,cl:false,top:false});
const STEP={
 async swap(s){let a,b;for(const p of V.values()){if(Math.round(p.x)===cx(s.a)&&Math.round(p.y)===cy(s.a))a=p;if(Math.round(p.x)===cx(s.b)&&Math.round(p.y)===cy(s.b))b=p}snd('x',{v:.5,r:.75});a.top=true;await Promise.all([tw(a,{x:cx(s.b),y:cy(s.b)},165),tw(b,{x:cx(s.a),y:cy(s.a)},165)]);a.top=false},
 async clear(s){let end=230;const merge=s.made.map(m=>({m,c:m.i}));
  if(s.combo||s.fx.length){shake=Math.max(shake,s.fx.length>2?9:5)}
  if(s.casc>1){const w=['','','¡Bien!','¡Genial!','¡Increíble!','¡Qué manada!'][Math.min(5,s.casc)];word(w);face(s.casc>3?0:1,1000);if(s.casc>2)guau('¡Guau!')}
  for(const o of s.out){const p=V.get(o.id);if(!p)continue;end=Math.max(end,o.d+230);const m=merge.find(q=>o.d===0&&!o.s&&Math.abs(cx(q.c)-cx(o.i))+Math.abs(cy(q.c)-cy(o.i))<5&&(q.m.t===o.t||q.m.s===4)&&(cx(q.c)===cx(o.i)||cy(q.c)===cy(o.i)));
   at(o.d,()=>{if(m){tw(p,{x:cx(m.c),y:cy(m.c),sc:.7},150,0,'in').then(()=>V.delete(o.id))}
    else if(o.s===4){p.top=true;tw(p,{sc:.3,a:0},160,o.keep?0:60).then(()=>V.delete(o.id))}
    else{tw(p,{sc:1.24},70,0,'out').then(()=>tw(p,{sc:0,rot:R(-.8,.8)},130,0,'in')).then(()=>V.delete(o.id));const c=pos(o.i);sparks(c.x,c.y,s.out.length>26?3:5,[COL[o.t]||'#ffc93c',COL[o.t]||'#fff','#fff'],cell*4.2,'chip',cell*.17)}
    if(o.t>=0&&o.s!==4)M.goals.forEach((q,gi)=>{if(q.k==='t'&&q.t===o.t&&shown[gi]>q.n)flyTo(gi,o.i,'t',o.t)})})}
  const beats=[...new Set(s.out.map(o=>Math.round(o.d/70)))].slice(0,14);beats.forEach((b,j)=>snd('nota'+Math.min(8,1+(s.casc-1)*2+j),{d:b*.07,v:.6,fijo:1,gap:.01}));
  for(const f of s.fx){if(f.k==='row'||f.k==='col'){E.push({k:f.k,i:f.i,t:-f.d,ms:430});at(f.d,()=>snd('cohete',{v:.6}))}
   else if(f.k==='bomb'){E.push({k:'bomb',i:f.i,r:f.r,t:-f.d,ms:480});at(f.d+40,()=>{shake=11;snd('explota',{v:.7});const c=pos(f.i);sparks(c.x,c.y,16,['#ff9a2e','#ffd95a','#fff'],cell*9,'star',8)})}
   else if(f.k==='dog'){const d=mk(-1-Math.random(),f.i,-1,4);d.top=true;d.s=4;d.f=2;d.sc=1.15;end=Math.max(end,f.d+330+f.path.length*f.gap+260);at(f.d,()=>{V.set(d.id,d);face(0,1500);guau('¡Ñam ñam!');snd('guau',{v:.7});for(let q=0;q<Math.min(6,f.path.length/2);q++)snd('nam',{v:.45,d:.3+q*.24,gap:0});(async()=>{await tw(d,{sc:1.65,y:d.y-.25},200,0,'back');for(const[j,k]of f.path.entries()){d.f=j%2?5:2;const dx=cx(k)-d.x;d.sx=dx<0?-1:1;tw(d,{rot:dx<0?-.2:.2},f.gap*.5);await tw(d,{x:cx(k),y:cy(k)},f.gap*.96,0,'lin')}d.f=2;await tw(d,{y:d.y-1.1,sc:1.9},170,0,'out');await tw(d,{sc:0,a:.2},160,0,'in');V.delete(d.id)})()})}
   else if(f.k==='manada'){end=Math.max(end,1300);shake=12;word('¡Suelten a la manada!',true);snd('manada',{v:.9});face(0,2000);for(let r=0;r<H;r++)E.push({k:'run',i:0,r,t:-r*70-100,ms:950})}}
  for(const b of s.box){end=Math.max(end,b.d+260);at(b.d,()=>{const q=boxA[b.i],c=pos(b.i);snd('madera',{v:.65});sparks(c.x,c.y,b.left?5:11,['#dba765','#b97a3e','#8a5a2c'],cell*5,'chip',cell*.24);if(b.left){q.hp=b.left;(async()=>{await tw(q,{rot:.12,dx:.05},50);await tw(q,{rot:-.1,dx:-.05},60);await tw(q,{rot:0,dx:0},70)})()}else{tw(q,{sc:1.2},60).then(()=>{q.hp=0});if(b.pup){const gi=M.goals.findIndex(z=>z.k==='p');guau('¡Libre!');face(0,1200);snd('yip',{v:.7,d:.05});snd('vida',{v:.35,d:.1});const h=b.i;sparks(c.x,c.y,8,['#ff5f7a','#ffd95a'],150,'heart',8);if(gi>=0)flyTo(gi,h,'p',0)}}})}
  for(const m of s.mud){at(m.d,()=>{const o={v:1};const c=pos(m.i);sparks(c.x,c.y,4,['#7a4a26','#94602f'],cell*3.4,'chip',cell*.16);mudA[m.i]=m.left?1:.99;snd('barro',{v:.35,gap:.09});if(!m.left)tw(o,{v:0},220).then(()=>mudA[m.i]=0),(function f(){if(mudA[m.i]>0&&mudA[m.i]<1){mudA[m.i]=Math.max(.01,o.v*.99);if(o.v>0)requestAnimationFrame(f)}})();const gi=M.goals.findIndex(z=>z.k==='b');if(gi>=0)flyTo(gi,m.i,'b',0)})}
  for(const m of s.made)at(150,()=>{const p=mk(m.id,m.i,m.t,m.s);p.sc=.2;V.set(m.id,p);E.push({k:'ring',i:m.i,t:0,ms:380});tw(p,{sc:1},300,0,'back');snd(m.s===4?'guau':'pista',{v:.55});if(m.s===4){word('¡Beagle glotón!');face(0,1200)}else face(1,700)});
  await wait(end);$('dpts').textContent=s.score.toLocaleString('es-CL');
  await wait(s.box.some(b=>b.pup)?160:0)},
 async fall(s){if(!s.mv.length)return;const tm=[0];for(let k=0;k<s.ticks+1;k++)tm.push(tm[k]+Math.max(30,88-k*13));const L=[];
  for(const m of s.mv){let p=V.get(m.id);if(m.nw){p=mk(m.id,m.path[0][1]<0?m.path[0][1]+W:m.path[0][1],m.t,0);p.x=(m.path[1][1])%W;p.y=cy(m.path[1][1])-1;p.cl=true;p.a=0;V.set(m.id,p)}if(!p)continue;
   L.push((async()=>{let prev=0;for(let k=1;k<m.path.length;k++){const a=tm[m.path[k-1][0]],b=tm[m.path[k][0]],gap=k===1?a:a-prev;p.a=k===1&&gap>0?p.a:1;const i=m.path[k][1];if(k===1&&m.nw)await tw(p,{a:1},1,Math.max(0,gap));await tw(p,{x:cx(i),y:cy(i)},b-a,k===1&&m.nw?0:Math.max(0,gap),'lin');prev=b}p.cl=false;p.a=1;if(!RM){tw(p,{sy:.84,sx:1.1},60).then(()=>tw(p,{sy:1.05,sx:.97},70)).then(()=>tw(p,{sy:1,sx:1},60))}})())}
  await Promise.all(L);snd('pone',{v:.22,r:1.35});for(const m of s.mv){const p=V.get(m.id),i=m.path.at(-1)[1];if(p){p.x=cx(i);p.y=cy(i)}}await wait(45)},
 async mix(s){word('¡A revolver!',true);face(5,900);const mx=3.5,my=(H-1)/2;await Promise.all([...V.values()].map(p=>tw(p,{x:mx+R(-.6,.6),y:my+R(-.6,.6),rot:R(-3,3),sc:.7},380)));for(const o of s.at){const p=V.get(o.id);if(p){p.t=o.t}}await Promise.all(s.at.map(o=>{const p=V.get(o.id);return p?tw(p,{x:cx(o.i),y:cy(o.i),rot:0,sc:1},420,R(0,90),'back'):0}))},
 async up(s){for(const[k,o]of s.at.entries()){const p=V.get(o.id),a=ctr($('mv')),b=pos(o.i);fx.add({k:'comet',x0:a.x,y0:a.y,x1:b.x,y1:b.y,cx:(a.x+b.x)/2+40,cy:Math.min(a.y,b.y)-30,l:.32,tr:[]});setMoves(s.at.length-k-1);await wait(110);at(230,()=>{if(p){p.s=o.s;p.sc=1.5;tw(p,{sc:1},200,0,'back')}snd('nota'+(1+k%8),{v:.5,fijo:1})})}setMoves(0);await wait(420)}};
const run=async steps=>{const k=token;for(const s of steps){await STEP[s.k](s);if(k!==token)return false}at(650,()=>M.goals.forEach((q,i)=>setGoal(i,q.n)));for(let i=0;i<M.N;i++){mudA[i]=M.mud[i]}return true};
/* ---------- jugadas ---------- */
const touch=()=>{lastAct=performance.now();if(hint){for(const p of hint.p){p.rot=0;p.sc=1}hint=null}};
const swap=async(a,b)=>{if(busy||dead)return;touch();sel=-1;if(!M.near(a,b)||!M.free(a)||!M.free(b)||!M.id[a]||!M.id[b])return;busy=true;const k=token,st=M.play(a,b);
 if(!st){const p=V.get(M.id[a]),q=V.get(M.id[b]);p.top=true;snd('x',{v:.4,r:.7});await Promise.all([tw(p,{x:cx(b),y:cy(b)},120),tw(q,{x:cx(a),y:cy(a)},120)]);snd('quita',{v:.6});await Promise.all([tw(p,{x:cx(a),y:cy(a)},130),tw(q,{x:cx(b),y:cy(b)},130)]);p.top=false;busy=false;return}
 moved=true;setMoves(M.moves);if(!await run(st))return;
 if(M.done()){await wait(450);if(k!==token)return;const left=M.moves/D.m,b=left>=.25?3:left>=.1?2:1;word('¡Desafío superado!',true);face(0,4000);confetti(80,.5);snd('gana',{v:.75});await wait(1250);if(k!==token)return;if(M.moves>0){word('¡Hora de premios!',true);await wait(500);if(k!==token||!await run(M.party()))return;$('dpts').textContent=M.score.toLocaleString('es-CL')}await wait(600);if(k===token)K.win(num,b,M.score);return}
 if(M.moves<=0){word('Sin movimientos',true);face(4,3000);snd('pierde',{v:.8});for(const p of V.values())tw(p,{y:p.y+.12,rot:R(-.25,.25)},500,R(0,200));await wait(1500);if(k===token)K.lose(num,M.goals.map(q=>({h:ico(q.k,q.t),n:Math.max(0,q.n)})));return}
 busy=false;touch()};
const cellAt=e=>{const b=cv.getBoundingClientRect();cv._l=b.left;cv._t=b.top;const x=Math.floor((e.clientX-b.left-ox)/cell),y=Math.floor((e.clientY-b.top-oy)/cell);return x<0||y<0||x>=W||y>=H?-1:y*W+x};
let dn=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(busy||dead)return;touch();const i=cellAt(e);if(i<0||!M.free(i)||!M.id[i]){sel=-1;return}if(sel>=0&&M.near(sel,i)){const a=sel;swap(a,i);return}sel=i;dn={i,x:e.clientX,y:e.clientY,id:e.pointerId};const p=V.get(M.id[i]);if(p)tw(p,{sc:1.14},80).then(()=>tw(p,{sc:1},120));snd('boton',{v:.45})});
addEventListener('pointermove',e=>{if(!dn||e.pointerId!==dn.id||busy)return;const dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(Math.max(Math.abs(dx),Math.abs(dy))<cell*.38)return;const i=dn.i;dn=null;const j=Math.abs(dx)>Math.abs(dy)?(dx>0?(cx(i)<W-1?i+1:-1):(cx(i)?i-1:-1)):dy>0?i+W:i-W;if(j>=0&&j<M.N)swap(i,j);else sel=-1});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(dn&&e.pointerId===dn.id)dn=null});
/* sugerencia tras unos segundos y gestos del beagle en reposo */
setInterval(()=>{if(dead||document.hidden)return;const now=performance.now();if(now>faceT){const q=Math.random(),h=$('dh');Cari.gesto(h,q<.45?2:q<.6?4:q<.75?5:q<.9?1:0);if(q<.35)setTimeout(()=>{if(performance.now()>faceT){Cari.gesto(h,3);setTimeout(()=>performance.now()>faceT&&Cari.gesto(h,2),130)}},400)}
 if(!busy&&!hint&&sel<0&&now-lastAct>6500){const b=M.best();if(b){const p=b.map(i=>V.get(M.id[i])).filter(Boolean);hint={p};const me=hint,t0=now;(function f(t){if(hint!==me||dead)return;for(const q of p){q.rot=Math.sin((t-t0)/90)*.13;q.sc=1+Math.abs(Math.sin((t-t0)/260))*.1}requestAnimationFrame(f)})(now)}}},1100);
addEventListener('resize',()=>{if(!dead)size()});
return{
 text:d=>d.g.map(q=>({h:ico(q[0],q[1]),n:q[2],t:TXT[q[0]](q[1])})),
 open(k,d){token++;T=[];E=[];num=k;D=d;M=Motor(d);H=d.h;V=new Map();sel=-1;hint=null;dn=null;moved=false;busy=true;shake=0;dead=false;boxA=M.box.map((h,i)=>h?{hp:h,pup:M.pup[i],sc:1,rot:0,dx:0}:null);mudA=M.mud.slice();
  $('dn').textContent=k;$('dpts').textContent='0';drawGoals();setMoves(M.moves);size();for(let i=0;i<M.N;i++)if(M.id[i]){const p=mk(M.id[i],i,M.t[i],M.s[i]);p.y-=H+1.5;p.cl=true;V.set(p.id,p);tw(p,{y:cy(i)},430,(H-cy(i))*38+cx(i)*22,'out').then(()=>{p.cl=false;tw(p,{sy:.86,sx:1.08},60).then(()=>tw(p,{sy:1,sx:1},90))})}
  cancelAnimationFrame(raf);loop.l=0;raf=requestAnimationFrame(loop);const z=token;setTimeout(()=>{if(z===token){busy=false;touch();size()}},RM?100:1000)},
 stop(){token++;dead=true;busy=true;T=[];E=[];cancelAnimationFrame(raf)},
 get moved(){return moved},get motor(){return M},swap,get busy(){return busy}}}
