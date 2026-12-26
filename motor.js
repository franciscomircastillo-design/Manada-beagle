/* Motor de los desafíos: combinar piezas. Sin dibujos: entrega los pasos y la pantalla los anima.
   Casilla i = fila*W + columna. Especiales: 1 cohete de fila, 2 cohete de columna, 3 explosión, 4 beagle glotón. */
(function(root){
const W=8;
function Motor(d,rnd){rnd=rnd||Math.random;
 const H=d.h,N=W*H,act=new Array(N).fill(false),t=new Array(N).fill(-1),s=new Array(N).fill(0),id=new Array(N).fill(0),box=new Array(N).fill(0),pup=new Array(N).fill(false),mud=new Array(N).fill(0);
 for(let i=0;i<N;i++){const c=d.b[i];act[i]=c!=='#';if(c==='1'||c==='2')mud[i]=+c;if(c==='k')box[i]=1;if(c==='K')box[i]=2;if(c==='p'||c==='P'){box[i]=c==='P'?2:1;pup[i]=true}}
 let next=1,score=0,moves=d.m;const goals=d.g.map(g=>({k:g[0],t:g[1],n:g[2]}));   // k: 't' juntar, 'b' barro, 'p' cachorros
 const R=i=>i/W|0,C=i=>i%W,free=i=>act[i]&&!box[i],col=()=>rnd()*d.c|0;
 const hit=(k,ty)=>{for(const g of goals)if(g.k===k&&(k!=='t'||g.t===ty)&&g.n>0)g.n--};
 const need=ty=>goals.some(g=>g.k==='t'&&g.t===ty&&g.n>0);
 const done=()=>goals.every(g=>g.n<=0);
 // tramos de 3 o más iguales, agrupados cuando se cruzan
 const groups=(a,b)=>{const runs=[];const scan=(st,dx,len)=>{let k=0;while(k<len){const i=st+k*dx;if(!free(i)||t[i]<0||s[i]===4){k++;continue}let j=k+1;while(j<len){const q=st+j*dx;if(!free(q)||t[q]!==t[i]||s[q]===4)break;j++}if(j-k>=3)runs.push({v:dx===W,c:Array.from({length:j-k},(_,q)=>st+(k+q)*dx)});k=j}};
  for(let r=0;r<H;r++)scan(r*W,1,W);for(let c=0;c<W;c++)scan(c,W,H);
  const G=[];for(const u of runs){const hits=G.filter(g=>u.c.some(i=>g.set.has(i)));const g={set:new Set(u.c),runs:[u]};for(const h of hits){h.set.forEach(i=>g.set.add(i));g.runs.push(...h.runs);G.splice(G.indexOf(h),1)}G.push(g)}
  for(const g of G){const m=Math.max(...g.runs.map(u=>u.c.length)),x=g.runs.some(u=>u.v)&&g.runs.some(u=>!u.v);g.make=m>=5?4:x?3:m===4?(g.runs[0].v?2:1):0;const L=[...g.set];
   g.at=g.set.has(b)?b:g.set.has(a)?a:x?L.find(i=>g.runs.filter(u=>u.c.includes(i)).length>1)??L[0]:L[L.length>>1];g.ty=t[L[0]]}
  return G};
 // elimina casillas en cadena; d = retraso en ms para animar la onda
 const blast=(seeds,made,casc)=>{const st={k:'clear',out:[],fx:[],made:[],box:[],mud:[],casc,gain:0},seen=new Set(),bx=new Set(),q=seeds.slice();
  const push=(i,dl,m)=>{if(i>=0&&i<N&&act[i])q.push({i,d:dl,m})};
  while(q.length){let b=0;for(let k=1;k<q.length;k++)if(q[k].d<q[b].d)b=k;const{i,d:dl,m}=q.splice(b,1)[0];
   if(box[i]>0){if(bx.has(i))continue;bx.add(i);box[i]--;st.box.push({i,d:dl,left:box[i],pup:!box[i]&&pup[i]});st.gain+=30;if(!box[i]&&pup[i]){pup[i]=false;hit('p');st.gain+=300}continue}
   if(seen.has(i)||t[i]<0&&s[i]!==4)continue;seen.add(i);
   if(mud[i]>0){mud[i]--;st.mud.push({i,d:dl,left:mud[i]});hit('b');st.gain+=20}
   const ty=t[i],sp=s[i],keep=made&&made.find(x=>x.i===i);if(sp!==4)hit('t',ty);st.gain+=20*casc;
   if(m)for(const v of[C(i)>0?i-1:-1,C(i)<W-1?i+1:-1,i-W,i+W])if(v>=0&&v<N&&act[v]&&box[v]>0)push(v,dl+40);
   st.out.push({i,d:dl,id:id[i],t:ty,s:sp,keep:!!keep});
   if(sp===1){st.fx.push({k:'row',i,d:dl});for(let c=0;c<W;c++)push(R(i)*W+c,dl+Math.abs(c-C(i))*38)}
   else if(sp===2){st.fx.push({k:'col',i,d:dl});for(let r=0;r<H;r++)push(r*W+C(i),dl+Math.abs(r-R(i))*38)}
   else if(sp===3){st.fx.push({k:'bomb',i,d:dl,r:1});for(let r=-1;r<2;r++)for(let c=-1;c<2;c++)if(C(i)+c>=0&&C(i)+c<W)push(i+r*W+c,dl+90)}
   else if(sp===4)eat(i,common(),dl,st,push,0);
   if(keep){s[i]=keep.s;if(keep.s===4)t[i]=-1;id[i]=next++;st.made.push({i,id:id[i],t:t[i],s:s[i]});st.gain+=[0,100,100,150,300][keep.s]}
   else{t[i]=-1;s[i]=0;id[i]=0}}
  st.goals=goals.map(g=>g.n);score+=st.gain;st.score=score;return st};
 const common=()=>{const n=new Array(d.c).fill(0);for(let i=0;i<N;i++)if(free(i)&&t[i]>=0&&s[i]!==4)n[t[i]]+=1+(need(t[i])?.6:0);let b=0;for(let k=1;k<d.c;k++)if(n[k]>n[b])b=k;return b};
 // el beagle recorre el tablero comiéndose todas las piezas de un tipo
 const eat=(i,ty,dl,st,push,as)=>{const T=[];for(let k=0;k<N;k++)if(k!==i&&free(k)&&t[k]===ty&&s[k]!==4)T.push(k);const path=[];let c=i;while(T.length){let b=0;const f=k=>Math.hypot(R(k)-R(c),C(k)-C(c));for(let k=1;k<T.length;k++)if(f(T[k])<f(T[b]))b=k;c=T.splice(b,1)[0];path.push(c)}
  const gap=Math.min(110,1300/Math.max(1,path.length));path.forEach((k,j)=>{if(as&&!s[k])s[k]=as===3?3:rnd()<.5?1:2;push(k,dl+230+j*gap)});st.fx.push({k:'dog',i,d:dl,path,gap,ty})};
 // gravedad por pasos: baja recto o, si una caja tapa la columna, en diagonal
 const fall=()=>{const mv=new Map();let tick=0,ch=true;const src=i=>{for(let k=i-W;k>=0&&act[k];k-=W){if(box[k])return false;if(id[k])return true}return true};
  const rec=(i,j)=>{const p=id[i];if(!mv.has(p))mv.set(p,{id:p,t:t[i],s:s[i],path:[[tick,i]]});mv.get(p).path.push([tick+1,j]);t[j]=t[i];s[j]=s[i];id[j]=id[i];t[i]=-1;s[i]=0;id[i]=0};
  while(ch&&tick<60){ch=false;const mvd=new Set();for(let i=N-1;i>=0;i--){if(!free(i)||id[i])continue;const u=i-W;
    if(u>=0&&act[u]){if(!box[u]&&id[u]){if(!mvd.has(id[u])){const p=id[u];rec(u,i);mvd.add(p);ch=true}}
     else if(!src(i)){for(const x of rnd()<.5?[-1,1]:[1,-1]){const c=C(i)+x;if(c<0||c>=W)continue;const v=u+x;if(act[v]&&!box[v]&&id[v]&&!mvd.has(id[v])&&!(v+W<N&&free(v+W)&&!id[v+W])){const p=id[v];rec(v,i);mvd.add(p);ch=true;break}}}}
    else{t[i]=col();s[i]=0;id[i]=next++;mv.set(id[i],{id:id[i],t:t[i],s:0,nw:true,path:[[tick,i-W],[tick+1,i]]});mvd.add(id[i]);ch=true}}
   tick++}
  return{k:'fall',mv:[...mv.values()],ticks:tick}};
 const swp=(a,b)=>{for(const z of[t,s,id]){const x=z[a];z[a]=z[b];z[b]=x}};
 const near=(a,b)=>R(a)===R(b)&&Math.abs(a-b)===1||Math.abs(a-b)===W;
 const wins=(a,b)=>{if(!free(a)||!free(b)||!id[a]||!id[b])return 0;if(s[a]===4||s[b]===4||s[a]&&s[b])return 2;swp(a,b);const g=groups(a,b);swp(a,b);return g.length?1:0};
 const all=()=>{const L=[];for(let i=0;i<N;i++){if(!free(i))continue;if(C(i)<W-1&&wins(i,i+1))L.push([i,i+1]);if(i+W<N&&wins(i,i+W))L.push([i,i+W])}return L};
 const settle=(steps)=>{let k=1;for(;;){steps.push(fall());const g=groups(-1,-1);if(!g.length||k>25)break;k++;steps.push(match(g,k))}
  if(!all().length){const F=[];for(let i=0;i<N;i++)if(free(i)&&id[i])F.push(i);for(let tries=0;tries<200;tries++){for(let q=F.length-1;q>0;q--)swp(F[q],F[rnd()*(q+1)|0]);if(tries>20)for(const i of F)if(!s[i])t[i]=col();if(!groups(-1,-1).length&&all().length)break}steps.push({k:'mix',at:F.map(i=>({i,id:id[i],t:t[i],s:s[i]}))})}return steps};
 const match=(G,c)=>{const seeds=[],made=[];for(const g of G){g.set.forEach(i=>seeds.push({i,d:0,m:true}));if(g.make)made.push({i:g.at,s:g.make})}return blast(seeds,made,c)};
 const play=(a,b)=>{if(!near(a,b)||!wins(a,b))return null;moves--;const sa=s[a],sb=s[b],steps=[{k:'swap',a,b}];let st;
  if(sa===4||sb===4||sa&&sb){const pa=sa,pb=sb;swp(a,b);   // la pieza que se movió queda en b
   const seeds=[],D=[];const add=(i,dl)=>{if(i>=0&&i<N&&act[i])seeds.push({i,d:dl})};
   st={fx:[]};const X=[];
   if(pa===4&&pb===4){s[a]=s[b]=0;X.push({k:'manada',i:b,d:0});for(let i=0;i<N;i++)add(i,200+Math.hypot(R(i)-R(b),C(i)-C(b))*75)}
   else if(pa===4||pb===4){const di=pa===4?b:a,o=pa===4?a:b,ty=t[o],as=s[o];const tmp={fx:X};const P=[];eat(di,ty,0,tmp,(i,dl)=>P.push({i,d:dl}),as);seeds.push({i:di,d:0,skip:true},...P);s[di]=0;t[di]=-2}
   else{s[a]=s[b]=0;const l=x=>x===1||x===2;
    if(l(pa)&&l(pb)){X.push({k:'row',i:b,d:0},{k:'col',i:b,d:0});for(let c=0;c<W;c++)add(R(b)*W+c,Math.abs(c-C(b))*38);for(let r=0;r<H;r++)add(r*W+C(b),Math.abs(r-R(b))*38)}
    else if(pa===3&&pb===3){X.push({k:'bomb',i:b,d:0,r:2});for(let r=-2;r<3;r++)for(let c=-2;c<3;c++)if(C(b)+c>=0&&C(b)+c<W)add(b+r*W+c,Math.hypot(r,c)*70)}
    else{for(let q=-1;q<2;q++){if(R(b)+q>=0&&R(b)+q<H){X.push({k:'row',i:b+q*W,d:60});for(let c=0;c<W;c++)add((R(b)+q)*W+c,60+Math.abs(c-C(b))*38)}if(C(b)+q>=0&&C(b)+q<W){X.push({k:'col',i:b+q,d:60});for(let r=0;r<H;r++)add(r*W+C(b)+q,60+Math.abs(r-R(b))*38)}}}
    add(a,0)}
   const dog=seeds.find(z=>z.skip);if(dog)seeds.splice(seeds.indexOf(dog),1);
   const c=blast(seeds,null,2);if(dog){c.out.push({i:dog.i,d:0,id:id[dog.i],t:-1,s:4,keep:false});t[dog.i]=-1;s[dog.i]=0;id[dog.i]=0}
   c.fx=X.concat(c.fx);c.combo=true;steps.push(c)}
  else{swp(a,b);steps.push(match(groups(a,b),1))}
  return settle(steps)};
 // premio final: cada movimiento sobrante se vuelve cohete y estalla
 const party=()=>{const F=[];for(let i=0;i<N;i++)if(free(i)&&id[i]&&!s[i])F.push(i);const n=Math.min(moves,12,F.length),L=[];for(let q=0;q<n;q++){const i=F.splice(rnd()*F.length|0,1)[0];s[i]=rnd()<.5?1:2;L.push({i,id:id[i],t:t[i],s:s[i]})}
  const seeds=[];let k=0;for(let i=0;i<N;i++)if(free(i)&&s[i])seeds.push({i,d:k++*90});score+=moves*100;moves=0;const steps=[{k:'up',at:L}];if(seeds.length){steps.push(blast(seeds,null,2));let c=2;for(;;){steps.push(fall());const g=groups(-1,-1);if(!g.length||c>25)break;c++;steps.push(match(g,c))}}return steps};
 const fill=()=>{for(let q=0;q<200;q++){for(let i=0;i<N;i++){if(!free(i)){t[i]=-1;id[i]=0;continue}let k=0;do{t[i]=col()}while(k++<30&&(C(i)>1&&free(i-1)&&free(i-2)&&t[i-1]===t[i]&&t[i-2]===t[i]||i>=2*W&&free(i-W)&&free(i-2*W)&&t[i-W]===t[i]&&t[i-2*W]===t[i]));s[i]=0;id[i]=next++}if(!groups(-1,-1).length&&all().length>1)return}};
 fill();
 // valor de una jugada, para sugerir y para calibrar la dificultad
 const worth=(a,b)=>{let v=0;const cell=i=>{let q=.4+R(i)*.05;if(t[i]>=0&&need(t[i]))q+=3;if(mud[i])q+=4;for(const z of[C(i)>0?i-1:-1,C(i)<W-1?i+1:-1,i-W,i+W])if(z>=0&&z<N&&act[z]&&box[z])q+=pup[z]?5:1.5;if(s[i])q+=6;return q};
  if(s[a]===4||s[b]===4)return 24;if(s[a]&&s[b])return 18;swp(a,b);for(const g of groups(a,b)){g.set.forEach(i=>v+=cell(i));v+=[0,5,5,7,14][g.make]}swp(a,b);return v};
 const best=()=>{let b=null,m=-1;for(const[x,y]of all()){const v=worth(x,y)+rnd()*.5;if(v>m){m=v;b=[x,y]}}return b};
 return{W,H,N,act,t,s,id,box,pup,mud,goals,play,party,best,all,near,free,done,get moves(){return moves},get score(){return score},addMoves(n){moves+=n}}}
root.Motor=Motor;if(typeof module!=='undefined')module.exports=Motor})(typeof globalThis!=='undefined'?globalThis:this);
