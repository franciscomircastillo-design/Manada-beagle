/* Motor de "Defensa": las piezas traen beagles y forman un laberinto; los ladrones bajan a robar los huesos.
   Una fila completa se borra y lanza a sus perros hacia arriba. Sin dibujos: la pantalla lee el estado y los eventos. */
(function(root){
const W=8,H=10,N=W*H;
const SH=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1]]];
// 0 ladrador (rapido), 1 pelotero (alcance y area), 2 aullador (frena)
const DOG=[{r:2.3,cd:.62,dmg:1},{r:3.3,cd:1.25,dmg:1.1},{r:2.0,cd:1.0,dmg:.35}];
const ENE={gato:{hp:3,v:1.12,pts:60},zorro:{hp:9,v:.68,pts:150},gaviota:{hp:2.6,v:.86,pts:90,air:1},jefe:{hp:34,v:.42,pts:600}};
const turn=c=>{const m=c.map(([x,y])=>[-y,x]),a=Math.min(...m.map(p=>p[0])),b=Math.min(...m.map(p=>p[1]));return m.map(([x,y])=>[x-a,y-b])};
// configuracion segun el numero de desafio de este tipo (j = 1, 2, 3...)
const nivel=(j,rnd)=>{const u=Math.min(1,(j-1)/60),w=Math.min(7,3+Math.floor(Math.sqrt(j)*.75)),waves=[];
 for(let q=0;q<w;q++){const f=(q+1)/w,n=Math.round((4+3.2*f+q*.7)*(1+u*.75)),L=[];for(let i=0;i<n;i++){const r=rnd();L.push(j>1&&q>0&&r<.10+.18*u+.08*f?'zorro':j>2&&q>0&&r>.86-.10*u?'gaviota':'gato')}if(q===w-1&&j%4===0)L.splice(L.length>>1,0,'jefe');waves.push({e:L,gap:Math.max(.55,1.25-.35*f-.35*u)})}
 return{j,hpx:HPX(j),waves,first:7,rest:4.5,refill:Math.max(3.2,4.1-.7*u)}};
const TAB=[[1,1.05],[2,1.3],[4,1.6],[8,1.79],[15,2.34],[30,1.97],[60,1.69],[100,1.77]];   // se calibra con partidas simuladas
const HPX=j=>{for(let i=1;i<TAB.length;i++)if(j<=TAB[i][0]){const[a,b]=TAB[i-1],[c,d]=TAB[i];return b+(d-b)*(j-a)/(c-a)}return TAB.at(-1)[1]};
function Defensa(cf,rnd){rnd=rnd||Math.random;
 const g=new Array(N).fill(null),ev=[];let nid=1,pid=1,score=0,bones=3,t=0,over=0,wave=-1,wt=cf.first,q=[],qt=0,E=[],D=[],shots=[],field=null,placed=0,rows=0,bag=[];
 const hand=[null,null,null],rt=[0,.5,1];
 const mk=()=>{if(!bag.length)bag=[0,1,2,3,4,5,6,7,8].sort(()=>rnd()-.5);const s=bag.pop();let c=SH[s];for(let k=rnd()*4|0;k>0;k--)c=turn(c);const r=rnd(),ty=r<.46?0:r<.74?1:2;return{c,ty,d:rnd()*c.length|0,id:pid++}};
 const ok=(p,x,y)=>p.c.every(([a,b])=>x+a>=0&&x+a<W&&y+b>=0&&y+b<H&&!g[(y+b)*W+x+a]);
 // campo de rutas: cruzar un bloque cuesta caro, porque hay que romperlo
 const route=()=>{const d=new Float64Array(N).fill(1e9),done=new Uint8Array(N);for(let x=0;x<W;x++)d[(H-1)*W+x]=g[(H-1)*W+x]?9:1;for(;;){let b=-1,m=1e9;for(let i=0;i<N;i++)if(!done[i]&&d[i]<m){m=d[i];b=i}if(b<0)break;done[b]=1;const x=b%W,y=b/W|0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+c;if(X<0||X>=W||Y<0||Y>=H)continue;const i=Y*W+X,v=m+(g[i]?9:1);if(v<d[i])d[i]=v}}field=d;return d};
 route();
 const go=e=>{const y=Math.floor(e.y+.5),x=Math.round(e.x);if(y<0)return[x,0];if(y>=H-1)return[x,H];const i=y*W+x;let b=null,m=1e9;for(const[a,c]of[[0,1],[1,0],[-1,0],[0,-1]]){const X=x+a,Y=y+c;if(X<0||X>=W||Y<0||Y>=H)continue;const v=field[Y*W+X]+(a===e.lx&&c===e.ly?-.02:0)+(c===1?-.01:0);if(v<m){m=v;b=[X,Y,a,c]}}return b};
 const hurt=(e,d,src)=>{if(e.out)return;e.hp-=d;e.hit=.16;if(e.hp<=0){e.out=1;score+=ENE[e.k].pts;ev.push({k:'huye',id:e.id,x:e.x,y:e.y,e:e.k})}};
 const breakCell=(i,why)=>{const c=g[i];if(!c)return;g[i]=null;if(c.dog)D=D.filter(z=>z.i!==i);ev.push({k:'rompe',i,ty:c.ty,dog:c.dog,why})};
 const place=(h,x,y)=>{const p=hand[h];if(!p||!ok(p,x,y)||over)return false;const cells=[];p.c.forEach(([a,b],k)=>{const i=(y+b)*W+x+a;g[i]={ty:p.ty,p:p.id,dog:k===p.d};cells.push(i);if(k===p.d)D.push({i,ty:p.ty,cd:.35,x:x+a,y:y+b,look:0})});
  hand[h]=null;rt[h]=cf.refill;placed++;score+=10;ev.push({k:'pone',cells,ty:p.ty});
  // al caer encima de alguien, lo empuja
  for(const e of E)if(!e.air&&!e.out&&e.y>-.5){const i=Math.round(e.y)*W+Math.round(e.x);if(cells.includes(i)){hurt(e,1);e.y=Math.max(-.6,e.y-1.2);e.tx=null;e.stun=.4;ev.push({k:'golpe',id:e.id})}}
  let n=0;for(let r=0;r<H;r++){let f=true;for(let c=0;c<W;c++)if(!g[r*W+c])f=false;if(f){n++;boom(r)}}if(n){rows+=n;for(let k=0;k<3;k++)rt[k]=Math.min(rt[k],.35+k*.2);score+=300*n*n}
  route();return true};
 const boom=r=>{const dogs=[];for(let c=0;c<W;c++){const i=r*W+c;if(g[i].dog)dogs.push({x:c,ty:g[i].ty});g[i]=null}D=D.filter(z=>(z.i/W|0)!==r);ev.push({k:'fila',r,dogs});
  for(const e of E){if(e.out)continue;const d=Math.abs(e.y-r);if(d<1.7){hurt(e,6*cf.hpx**.5);if(!e.air){e.y=Math.max(-.8,e.y-1.6);e.tx=null}e.stun=.8}}
  for(const z of dogs)shots.push({k:'corre',x:z.x,y:r,vy:-7.5,hit:new Set(),id:nid++})};
 const spawn=k=>{const b=ENE[k];E.push({id:nid++,k,x:rnd()*W|0,y:-1,hp:b.hp*cf.hpx,max:b.hp*cf.hpx,v:b.v*(.94+rnd()*.12),air:b.air,slow:0,hit:0,stun:0,tx:null,dig:0,lx:0,ly:1,out:0,ph:rnd()*9,dir:0})};
 const step=dt=>{if(over)return;t+=dt;
  for(let k=0;k<3;k++)if(!hand[k]){rt[k]-=dt;if(rt[k]<=0){hand[k]=mk();ev.push({k:'mano',h:k})}}
  // si ninguna pieza cabe, se cambian
  if(hand.every(Boolean)){let any=false;for(const p of hand){let c=p.c;for(let z=0;z<4&&!any;z++){for(let y=0;y<H&&!any;y++)for(let x=0;x<W;x++)if(ok({c},x,y)){any=true;break}c=turn(c)}if(any)break}if(!any){for(let k=0;k<3;k++){hand[k]=null;rt[k]=.6}ev.push({k:'cambia'})}}
  if(q.length){qt-=dt;if(qt<=0){spawn(q.shift());qt=cf.waves[wave].gap*(.75+rnd()*.5)}}
  else if(wave<cf.waves.length-1){if(wave<0||!E.some(e=>!e.out)||wt<-14){if(wt>cf.rest&&wave>=0)wt=cf.rest}wt-=dt;if(wt<=0&&(wave<0||E.filter(e=>!e.out).length<4||wt<-10)){wave++;q=cf.waves[wave].e.slice();qt=.2;wt=cf.rest;ev.push({k:'oleada',n:wave+1,of:cf.waves.length})}}
  else if(!E.some(e=>!e.out)){over=1;ev.push({k:'gana'});return}
  for(const e of E){if(e.hit>0)e.hit-=dt;if(e.out){e.y-=dt*4.6;continue}if(e.stun>0){e.stun-=dt;continue}let v=e.v*(e.slow>0?.5:1)*dt;if(e.slow>0)e.slow-=dt;
   if(e.air){e.y+=v;e.x+=Math.sin(t*1.7+e.ph)*dt*.45;e.x=Math.max(0,Math.min(W-1,e.x))}
   else{if(!e.tx){const b=go(e);e.tx=b;if(b[2]!==undefined){e.lx=b[2];e.ly=b[3]}}
    const[X,Y]=e.tx,i=Y*W+X;if(Y<H&&g[i]){e.dig+=dt*(e.k==='jefe'?2.2:e.k==='zorro'?1.3:1);e.digging=i;if(e.dig>1.9){e.dig=0;breakCell(i,'ladron');route()}}
    else{e.digging=-1;e.dig=0;const dx=X-e.x,dy=Y-e.y,L=Math.hypot(dx,dy);e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):dy>0?0:2;if(L<=v){e.x=X;e.y=Y;e.tx=null}else{e.x+=dx/L*v;e.y+=dy/L*v}}}
   if(e.y>=H-.35){e.out=2;e.gone=1;const n=e.k==='jefe'?2:1;bones=Math.max(0,bones-n);ev.push({k:'roba',id:e.id,x:e.x,left:bones});if(bones<=0){over=-1;ev.push({k:'pierde'});return}}}
  E=E.filter(e=>!e.gone&&e.y>-2.2||(!e.out&&e.y<=-1));
  for(const d of D){d.cd-=dt;if(d.cd>0)continue;const b=DOG[d.ty];let T=null,m=-9;for(const e of E){if(e.out||e.y<-.6)continue;const L=Math.hypot(e.x-d.x,e.y-d.y);if(L<=b.r&&e.y>m){m=e.y;T=e}}if(!T)continue;d.cd=b.cd;d.look=T.x-d.x;
   if(d.ty===2){for(const e of E)if(!e.out&&Math.hypot(e.x-d.x,e.y-d.y)<=b.r){e.slow=1.5;hurt(e,b.dmg)}ev.push({k:'aulla',i:d.i})}
   else if(d.ty===0){hurt(T,b.dmg);ev.push({k:'ladra',i:d.i,x:T.x,y:T.y})}
   else{shots.push({k:'pelota',x:d.x,y:d.y,x0:d.x,y0:d.y,to:T.id,tx:T.x,ty:T.y,t:0,T:.36+Math.hypot(T.x-d.x,T.y-d.y)*.05,id:nid++});ev.push({k:'lanza',i:d.i})}}
  for(const s of shots){if(s.k==='corre'){s.y+=s.vy*dt;for(const e of E)if(!e.out&&!s.hit.has(e.id)&&Math.abs(e.x-s.x)<.8&&Math.abs(e.y-s.y)<.8){s.hit.add(e.id);hurt(e,8*cf.hpx**.5);e.stun=.5}if(s.y<-1.6)s.dead=1}
   else{s.t+=dt;const e=E.find(z=>z.id===s.to&&!z.out);if(e){s.tx=e.x;s.ty=e.y}const u=Math.min(1,s.t/s.T);s.x=s.x0+(s.tx-s.x0)*u;s.y=s.y0+(s.ty-s.y0)*u;if(u>=1){s.dead=1;ev.push({k:'pum',x:s.tx,y:s.ty});for(const z of E)if(!z.out&&Math.hypot(z.x-s.tx,z.y-s.ty)<1.05)hurt(z,DOG[1].dmg)}}}
  shots=shots.filter(s=>!s.dead)};
 return{W,H,N,g,hand,rt,step,place,ok,turn:h=>{if(hand[h]){const p=hand[h],a=p.c[p.d],m=p.c.map(([x,y])=>[-y,x]),mx=Math.min(...m.map(z=>z[0])),my=Math.min(...m.map(z=>z[1]));p.c=m.map(([x,y])=>[x-mx,y-my])}},rows:c=>{const o=[];for(let r=0;r<H;r++){let f=true;for(let x=0;x<W;x++)if(!g[r*W+x]&&!c.includes(r*W+x))f=false;if(f&&c.some(i=>(i/W|0)===r))o.push(r)}return o},
  get ev(){return ev.splice(0)},get E(){return E},get D(){return D},get shots(){return shots},get score(){return score},get bones(){return bones},get over(){return over},get wave(){return wave},get wt(){return wt},get t(){return t},get field(){return field},get placed(){return placed},get filas(){return rows},DOG,ENE,left:()=>q.length+E.filter(e=>!e.out).length+cf.waves.slice(wave+1).reduce((a,w)=>a+w.e.length,0),route}}
Defensa.nivel=nivel;Defensa.TAB=TAB;root.MotorDefensa=Defensa;if(typeof module!=='undefined')module.exports=Defensa})(typeof globalThis!=='undefined'?globalThis:this);
