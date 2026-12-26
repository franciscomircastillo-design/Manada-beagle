/* Sonido: grabaciones reales (instrumentos y perros) con Web Audio. Dos volúmenes: efectos y música. */
const Sonido=(()=>{
const FX=['x','quita','cae','mal','hueso','linea','pista','boton','deshacer','vida','gana','pierde','guau1','guau2','guau3','yip1','yip2','yip3','manada','miau','miau2','bufido','zorro','gaviota','nota1','nota2','nota3','nota4','nota5','nota6','nota7','nota8','cohete','explota','madera','pone','barro','nam','pelota','corno','roba','entrega','choque','tiempo'];
const MU={calma:46.82925,corre:31.4754};
let ac=null,out,fx,mu,B={},raw={},on=true,mus=true,want=null,cur=null,last={},fallo=false;
const start=b=>{const d=b.getChannelData(0);let i=0;const n=Math.min(d.length,8000);while(i<n&&Math.abs(d[i])<.0025)i++;return i<n?Math.max(0,i-30)/b.sampleRate:0};
const dec=(k,ab)=>new Promise(r=>{try{const p=ac.decodeAudioData(ab,b=>{b._o=start(b);B[k]=b;r()},()=>r());p?.catch?.(()=>r())}catch{r()}});
// los archivos se bajan al abrir y se decodifican tras el primer toque, como exige el iPhone
const baja=()=>{for(const k of FX)fetch('s-'+k+'.mp3').then(r=>r.arrayBuffer()).then(a=>{raw[k]=a;if(ac)dec(k,raw[k]).then(()=>delete raw[k])}).catch(()=>{});for(const k in MU)fetch('m-'+k+'.mp3').then(r=>r.arrayBuffer()).then(a=>{raw['m-'+k]=a;if(ac)dec('m-'+k,a).then(()=>{delete raw['m-'+k];if(want===k)musica(k)})}).catch(()=>{})};
const abre=()=>{if(ac||fallo){if(ac&&ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});return}
 try{if(navigator.audioSession)navigator.audioSession.type='ambient';ac=new(window.AudioContext||window.webkitAudioContext)()}catch{fallo=true;return}
 const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.004;c.release.value=.18;c.connect(ac.destination);out=ac.createGain();out.gain.value=.95;out.connect(c);fx=ac.createGain();fx.gain.value=on?1:0;fx.connect(out);mu=ac.createGain();mu.gain.value=mus?.34:0;mu.connect(out);
 ac.resume?.().catch?.(()=>{});for(const k of Object.keys(raw))dec(k,raw[k]).then(()=>{delete raw[k];if('m-'+want===k)musica(want)})};
const play=(k,o={})=>{if(!on||!ac||ac.state!=='running')return;if(k==='guau')k='guau'+(1+Math.random()*3|0);if(k==='yip')k='yip'+(1+Math.random()*3|0);const b=B[k];if(!b)return;const now=ac.currentTime,g=o.gap??.035;if(now-(last[k]??-9)<g)return;last[k]=now;
 const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.playbackRate.value=(o.r??1)*(o.fijo?1:1+(Math.random()-.5)*.03);v.gain.value=o.v??.8;s.connect(v);if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,o.pan));v.connect(p);p.connect(fx)}else v.connect(fx);s.start(now+(o.d??0),b._o)};
const musica=k=>{want=k;if(!ac)return;const b=k&&B['m-'+k];if(cur&&cur.k===k)return;const now=ac.currentTime;if(cur){const c=cur;c.g.gain.cancelScheduledValues(now);c.g.gain.setValueAtTime(c.g.gain.value,now);c.g.gain.linearRampToValueAtTime(0,now+.9);c.s.stop(now+1);cur=null}
 if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=b._o;s.loopEnd=Math.min(b.duration,b._o+MU[k]);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+1.2);s.connect(g);g.connect(mu);s.start(now,b._o);cur={k,s,g}};
const baja2=(v,ms=1.4)=>{if(!ac||!mus)return;const n=ac.currentTime;mu.gain.cancelScheduledValues(n);mu.gain.setValueAtTime(mu.gain.value,n);mu.gain.linearRampToValueAtTime(.34*v,n+.08);mu.gain.linearRampToValueAtTime(.34,n+ms+.8)};
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,abre,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})});
baja();
return{play,musica,atenua:baja2,set(a,b){on=a;mus=b;if(ac){fx.gain.value=on?1:0;mu.gain.cancelScheduledValues(0);mu.gain.value=mus?.34:0}},get estado(){return{ac:ac?.state,listos:Object.keys(B).length,suena:cur?.k,fx:FX.length}}}})();
