/* Level: Efficiency (quantization, LoRA, mixture of experts) */
addLevel({id:'eff',name:'Efficiency',after:'rag',html:`
<section class="lv" id="eff" hidden>
  <div class="card">
    <h2>Efficiency: smaller, cheaper, faster</h2>
    <p>Big models are expensive to store, fine-tune and run. Three tricks do most of the work. <b>Quantization</b> stores each weight in fewer bits. <b>LoRA</b> fine-tunes a model by training two thin matrices instead of the huge original. <b>Mixture of experts</b> (MoE) splits the MLP into many experts and runs only a few of them for each token.</p>
    <p class="real">A 7-billion-parameter model needs 28 GB in 32-bit floats, but only 3.5 GB at 4 bits, small enough for a laptop.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <div class="seg" id="effMode" role="group" aria-label="Technique"><button data-m="q" class="on">Quantization</button><button data-m="l">LoRA</button><button data-m="m">Mixture of experts</button></div>
    <div id="effQ" style="display:grid;gap:10px">
      <label>Bits per weight</label>
      <div class="seg" id="effBits" role="group" aria-label="Bits per weight">${[32,16,8,6,4,3,2].map(b=>`<button data-b="${b}" class="${b===32?'on':''}">${b}</button>`).join('')}</div>
      <div id="effQStat" class="note"></div>
    </div>
    <div id="effL" hidden style="display:grid;gap:10px">
      <label>LoRA rank r</label>
      <div class="seg" id="effRank" role="group" aria-label="LoRA rank">${[1,2,4,8,16,32,64,128].map(r=>`<button data-r="${r}" class="${r===64?'on':''}">${r}</button>`).join('')}</div>
      <div id="effLStat" class="note"></div>
    </div>
    <div id="effM" hidden style="display:grid;gap:10px">
      <div class="row"><button class="pri" id="effRoute">Route the next token</button></div>
      <div id="effMStat" class="note"></div>
    </div>
    <div class="goal" id="effGoal">Challenge: fit a 7B model in 4 GB, pick a LoRA rank that trains under 1% of a layer's weights, and route 3 tokens through the experts.</div>
    <div class="foot"><button class="pyjump" data-s="12">Try it in Python</button><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

let effMode='q',effBits=32,effRank=64,effTok=-1;const effDone={};
const EFF_W=(()=>{let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;return Array.from({length:64},()=>{const u=r(),v=r();return Math.sqrt(-2*Math.log(u+1e-9))*Math.cos(2*Math.PI*v)*.5;});})();
const EFF_TOKS=['The','cat','sat','on','the','warm','mat','.'];
const effExperts=i=>{let s=(i+1)*7919;const r=()=>(s=(s*16807)%2147483647)/2147483647;const z=Array.from({length:8},()=>r()*4-2),m=Math.max(...z),e=z.map(x=>Math.exp(x-m)),t=e.reduce((a,b)=>a+b);return e.map(x=>x/t);};
function effQuant(w,bits){if(bits>=16)return w.slice();const qmax=2**(bits-1)-1,sc=Math.max(...w.map(Math.abs))/qmax;return w.map(x=>Math.max(-qmax,Math.min(qmax,Math.round(x/sc)))*sc);}
function buildEff(){
  if(!GL)return;clear();
  if(effMode==='q'){
    const q=effQuant(EFF_W,effBits);
    q.forEach((v,i)=>{const x=(i%8-3.5)*.9,z=(Math.floor(i/8)-3.5)*.9;
      const g=new T.BoxGeometry(.7,1,.7);g.translate(0,.5,0);const m=new T.Mesh(g,mat(v>=0?MINT:CORAL,.25));
      m.position.set(x,-1.5,z);m.scale.set(1,.02,1);root.add(m);mv(m,null,[1,Math.max(.02,Math.abs(v)*2.2),1],RM?0:i%8);});
    const levels=effBits>=16?'continuous':`${2**(effBits-1)*2-1} levels`;
    const l=label(`${effBits}-bit weights · ${levels}`,{h:.5,weight:700});l.position.set(0,2.4,0);root.add(l);
    view([6,5,9],[0,-.5,0],12);
  }else if(effMode==='l'){
    const d=6,th=r=>Math.max(.04,Math.log2(r+1)*.12);
    const W=new T.Mesh(new T.BoxGeometry(d,d,.06),mat(DIM,.15));W.position.set(-2.4,0,0);root.add(W);
    const wl=label('W (frozen) · 4096 × 4096',{h:.36,color:P.mute});wl.position.set(-2.4,-3.5,0);root.add(wl);
    const B=new T.Mesh(new T.BoxGeometry(th(effRank),d,.06),mat(MINT,.35));B.position.set(2.2,0,0);root.add(B);
    const A=new T.Mesh(new T.BoxGeometry(d*.6,th(effRank),.06),mat(CORAL,.35));A.position.set(4.6,2.2,0);root.add(A);
    const bl=label('B · 4096 × r',{h:.34,color:P.accent});bl.position.set(2.2,-3.5,0);root.add(bl);
    const al=label('A · r × 4096',{h:.34,color:P.hl});al.position.set(4.6,3.2,0);root.add(al);
    const plus=label('+',{h:1,weight:700});plus.position.set(.9,0,0);root.add(plus);
    view([1,0,13],[1,0,0],13);
  }else{
    const ex=[];for(let i=0;i<8;i++){const a=-Math.PI/2.4+i*(Math.PI/1.2)/7,p=new T.Vector3(Math.sin(a)*5,0,-Math.cos(a)*5+3);ex.push(p);}
    const pr=effTok>=0?effExperts(effTok):null,top=pr?pr.map((p,i)=>i).sort((a,b)=>pr[b]-pr[a]).slice(0,2):[];
    ex.forEach((p,i)=>{const on=top.includes(i);const c=new T.Mesh(new T.BoxGeometry(.9,.9,.9),mat(on?MINT:DIM,on?.5:.15));c.position.copy(p);root.add(c);
      const l=label('Expert '+(i+1),{h:.3,color:on?P.ink:P.mute,weight:on?700:500});l.position.set(p.x,p.y-.85,p.z);root.add(l);
      if(pr){const pl=label(Math.round(pr[i]*100)+'%',{h:.28,color:on?P.accent:P.mute,mono:true});pl.position.set(p.x,p.y+.8,p.z);root.add(pl);}});
    const tp=new T.Vector3(0,2.6,3);
    const tk=label(effTok>=0?`"${EFF_TOKS[effTok%EFF_TOKS.length]}"`:'next token',{h:.5,color:P.onAccent,bg:P.hl,weight:700});tk.position.copy(tp);root.add(tk);
    top.forEach((i,r)=>{const mid=tp.clone().add(ex[i]).multiplyScalar(.5);mid.y+=1;const m=new T.MeshBasicMaterial({color:MINT,transparent:true,opacity:0});
      root.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(tp.clone().setY(2.3),mid,ex[i]),30,.05,8,false),m));tween(500,t=>{m.opacity=.85*t;},r*150);});
    view([0,3,11],[0,.6,0],11);
  }
}
function effScene(){
  $$('#effMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===effMode));
  $('#effQ').hidden=effMode!=='q';$('#effL').hidden=effMode!=='l';$('#effM').hidden=effMode!=='m';
  const gb=7e9*effBits/8/1e9,q=effQuant(EFF_W,effBits),err=Math.sqrt(q.reduce((s,v,i)=>s+(v-EFF_W[i])**2,0)/Math.max(1e-9,EFF_W.reduce((s,v)=>s+v*v,0)));
  $('#effQStat').innerHTML=`A 7B model at ${effBits} bits needs <b>${gb.toFixed(1)} GB</b>. Weight error vs. 32-bit: <b>${(err*100).toFixed(1)}%</b>.`;
  const lp=2*4096*effRank,full=4096*4096;
  $('#effLStat').innerHTML=`Trainable: 2 × 4096 × ${effRank} = <b>${lp.toLocaleString('en')}</b> weights, ${(lp/full*100).toFixed(2)}% of the frozen layer (${full.toLocaleString('en')}).`;
  $('#effMStat').innerHTML=effTok<0?'Each token gets a router score per expert. Only the top 2 experts run, so 6 of 8 expert MLPs stay idle.':`Token "${EFF_TOKS[effTok%EFF_TOKS.length]}" ran on 2 of 8 experts: <b>25%</b> of the expert weights. Tokens routed: ${effTok+1}.`;
  buildEff();
}
function effCheck(){
  const n=['quant','lora','moe'].filter(k=>effDone[k]).length;
  if(n===3)win('eff','Cleared! Fewer bits, fewer trained weights, fewer active experts.');
  else goal('eff',`Challenge: fit a 7B model in 4 GB, train under 1% with LoRA, and route 3 tokens (${n}/3 done).`);
}
$('#effMode').addEventListener('click',e=>{const b=e.target.closest('button');if(b){effMode=b.dataset.m;effScene();}});
$('#effBits').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;effBits=+b.dataset.b;$$('#effBits button').forEach(x=>x.classList.toggle('on',x===b));effScene();if(7e9*effBits/8/1e9<=4&&!effDone.quant){effDone.quant=1;toast('3.5 GB or less: it fits!');effCheck();}});
$('#effRank').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;effRank=+b.dataset.r;$$('#effRank button').forEach(x=>x.classList.toggle('on',x===b));effScene();if(2*4096*effRank/(4096*4096)<.01&&!effDone.lora){effDone.lora=1;toast('Under 1% of the weights are trained.');effCheck();}});
$('#effRoute').onclick=()=>{effTok++;effScene();if(effTok>=2&&!effDone.moe){effDone.moe=1;effCheck();}};
scenes.eff=effScene;

HINTS.eff=['Use the three tabs at the top. Each tab has one part of the challenge.','Quantization: 7 billion × bits ÷ 8 bytes must be 4 GB or less. LoRA: 2 × 4096 × r must be under 1% of 4096².','Pick 4 bits, then rank 16 or lower, then press "Route the next token" 3 times.'];
SOLVE.eff=()=>{const steps=[()=>{effMode='q';effScene();},()=>$('#effBits button[data-b="4"]').click(),()=>{effMode='l';effScene();},()=>$('#effRank button[data-r="8"]').click(),()=>{effMode='m';effScene();},()=>$('#effRoute').click(),()=>$('#effRoute').click(),()=>$('#effRoute').click()];let k=0;const t=setInterval(()=>{steps[k]();if(++k>=steps.length)clearInterval(t);},600);};

TIER.eff={
 2:{text:'The three tricks in code. Quantization maps floats to small integers plus one scale. LoRA adds a low-rank update next to a frozen weight. MoE uses a router to pick the top-k experts for each token.',
   code:`def quantize(w, bits=8):                   # symmetric absmax
    qmax = 2 ** (bits - 1) - 1
    scale = np.abs(w).max() / qmax
    return np.round(w / scale).astype(np.int8), scale

def lora_forward(x, W, A, B, alpha=16, r=8):  # W frozen, A and B trained
    return x @ W + (x @ A @ B) * (alpha / r)

def moe_forward(x, router_w, experts, k=2):
    p = softmax(x @ router_w)                  # one score per expert
    top = np.argsort(p)[-k:]
    return sum(p[i] * experts[i](x) for i in top) / p[top].sum()`,
   tasks:[Q('In LoRA, which weights get updated during fine-tuning?',['Only the small matrices A and B','All of W, plus A and B','Only the biases'],'W stays frozen. A (d × r) and B (r × d) are tiny, so training needs far less memory, and you can swap adapters per task.','Look at the comment in lora_forward.'),
          Q('With 8 experts and k = 2, what runs for each token?',['The router, plus 2 of the 8 expert MLPs','All 8 experts, averaged','One expert chosen at random'],'The model has 8 experts\' worth of knowledge but only pays the compute for 2 per token.','top = the k highest router scores.'),
          A('Open the Quantization script, add 16-bit to the list, and run it.','edit12',['Press "Try it in Python" below to open the Quantization script.','Change [8, 6, 4, 3, 2] to [16, 8, 6, 4, 3, 2] and press Run.'])]},
 3:{text:String.raw`Memory $=\text{params}\times\frac{\text{bits}}{8}$ bytes. Absmax quantization: $s=\frac{\max|w|}{2^{b-1}-1}$, $q=\operatorname{round}(w/s)$, $\hat w = q\cdot s$. LoRA replaces $\Delta W$ ($d\times d$) with $BA$, which has $2dr$ parameters. An MoE layer with $E$ experts and top-$k$ routing runs a fraction $k/E$ of its expert weights per token.`,
   tasks:[C('How many GB does a 70-billion-parameter model need at 4 bits per weight?',35,.05,String.raw`$70\times10^9 \times 4/8 = 35\times10^9$ bytes $= 35$ GB.`,[String.raw`Bytes $=$ params $\times$ bits $/ 8$.`,String.raw`$70 \times 0.5$.`]),
          C(String.raw`LoRA with $d = 4096$ and $r = 8$: how many trainable parameters does one adapted matrix have?`,65536,.5,String.raw`$2 \cdot 4096 \cdot 8 = 65{,}536$, versus $4096^2 \approx 16.8$M for the full matrix (0.39%).`,[String.raw`Two matrices: $d\times r$ and $r\times d$.`,String.raw`$2dr$.`]),
          C(String.raw`8-bit absmax quantization, $\max|w| = 2.0$. What integer does $w = 0.5$ become?`,32,.5,String.raw`$s = 2.0/127 \approx 0.01575$; $q = \operatorname{round}(0.5/0.01575) = \operatorname{round}(31.75) = 32$.`,[String.raw`$q_{max} = 2^7-1 = 127$, so $s = 2/127$.`,String.raw`$q = \operatorname{round}(w/s) = \operatorname{round}(0.5\cdot127/2)$.`])]}
};
