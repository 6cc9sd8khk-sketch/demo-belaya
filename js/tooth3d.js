/* «Белая линия» — 3D-зуб в разрезе (blender/tooth.py → model/tooth.glb).
   Состояние анимации — window.TS, его двигает скролл-таймлайн в app.js.
   Рендер только когда блок на экране и что-то изменилось; SVG остаётся запасным вариантом. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './GLTFLoader.js';
import {DRACOLoader} from './DRACOLoader.js';
import {RGBELoader} from './RGBELoader.js';

const box=document.querySelector('#anat .an-c');
const small=matchMedia('(max-width:900px)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const TS=window.TS||(window.TS={ex:0,en:1,de:1,pu:1,ro:1,out:0,imp:0,cap:0,crn:0,rot:0});

function cv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
function rnd(s){return()=>(s=(s*16807)%2147483647)/2147483647}
/* текстуры разреза: зерно + трубочки дентина/призмы эмали, расходящиеся от пульпы */
function cutTex(kind){const R=rnd(kind.length*977+13);
  const c=cv(512,512,(g,w,h)=>{const base={enamel:[236,240,246],dentin:[250,228,176],root:[246,222,170],pulp:[176,58,74],crown:[246,245,242],implant:[178,184,192],abut:[214,176,104]}[kind];
    g.fillStyle=`rgb(${base})`;g.fillRect(0,0,w,h);
    const id=g.getImageData(0,0,w,h),d=id.data;
    for(let i=0;i<d.length;i+=4){const n=(R()-.5)*(kind==='implant'||kind==='abut'?10:16);d[i]+=n;d[i+1]+=n;d[i+2]+=n}
    g.putImageData(id,0,0);
    if(kind==='dentin'||kind==='enamel'||kind==='root'){
      const cx=w*.5,cy=h*(1-.65);g.lineWidth=kind==='enamel'?.6:.8;
      for(let k=0;k<(kind==='enamel'?700:450);k++){const a=R()*Math.PI*2,r0=(kind==='enamel'?.33:.1)*w+R()*20,r1=r0+(.08+R()*.3)*w;
        g.strokeStyle=kind==='enamel'?`rgba(170,190,215,${.08+R()*.12})`:`rgba(170,120,50,${.05+R()*.08})`;
        g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.quadraticCurveTo(cx+Math.cos(a+.05)*(r0+r1)/2,cy+Math.sin(a+.05)*(r0+r1)/2,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.stroke()}}
    if(kind==='implant'||kind==='abut'){g.globalAlpha=.06;for(let y=0;y<h;y+=2){g.fillStyle=R()>.5?'#fff':'#000';g.fillRect(0,y,w,1)}g.globalAlpha=1}
  });
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
/* перикиматы — тонкие горизонтальные гребешки на эмали (bump по высоте) */
function periTex(){const R=rnd(7);const c=cv(8,2048,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);
  let y=0;while(y<h){const s=4+R()*7;const v=110+R()*60;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,y,w,s*.45);y+=s}});
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}

const idle=()=>new Promise(r=>setTimeout(r,0));
/* текстуры по одной, с паузами — без длинных задач в основном потоке */
async function materials(){const P=(o)=>new THREE.MeshPhysicalMaterial(Object.assign({vertexColors:true},o));const peri=periTex();
  const T={};for(const k of ['enamel','dentin','root','pulp','crown','implant','abut']){T[k]=cutTex(k);await idle()}
  const M={
    enamel:P({color:0xe8e3d8,roughness:.2,clearcoat:.7,clearcoatRoughness:.12,ior:1.63,specularIntensity:1,sheen:.25,sheenColor:0xdfe8ff,sheenRoughness:.5,bumpMap:peri,bumpScale:.9}),
    enamel_cut:P({map:T.enamel,color:0xe4e6ea,roughness:.42,clearcoat:.35,clearcoatRoughness:.3}),
    dentin:P({color:0xf6e6c2,roughness:.5}),
    dentin_cut:P({map:T.dentin,roughness:.58}),
    pulp:P({color:0xd8a0a4,roughness:.32,clearcoat:.5,clearcoatRoughness:.2,emissive:0x2a0008,emissiveIntensity:.5}),
    pulp_cut:P({map:T.pulp,roughness:.42,clearcoat:.4,clearcoatRoughness:.25}),
    root:P({color:0xeee6d6,roughness:.55}),
    root_cut:P({map:T.root,roughness:.6}),
    crown:P({color:0xe4e1dc,roughness:.14,clearcoat:1,clearcoatRoughness:.06,ior:2.1,specularIntensity:1}),
    crown_cut:P({map:T.crown,color:0xe2dfda,roughness:.4}),
    implant:P({vertexColors:false,color:0xc3c8cf,metalness:1,roughness:.3}),
    implant_cut:P({vertexColors:false,map:T.implant,metalness:.85,roughness:.45}),
    abut:P({vertexColors:false,color:0xe0bb72,metalness:1,roughness:.22}),
    abut_cut:P({vertexColors:false,map:T.abut,metalness:.85,roughness:.4}),
  };
  // одинаковый набор возможностей → меньше разных шейдеров (3 вместо ~9): быстрее первая отрисовка
  for(const m of Object.values(M)){m.ior=1.6;m.specularIntensity=1;m.vertexColors=true;
    if(small){m.clearcoat=0;m.sheen=0}else m.clearcoat=Math.max(m.clearcoat,.02)}
  return M}

async function init(){
  const canvas=document.createElement('canvas');canvas.className='t3d';box.prepend(canvas);
  let r;try{r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){canvas.remove();return}
  r.setPixelRatio(Math.min(devicePixelRatio,small?1.75:1.5));r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.02;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,50);
  const draco=new DRACOLoader().setDecoderPath('js/draco/');draco.setDecoderConfig({type:'wasm'});
  let g,h;try{[g,h]=await Promise.all([new GLTFLoader().setDRACOLoader(draco).loadAsync('model/tooth.glb?v=2'),new RGBELoader().loadAsync('hdr/studio_1k.hdr')])}
  catch(e){console.warn('tooth3d',e);canvas.remove();r.dispose();return}
  draco.dispose();
  const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromEquirectangular(h).texture;pm.dispose();h.dispose();
  scene.environmentIntensity=.85;scene.environmentRotation.y=-.6;
  const key=new THREE.DirectionalLight(0xfff3e4,1.7);key.position.set(-3,4,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xb8c8ff,2.2);rim.position.set(4,1.5,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffffff,.6);fill.position.set(2,-3,4);scene.add(fill);

  const M=await materials(),L={};
  g.scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;const m=M[n];if(!m)return;
    o.material=m.clone();o.material.userData.base=n;
    const layer=n.replace('_cut','');(L[layer]||(L[layer]=[])).push(o)});
  // слои в группы, чтобы двигать целиком
  const pivot=new THREE.Group(),G={};scene.add(pivot);
  for(const k of ['enamel','dentin','pulp','root','crown','implant','abut']){G[k]=new THREE.Group();pivot.add(G[k]);(L[k]||[]).forEach(o=>{G[k].add(o)})}
  const imp=new THREE.Group();imp.add(G.implant,G.abut);pivot.add(imp);
  function op(k,v){v=Math.max(0,Math.min(1,v));G[k].visible=v>.01;G[k].traverse(o=>{if(!o.isMesh)return;const m=o.material;
    const tr=v<.995;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.opacity=v;m.depthWrite=v>.6})}

  const ms={x:0,y:0,tx:0,ty:0};
  if(fine)document.querySelector('#anat').addEventListener('pointermove',e=>{ms.tx=e.clientX/innerWidth-.5;ms.ty=e.clientY/innerHeight-.5});
  let W=0,H=0;
  function resize(){const w=canvas.clientWidth,hh=canvas.clientHeight;if(!w||!hh)return false;if(w===W&&hh===H)return true;W=w;H=hh;
    r.setSize(w,hh,false);cam.aspect=w/hh;
    const t=Math.tan(THREE.MathUtils.degToRad(cam.fov/2)),needH=small?2.95:3.25,needW=small?1.7:1.9;
    const dist=Math.max(needH/2/t,needW/2/(t*cam.aspect));cam.position.set(0,-.12,dist);cam.lookAt(0,-.18,0);cam.updateProjectionMatrix();return true}

  let last='',on=false;
  function apply(){const s=TS,ex=s.ex;
    G.enamel.position.y=.42*ex;G.dentin.position.y=.2*ex;G.pulp.position.y=0;
    // плоскости разреза разных слоёв при раскрытии перекрываются — разносим по глубине, чтобы не мерцали
    G.dentin.position.z=.006*ex;G.pulp.position.z=.012*ex;G.root.position.z=.006*ex;
    G.root.position.y=-.32*ex-s.out*3.2;G.root.rotation.z=s.out*.55;G.root.position.x=s.out*.35;
    imp.position.y=-(1-s.imp)*2.6;
    G.crown.position.y=.42*(1-s.cap);
    op('enamel',s.en);op('dentin',s.de);op('pulp',s.pu);op('root',s.ro*(1-s.out*.9));op('crown',s.crn);
    op('implant',Math.min(1,s.imp*4));op('abut',Math.min(1,s.imp*4));
    pivot.rotation.set(.1+ms.y*.12,-.62+s.rot*1.0+ms.x*.35,0)}
  function tick(){if(!on)return;requestAnimationFrame(tick);
    ms.x+=(ms.tx-ms.x)*.06;ms.y+=(ms.ty-ms.y)*.06;
    const sig=[TS.ex,TS.en,TS.de,TS.pu,TS.ro,TS.out,TS.imp,TS.cap,TS.crn,TS.rot,ms.x,ms.y].map(v=>v.toFixed(4)).join()+W+'x'+H+canvas.clientWidth+canvas.clientHeight;
    if(sig===last)return;last=sig;if(!resize())return;apply();r.render(scene,cam)}
  resize();apply();
  try{await r.compileAsync(scene,cam)}catch(e){}
  r.render(scene,cam);box.classList.add('is3d');window.__t3p=r.info.programs.length;
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!on){on=true;last='';tick()}else if(!v)on=false},{rootMargin:'80px'}).observe(canvas);
}

if(box){const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();(window.requestIdleCallback||setTimeout)(init,{timeout:500})},{rootMargin:'150% 0px'});io.observe(box)}
