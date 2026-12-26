/* Motor de "Paseo": un beagle guía recoge cachorros en fila y los lleva a la casa sin pisarse la cola ni toparse con zorros. */
(function(root){
const W=9,H=11,N=W*H,DX=[0,1,0,-1],DY=[1,0,-1,0];   // 0 abajo, 1 derecha, 2 arriba, 3 izquierda
const PAT=[[],[[1,5],[7,5],[1,8],[7,8]],[[2,4],[2,5],[6,4],[6,5],[4,8]],[[1,4],[2,4],[6,4],[7,4],[4,6],[2,8],[6,8]],[[2,4],[6,4],[2,6],[6,6],[2,8],[6,8],[4,7]],[[1,6],[2,6],[3,6],[5,6],[6,6],[7,6],[4,9]],[[2,4],[2,5],[2,6],[6,6],[6,7],[6,8],[4,9],[0,8]],[[1,4],[7,4],[3,5],[5,5],[1,7],[7,7],[3,8],[5,8]],[[2,3],[3,4],[5,6],[6,7],[2,8],[3,9],[7,4]]];
const nivel=(j,rnd)=>{const u=Math.min(1,(j-1)/50);const t=TM(j);return{j,meta:Math.min(15,5+Math.round(j*.42+(j>1?1:0))),v:3.0+.8*u,zor:j<2?0:j<5?1:j<20?2:j<48?3:4,caza:j>9?1:0,mat:j<2?PAT[0]:PAT[1+(j*3+(rnd()*2|0))%(PAT.length-1)],puerta:j<3?4:2+(j*5+(rnd()*3|0))%5,seg:t}};
const TT=[[1,45],[2,50],[4,58],[8,70],[15,85],[30,100],[60,100],[100,95]];
const TM=j=>{for(let i=1;i<TT.length;i++)if(j<=TT[i][0]){const[a,b]=TT[i-1],[c,d]=TT[i];return Math.round(b+(d-b)*(j-a)/(c-a))}return TT.at(-1)[1]};
function Paseo(cf,rnd){rnd=rnd||Math.random;const wall=new Uint8Array(N),ev=[],P=cf.puerta,at=(x,y)=>y*W+x;
 for(let x=P-1;x<=P+1;x++)for(let y=0;y<2;y++)wall[at(x,y)]=2;const door=at(P,1);wall[door]=3;const keep=new Set([at(P,2),at(P,3),at(P-1,2),at(P+1,2)]);for(const[x,y]of cf.mat)if(!keep.has(at(x,y))&&!wall[at(x,y)])wall[at(x,y)]=1;
 let t=0,left=cf.seg,bones=3,score=0,over=0,saved=0,nid=1,inv=2,p=0,dir=0,qd=[],inside=0,going=0;const start=at(P,3);
 const IN=at(P,0);let path=[start,at(P,2)],nxt=at(P,4),n=0,ofs=0,salio=0,adj=[0,0];const fol=[];let pups=[],foxes=[],items=[],itT=9;
 const free=i=>i>=0&&i<N&&!wall[i];const X=i=>i%W,Y=i=>i/W|0;
 const step1=(i,d)=>{const x=X(i)+DX[d],y=Y(i)+DY[d];return x<0||x>=W||y<0||y>=H?-1:at(x,y)};
 const used=()=>{const s=new Set([...path.slice(0,n+2),nxt]);for(const q of pups)s.add(q.i);for(const f of foxes){s.add(f.a);s.add(f.b)}for(const q of items)s.add(q.i);return s};
 const spot=(far)=>{const s=used(),L=[];for(let i=0;i<N;i++)if(free(i)&&!s.has(i)&&Y(i)>1&&(!far||Math.abs(X(i)-X(nxt))+Math.abs(Y(i)-Y(nxt))>=far)){let k=0;for(let d=0;d<4;d++)if(free(step1(i,d)))k++;if(k>1)L.push(i)}return L.length?L[rnd()*L.length|0]:-1};
 const addPup=()=>{const i=spot(3);if(i>=0){pups.push({i,id:nid++,x:X(i),y:Y(i),t:0,c:rnd()*6|0});ev.push({k:'nace',i})}};
 const need=()=>cf.meta-saved-n-pups.length;
 for(let k=0;k<Math.min(3,cf.meta);k++)addPup();
 for(let k=0;k<cf.zor;k++){let i=-1;for(let q=0;q<30&&(i<0||Y(i)<5);q++)i=spot(4);if(i>=0)foxes.push({a:i,b:i,p:0,d:rnd()*4|0,id:nid++,x:X(i),y:Y(i),hunt:cf.caza&&k===0,z:i,v:cf.v*(k===0&&cf.caza?.42:.42+.10*rnd())})}
 /* La manada recorre una curva continua que redondea las esquinas: u = celdas por detrás del guía */
 const curva3=(a,b,c,q)=>{const i=1-q,w0=i*i/2,w1=.5+q*i,w2=q*q/2;return[X(a)*w0+X(b)*w1+X(c)*w2,Y(a)*w0+Y(b)*w1+Y(c)*w2]};
 const Q=k=>k<0?nxt:path[Math.min(k,path.length-1)];
 const curva=u=>{const c=Math.max(-1,u-p),j=Math.max(0,Math.ceil(c-1e-9));return curva3(Q(j+1),Q(j),Q(j-1),j-c)};
 const pos=k=>{const c=curva(k+ofs);if(k<1){c[0]+=adj[0]*(1-k);c[1]+=adj[1]*(1-k)}return c};
 const scatter=from=>{const o=[];for(let k=fol.length;k>from;k--){const f=fol[k-1],[x,y]=pos(k);let b=-1,m=1e9;const s=used();for(let i=0;i<N;i++)if(free(i)&&!s.has(i)&&Y(i)>1){const L=Math.hypot(X(i)-x,Y(i)-y)+rnd()*1.6;if(L<m){m=L;b=i}}if(b>=0){pups.push({i:b,id:f.id,x,y,t:-.5,c:f.c,fly:1});o.push(b)}else pups.push({i:at(P,4),id:f.id,x,y,t:-.5,c:f.c,fly:1})}fol.length=from;n=from;ofs=0;return o};
 const hurt=why=>{if(inv>0)return;bones--;inv=2.2;ev.push({k:'dano',why,left:bones,at:pos(0)});scatter(0);if(bones<=0){over=-1;ev.push({k:'pierde',why:'huesos'})}};
 const body=i=>{for(let k=1;k<n;k++)if(path[k]===i)return k;return 0};
 const largo=()=>{if(path.length>n+ofs+4)path.length=n+ofs+4};
 const choose=()=>{const c=nxt;let d=dir;if(c===door){path.unshift(c);largo();nxt=IN;dir=2;return}while(qd.length){const q=qd.shift();if((q+2)%4!==dir&&q!==dir||q===dir){const j=step1(c,q);if(j>=0&&(free(j)||j===door&&q===2)){d=q;break}}}
  let j=step1(c,d);if(!(j>=0&&(free(j)||j===door&&d===2))){const L=[(dir+1)%4,(dir+3)%4].filter(q=>{const z=step1(c,q);return z>=0&&(free(z)||z===door&&q===2)});if(!L.length){d=(dir+2)%4;j=step1(c,d)}else{const sc=q=>{let z=c,m=0;for(let k=0;k<6;k++){z=step1(z,q);if(z<0||!free(z)||body(z))break;m++}return m+rnd()*.5};L.sort((a,b)=>sc(b)-sc(a));d=L[0];j=step1(c,d)}ev.push({k:'tope'})}
  path.unshift(c);largo();dir=d;nxt=j};
 const step=dt=>{if(over)return;t+=dt;if(inv>0)inv-=dt;left-=dt;if(left<=0){left=0;over=-1;ev.push({k:'pierde',why:'tiempo'});return}
  for(const q of pups){q.t+=dt;if(q.fly){const u=Math.min(1,dt*7);q.x+=(X(q.i)-q.x)*u;q.y+=(Y(q.i)-q.y)*u;if(q.t>.1)q.fly=0}else{q.x=X(q.i);q.y=Y(q.i)}}
  adj[0]*=Math.exp(-dt*11);adj[1]*=Math.exp(-dt*11);
  {const p0=p;p+=dt*cf.v*(inside&&n?1.75:1);
   if(p0<.5&&p>=.5){const c=path[0];
    if(inside){if(fol.length){const f=fol.shift();n=fol.length;ofs++;saved++;score+=60*ofs;ev.push({k:'entra',n:ofs,c:f.c,id:f.id});if(saved>=cf.meta){over=1;score+=Math.round(left)*20;ev.push({k:'gana'});return}}else{if(ofs)ev.push({k:'sale'});inside=0;ofs=0;path=[door,door,door];nxt=at(P,2);dir=0;p=0;qd=[];salio=1;adj=[0,0];inv=Math.max(inv,1);while(pups.length<3&&need()>0)addPup()}}
    else if(c===door&&!salio){inside=1;ofs=0;if(n)ev.push({k:'llega',n})}
    else{const q=pups.findIndex(z=>z.i===c&&z.t>=0);if(q>=0){const z=pups.splice(q,1)[0];fol.push({id:z.id,c:z.c});n=fol.length;score+=20;ev.push({k:'junta',n,i:c,c:z.c,id:z.id});if(pups.length<3&&need()>0)addPup()}
     const w=items.findIndex(z=>z.i===c);if(w>=0){items.splice(w,1);left+=6;ev.push({k:'hueso',i:c})}}}
   if(p>=1){p-=1;salio=0;if(inside){path.unshift(nxt);largo();nxt=IN}else choose()}
   if(!inside&&n>1&&inv<=0){const[hx,hy]=pos(0);for(let k=2;k<=n;k++){const[x,y]=pos(k);if(Math.hypot(x-hx,y-hy)<.42){hurt('cola');break}}}
   if(!pups.length&&need()>0)addPup()}
  itT-=dt;if(itT<=0){itT=11+rnd()*6;if(items.length<1){const i=spot(4);if(i>=0){items.push({i,t:8});ev.push({k:'item',i})}}}items=items.filter(z=>(z.t-=dt)>0);
  for(const f of foxes){f.p+=dt*f.v;if(f.p>=1){f.p-=1;f.z=f.a;f.a=f.b;const L=[0,1,2,3].filter(d=>{const j=step1(f.a,d);return j>=0&&free(j)&&Y(j)>1&&!foxes.some(z=>z!==f&&z.b===j)});if(L.length){let d=f.d;const back=(f.d+2)%4;if(f.hunt&&rnd()<.38+.2*Math.min(1,cf.j/80)){const[tx,ty]=n?pos(n):pos(0);L.sort((a,b)=>{const g=q=>{const j=step1(f.a,q);return Math.hypot(X(j)-tx,Y(j)-ty)};return g(a)-g(b)});d=L[0]}else if(!L.includes(d)||rnd()<.18){const M=L.filter(q=>q!==back);d=(M.length?M:L)[rnd()*(M.length||L.length)|0]}f.d=d;f.b=step1(f.a,d)}}
   [f.x,f.y]=curva3(f.z,f.a,f.b,f.p);if(inside||inv>0||over)continue;
   const[hx,hy]=pos(0);if(Math.hypot(hx-f.x,hy-f.y)<.58){hurt('zorro');continue}
   for(let k=1;k<=n;k++){const[x,y]=pos(k);if(Math.hypot(x-f.x,y-f.y)<.54){scatter(k-1);ev.push({k:'asusta',at:[x,y]});inv=.8;break}}}};
 return{W,H,N,wall,door,P,step,turn:d=>{/* todavía alcanza a doblar en esta casilla: corrige sin que se note el salto */
  if(!inside&&!over&&!salio&&p<.36&&!qd.length&&d!==dir&&path[0]!==door){const a=path[1],c=path[0],pd=[0,1,2,3].find(q=>step1(a,q)===c);if(pd===undefined||d!==(pd+2)%4){const j=step1(c,d);if(j>=0&&(free(j)||j===door&&d===2)){const u=curva(0);nxt=j;dir=d;const v=curva(0);adj=[adj[0]+u[0]-v[0],adj[1]+u[1]-v[1]];return}}}
  const l=qd.length?qd.at(-1):dir;if(d!==l&&(d+2)%4!==l&&qd.length<2)qd.push(d);else if(qd.length&&(d+2)%4===qd.at(-1))qd[qd.length-1]=d===dir||(d+2)%4===dir?qd.at(-1):d},pos,fol,get ofs(){return ofs},get p(){return p},get ev(){return ev.splice(0)},get ev_(){return ev.splice(0)},get pups(){return pups},get foxes(){return foxes},get items(){return items},get dir(){return dir},get left(){return left},get bones(){return bones},get score(){return score},get saved(){return saved},get over(){return over},get inside(){return inside},get inv(){return inv},get t(){return t},get nxt(){return nxt},get path(){return path},get n(){return n},step1,free,meta:cf.meta}}
Paseo.nivel=nivel;Paseo.TT=TT;root.MotorPaseo=Paseo;if(typeof module!=='undefined')module.exports=Paseo})(typeof globalThis!=='undefined'?globalThis:this);
