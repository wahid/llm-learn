/* ================= 3D engine ================= */
let MINT=0x0071e3,CORAL=0xf56300,DIM=0xc7c7cc,P={},grid=null;
const PAL={
  light:{ink:'#0f172a',ink2:'#334155',mute:'#64748b',faint:'#cbd5e1',accent:'#2563eb',hl:'#ea580c',chip:'#ffffff',onAccent:'#ffffff',tool:'#7c3aed',
    n:{accent:0x2563eb,hl:0xea580c,dim:0xcbd5e1,tool:0x7c3aed,neutral:0x94a3b8,fog:0xfafafa,g1:0xe2e8f0,g2:0xf1f5f9,star:0x94a3b8,starOp:0,emis:.06}},
  dark:{ink:'#fafafa',ink2:'#d4d4d8',mute:'#a1a1aa',faint:'#3f3f46',accent:'#3b82f6',hl:'#f97316',chip:'#18181b',onAccent:'#ffffff',tool:'#8b5cf6',
    n:{accent:0x3b82f6,hl:0xf97316,dim:0x3f3f46,tool:0x8b5cf6,neutral:0x71717a,fog:0x0c0c0f,g1:0x27272a,g2:0x18181b,star:0x71717a,starOp:.35,emis:.22}}
};
const isDark=()=>{const c=getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255];return (+c[0]+ +c[1]+ +c[2])/3<128;};
function applyPalette(){
  P=PAL[isDark()?'dark':'light'];MINT=P.n.accent;CORAL=P.n.hl;DIM=P.n.dim;
  if(!GL)return;
  scene.fog.color.setHex(P.n.fog);
  stars.material.color.setHex(P.n.star);stars.material.opacity=P.n.starOp;
  if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose();}
  grid=new T.GridHelper(80,80,P.n.g1,P.n.g2);grid.position.y=-3;scene.add(grid);
}
let GL=true,T=window.THREE,renderer,scene,camera,controls,root,movers=[],tweens=[],camGoal=null,camT=0,lastView=null,stars;
try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  $('#stage').prepend(renderer.domElement);
  scene=new T.Scene();scene.fog=new T.Fog(0xeef0f5,24,70);
  camera=new T.PerspectiveCamera(45,1,0.1,300);camera.position.set(0,2,12);
  controls=new T.OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.enablePan=false;controls.minDistance=3;controls.maxDistance=50;
  controls.minAzimuthAngle=-Math.PI/3.2;controls.maxAzimuthAngle=Math.PI/3.2;controls.minPolarAngle=.25;controls.maxPolarAngle=Math.PI/2.05;
  controls.addEventListener('start',()=>{camT=0;});
  scene.add(new T.AmbientLight(0xffffff,.5));
  const dl=new T.DirectionalLight(0xffffff,.9);dl.position.set(5,10,8);scene.add(dl);
  const pl=new T.PointLight(MINT,1.4,40);pl.position.set(-7,5,6);scene.add(pl);
  const pc=new T.PointLight(CORAL,.8,40);pc.position.set(8,-2,4);scene.add(pc);
  const n=1400,sp=new Float32Array(n*3);
  for(let i=0;i<n;i++){const r=28+Math.random()*40,a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1);sp[i*3]=r*Math.sin(b)*Math.cos(a);sp[i*3+1]=r*Math.cos(b);sp[i*3+2]=r*Math.sin(b)*Math.sin(a);}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));
  stars=new T.Points(sg,new T.PointsMaterial({color:0x8e8e93,size:.12,transparent:true,opacity:.3}));scene.add(stars);
  root=new T.Group();scene.add(root);
}catch(e){GL=false;$('#glfail').style.display='grid';$('#hudH').hidden=true;}

applyPalette();
function onTheme(){const was=P;applyPalette();if(was!==P&&typeof scenes!=='undefined'&&scenes[S.tab])scenes[S.tab]();}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',onTheme);
new MutationObserver(onTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

function clear(){
  if(!GL)return;
  root.traverse(o=>{o.geometry?.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{m.map?.dispose();m.dispose();});});
  root.clear();movers=[];tweens=[];controls.autoRotate=false;
}
const mat=(c,e=.25)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e*(P.n?P.n.emis/.25:1),roughness:.42,metalness:.05});
function label(txt,{h=.45,color=P.ink,weight=600,bg=null,mono=false}={}){
  const c=document.createElement('canvas'),x=c.getContext('2d'),fs=64;
  const font=`${weight} ${fs}px ${mono?'"SF Mono",ui-monospace,"JetBrains Mono",monospace':'-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,"Segoe UI",sans-serif'}`;
  x.font=font;const w=Math.ceil(x.measureText(txt).width)+(bg?56:12),hh=Math.round(fs*1.45);
  c.width=w;c.height=hh;x.font=font;
  if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(0,0,w,hh,hh/2):x.rect(0,0,w,hh);x.fill();}
  x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,hh/2+3);
  const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;t.anisotropy=4;
  const s=new T.Mesh(new T.PlaneGeometry(h*w/hh,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide}));
  s.renderOrder=2;return s;
}
function mv(o,p,s,d=0){o.userData.tp=p?new T.Vector3(...p):null;o.userData.ts=s?new T.Vector3(...s):null;o.userData.d=d;movers.push(o);}
function tween(ms,f,delay=0){if(RM){f(1);return;}tweens.push({s:performance.now()+delay,ms,f});}
function view(p,t,w=10){
  if(!GL)return;lastView=[p,t,w];
  const P=new T.Vector3(...p),Tg=new T.Vector3(...t),dir=P.clone().sub(Tg);
  const need=(w/2)/Math.tan(T.MathUtils.degToRad(camera.fov/2))/Math.min(camera.aspect,1.5)+1;
  if(dir.length()<need)dir.setLength(need);
  camGoal={p:Tg.clone().add(dir),t:Tg};camT=RM?1:90;
}
function resize(){
  if(!GL)return;const r=$('#stage').getBoundingClientRect();if(!r.width||!r.height)return;
  renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
  if(lastView)view(...lastView);
}
if(GL){
  const stageRO=new ResizeObserver(resize);stageRO.observe($('#stage'));
  const loop=()=>{
    requestAnimationFrame(loop);
    const f=RM?1:.12,now=performance.now();
    for(const o of movers){if(o.userData.d>0){o.userData.d--;continue;}if(o.userData.tp)o.position.lerp(o.userData.tp,f);if(o.userData.ts)o.scale.lerp(o.userData.ts,f);}
    tweens=tweens.filter(tw=>{const k=(now-tw.s)/tw.ms;if(k<0)return true;tw.f(Math.min(1,k));return k<1;});
    if(camT>0&&camGoal){const g=RM?1:.07;camera.position.lerp(camGoal.p,g);controls.target.lerp(camGoal.t,g);camT--;}
    if(!RM)stars.rotation.y+=.0004;
    controls.update();renderer.render(scene,camera);
  };
  loop();
}

/* ---------- scenes ---------- */
function buildTok(tokens){
  if(!GL)return;clear();
  const maxW=9,rows=[[]];let x=0;
  tokens.slice(0,60).forEach((t,k)=>{const w=Math.max(.75,.27*t.length+.4);if(x+w>maxW&&rows.at(-1).length){rows.push([]);x=0;}rows.at(-1).push({t,w,k});x+=w+.15;});
  const rh=1.5,H=rows.length*rh;let k=0;
  rows.forEach((r,ri)=>{
    const rw=r.reduce((s,i)=>s+i.w+.15,-.15);let cx=-rw/2;
    r.forEach(it=>{
      const y=H/2-ri*rh-.3,tx=cx+it.w/2;
      const m=new T.Mesh(new T.BoxGeometry(it.w,.9,.6),mat(k%2?CORAL:MINT,.22));
      m.position.set(tx,y+9,-2);m.rotation.x=1.2;root.add(m);mv(m,[tx,y,0],null,RM?0:k*3);
      tween(600,q=>{m.rotation.x=1.2*(1-q)**3;},k*50);
      const l=label(it.t.replace(/ /g,'·'),{h:.44,color:P.onAccent,weight:700});l.position.set(0,.02,.32);m.add(l);
      const id=label('#'+(ids?ids[it.k]:tid(it.t)),{h:.24,color:P.mute,weight:400,mono:true});id.position.set(0,-.66,.32);m.add(id);
      cx+=it.w+.15;k++;
    });
  });
  view([0,.6,12],[0,.2,0],maxW+1.5);
}

function buildPoints(P,hl=[],arrows=[],res=null){
  if(!GL)return;clear();
  const vs=Object.values(P);const c=new T.Vector3();vs.forEach(v=>c.add(new T.Vector3(...v)));c.divideScalar(vs.length||1);
  let R=1;vs.forEach(v=>{R=Math.max(R,c.distanceTo(new T.Vector3(...v)));});
  const g=new T.Group();g.position.copy(c).negate();root.add(g);
  Object.entries(P).forEach(([w,p],i)=>{
    const on=hl.includes(w),isR=w===res;
    const s=new T.Mesh(new T.SphereGeometry(on?.32:.22,24,16),mat(isR?CORAL:on?MINT:DIM,on?.5:.3));
    s.position.set(...p);s.scale.setScalar(.01);g.add(s);mv(s,null,[1,1,1],RM?0:i*2);
    const l=label(w,{h:on?.55:.4,color:isR?P.hl:on?P.accent:P.ink2,weight:on?700:600});l.position.set(p[0],p[1]+.6,p[2]);g.add(l);
  });
  arrows.forEach(([a,b,col],i)=>{
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length();
    const ar=new T.ArrowHelper(d.normalize(),A,.01,col,.01,.01);g.add(ar);
    tween(900,q=>{const e=1-(1-q)**3,l=Math.max(.01,L*e);ar.setLength(l,Math.min(.45,l*.3),Math.min(.28,l*.2));},300+i*900);
  });
  view([R*.4,R*.5,R*2.4],[0,0,0],R*2.2);
}

function buildAtt(s,rev,pick){
  if(!GL)return;clear();
  const it=s.w.indexOf('it'),n=s.w.length,R=7.5;
  const itPos=new T.Vector3(0,3.4,1.5);
  const core=new T.Mesh(new T.IcosahedronGeometry(.55,1),mat(CORAL,.6));core.position.copy(itPos);root.add(core);
  tween(1e9,q=>{core.rotation.y=q*4e5;});
  const cl=label('it',{h:.6,color:P.onAccent,bg:P.hl,weight:700});cl.position.set(0,4.4,1.5);root.add(cl);
  s.w.forEach((w,i)=>{
    const a=T.MathUtils.degToRad(-72+144*i/(n-1)),p=new T.Vector3(R*Math.sin(a),0,-R*Math.cos(a)+3.5);
    const after=i>it,self=i===it,wt=s.a[i]||0;
    const l=label(w,{h:.66,color:after?P.faint:self?P.onAccent:i===pick?P.onAccent:P.ink,bg:after?null:self?P.hl:i===pick?P.hl:P.chip,weight:700});
    l.position.copy(p);l.lookAt(0,p.y+2,14);root.add(l);
    if(i>=it)return;
    const mid=itPos.clone().add(p).multiplyScalar(.5);mid.y+=1.6;
    const curve=new T.QuadraticBezierCurve3(itPos,mid,p.clone().setY(.3));
    const r=rev?.025+wt*.2:.018,op=rev?Math.min(1,.12+wt*1.6):.18;
    const m=new T.MeshBasicMaterial({color:rev&&wt>.3?CORAL:MINT,transparent:true,opacity:0,depthWrite:false});
    root.add(new T.Mesh(new T.TubeGeometry(curve,40,r,8,false),m));
    tween(700,q=>{m.opacity=op*q;},rev?i*60:0);
    if(rev&&wt>.04){const pl=label(Math.round(wt*100)+'%',{h:.36,color:wt>.3?P.hl:P.accent,weight:700});pl.position.copy(curve.getPoint(.55));pl.position.y+=.35;root.add(pl);}
  });
  view([0,5.5,12.5],[0,1.2,0],15.5);
}

const prevH={};
function buildBars(items,title=''){
  if(!GL)return;clear();
  const n=items.length,gap=Math.min(1.6,15/Math.max(n,1)),bw=gap*.62,x0=-(n-1)*gap/2,max=Math.max(...items.map(i=>i.v),1e-9);
  items.forEach((it,i)=>{
    const h=Math.max(.04,it.v/max*5.2),x=x0+i*gap,key=title+'|'+it.l;
    const g=new T.BoxGeometry(bw,1,bw);g.translate(0,.5,0);
    const m=new T.Mesh(g,mat(it.c??(i===0?CORAL:MINT),.3));m.position.set(x,-2.5,0);m.scale.set(1,prevH[key]||.01,1);root.add(m);
    mv(m,null,[1,h,1],RM?0:i*2);prevH[key]=h;
    const l=label(it.l,{h:Math.min(.42,gap*.3),weight:700});l.position.set(x,-3.05,bw/2+.3);root.add(l);
    const p=label(it.t??(Math.round(it.v*100)+'%'),{h:Math.min(.4,gap*.28),color:P.accent,weight:700,mono:true});p.position.set(x,-2.5+h+.38,0);root.add(p);
  });
  if(title){const tl=label(title,{h:.5,color:P.mute,weight:600});tl.position.set(0,3.8,0);root.add(tl);}
  view([0,1.8,13],[0,.3,0],n*gap+1.5);
}

/* training surface */
const LAM=.15;
function lossAt(z0,z1){const e=[Math.exp(z0),Math.exp(z1),1,1,1],s=e.reduce((a,b)=>a+b);return -Math.log(e[0]/s)+LAM*(z0*z0+z1*z1);}
function gradAt(z0,z1){const e=[Math.exp(z0),Math.exp(z1),1,1,1],s=e.reduce((a,b)=>a+b);return [e[0]/s-1+2*LAM*z0,e[1]/s+2*LAM*z1];}
const toW=(z0,z1)=>{const X=(Math.max(-4,Math.min(6,z0))-1)*.9,Z=-(Math.max(-4,Math.min(6,z1))-1)*.9;return [X,Math.min(lossAt(z0,z1),14)*.42-2.6,Z];};
let ball=null,trail=null;
function buildTrain(){
  if(!GL)return;clear();
  const geo=new T.PlaneGeometry(9,9,72,72);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,col=[],cA=new T.Color(MINT),cB=new T.Color(CORAL),tmp=new T.Color();
  for(let i=0;i<pos.count;i++){const z0=pos.getX(i)/.9+1,z1=-pos.getZ(i)/.9+1,L=lossAt(z0,z1);pos.setY(i,Math.min(L,14)*.42-2.6);tmp.copy(cA).lerp(cB,Math.min(1,(L-1)/7));col.push(tmp.r,tmp.g,tmp.b);}
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05,side:T.DoubleSide,transparent:true,opacity:.92})));
  root.add(new T.Mesh(geo.clone(),new T.MeshBasicMaterial({color:P.n.neutral,wireframe:true,transparent:true,opacity:.14})));
  const fp=toW(tr.min[0],tr.min[1]);
  const flag=new T.Mesh(new T.TorusGeometry(.35,.05,8,32),mat(CORAL,.6));flag.rotation.x=Math.PI/2;flag.position.set(fp[0],fp[1]+.05,fp[2]);root.add(flag);
  const fl=label('valley floor',{h:.36,color:P.ink});fl.position.set(fp[0],fp[1]+.8,fp[2]);root.add(fl);
  [['weight for "mat" →',[3.2,-2.4,4.9]],['weight for "dog" →',[-4.9,-2.4,-3.4]]].forEach(([t,p])=>{const l=label(t,{h:.34,color:P.mute});l.position.set(...p);root.add(l);});
  ball=new T.Mesh(new T.SphereGeometry(.24,24,16),mat(CORAL,.8));root.add(ball);
  trail=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:CORAL}));root.add(trail);
  updTrainScene(true);
  view([9.5,8.5,12.5],[0,-1.4,0],11);
}
function updTrainScene(snap){
  if(!GL||!ball)return;
  const p=toW(tr.z[0],tr.z[1]);p[1]+=.24;
  if(snap)ball.position.set(...p);mv(ball,p,null);movers=[ball];
  trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(tr.path.map(([a,b])=>{const w=toW(a,b);return new T.Vector3(w[0],w[1]+.12,w[2]);}));
}

function buildAgent(k){
  if(!GL)return;clear();
  const C={System:P.n.neutral,User:CORAL,Model:MINT,'Tool (your code)':P.n.tool};
  const tool=new T.Mesh(new T.OctahedronGeometry(.9,0),mat(k>=4?P.n.tool:DIM,k>=4?.8:.2));tool.position.set(5.6,1,0);root.add(tool);
  tween(1e9,q=>{tool.rotation.y=q*3e5;});
  const tl=label('get_weather()',{h:.42,mono:true,color:k>=4?P.tool:P.mute});tl.position.set(5.6,2.3,0);root.add(tl);
  const box=new T.Mesh(new T.BoxGeometry(7.6,6.4,.1),new T.MeshBasicMaterial({color:MINT,transparent:true,opacity:.05}));box.position.set(-1,.9,-.7);root.add(box);
  const bl=label('context window',{h:.38,color:P.accent});bl.position.set(-1,4.5,-.6);root.add(bl);
  AG.slice(0,k).forEach(([who,txt],i)=>{
    const y=-1.6+i*1.2;
    const m=new T.Mesh(new T.BoxGeometry(7,1,.8),mat(C[who],.25));m.position.set(-1,y+6,0);root.add(m);mv(m,[-1,y,0],null,i===k-1?0:0);
    if(i<k-1)m.position.set(-1,y,0);
    const l=label(who+':  '+(txt.length>34?txt.slice(0,33)+'…':txt),{h:.34,color:P.onAccent,weight:600,mono:who!=='User'&&who!=='System'});
    l.position.set(0,0,.42);m.add(l);
  });
  if(k===3||k===4){
    const pk=new T.Mesh(new T.SphereGeometry(.2,16,12),mat(CORAL,1));root.add(pk);
    const a=k===3?new T.Vector3(2.5,0.8,0):new T.Vector3(5.6,1,0),b=k===3?new T.Vector3(5.6,1,0):new T.Vector3(2.5,2,0);
    tween(1100,q=>{pk.position.lerpVectors(a,b,q);pk.position.y+=Math.sin(q*Math.PI)*1.5;},350);
  }
  view([1.5,1.5,13],[1.2,1,0],14);
}
