/* Level: Inside a block (residual stream, LayerNorm, MLP) */
addLevel({id:'block',name:'Inside a block',after:'att',html:`
<section class="lv" id="block" hidden>
  <div class="card">
    <h2>Inside a Transformer block</h2>
    <p>A model is a stack of identical <b>blocks</b>. Each token carries one vector, the <b>residual stream</b>, up through the stack. Every block reads the stream, computes something, and <b>adds</b> its result back: first attention (mixing information between tokens), then an <b>MLP</b> (processing each token on its own).</p>
    <p>Before each step, <b>LayerNorm</b> rescales the vector to a standard size, so the numbers stay well-behaved no matter how deep the stack gets. The MLP holds about two thirds of the weights and is where much of the model's knowledge is stored.</p>
    <p class="real">Real models stack 30 to 120 of these blocks, with vectors of 4,000+ numbers. This one has 3 blocks and 8 numbers.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <div class="seg" id="blkLN" role="group" aria-label="LayerNorm"><button data-v="1" class="on">LayerNorm on</button><button data-v="0">LayerNorm off</button></div>
    <div class="row"><button class="pri" id="blkStep">Next step</button><button id="blkReset">Restart</button></div>
    <div id="blkStat" class="note"></div>
    <div class="goal" id="blockGoal">Challenge: send the vector through all 3 blocks with LayerNorm on, then again with it off. Compare the size.</div>
    <div class="foot"><button class="pyjump" data-s="10">Try it in Python</button><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

const BLK=(()=>{
  let seed=7;const r=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const g=()=>Math.sqrt(-2*Math.log(r()+1e-12))*Math.cos(2*Math.PI*r());
  const M=(a,b)=>Array.from({length:a},()=>Array.from({length:b},()=>g()*.5));
  const Wa=[0,1,2].map(()=>M(8,8)),W1=[0,1,2].map(()=>M(8,32)),W2=[0,1,2].map(()=>M(32,8));
  const x0=Array.from({length:8},g);
  return {Wa,W1,W2,x0};
})();
const bmv=(x,W)=>W[0].map((_,j)=>x.reduce((s,xi,i)=>s+xi*W[i][j],0));
const bln=x=>{const m=x.reduce((a,b)=>a+b)/x.length,v=x.reduce((a,b)=>a+(b-m)**2,0)/x.length;return x.map(t=>(t-m)/Math.sqrt(v+1e-5));};
const bgelu=x=>.5*x*(1+Math.tanh(Math.sqrt(2/Math.PI)*(x+.044715*x**3)));
const bnorm=x=>Math.hypot(...x);
const BLK_STAGES=['Input embedding','Block 1 · + attention','Block 1 · + MLP','Block 2 · + attention','Block 2 · + MLP','Block 3 · + attention','Block 3 · + MLP'];
let blkLN=true,blkHist=[BLK.x0.slice()];const blkDone={};
function blkNext(){
  const k=blkHist.length;if(k>=7)return;
  const x=blkHist[k-1],b=(k-1)>>1,f=blkLN?bln:(v=>v);let y;
  if(k%2===1){const u=bmv(f(x),BLK.Wa[b]);y=x.map((v,i)=>v+u[i]);}
  else{const h=bmv(f(x),BLK.W1[b]).map(bgelu),u=bmv(h,BLK.W2[b]);y=x.map((v,i)=>v+u[i]);}
  blkHist.push(y);
}
function buildBlock(){
  if(!GL)return;clear();
  const k=blkHist.length-1,x=blkHist[k],prev=blkHist[Math.max(0,k-1)];
  // pipeline diagram
  const names=['Embed','Attn','MLP','Attn','MLP','Attn','MLP'];
  names.forEach((n,i)=>{
    const X=(i-3)*1.9,on=i===k,past=i<k;
    const box=new T.Mesh(new T.BoxGeometry(1.55,.7,.4),mat(on?CORAL:past?MINT:DIM,on?.5:.2));box.position.set(X,3.4,0);root.add(box);
    const l=label(n,{h:.3,color:on||past?P.onAccent:P.mute,weight:600});l.position.set(0,0,.22);box.add(l);
    if(i>0&&i%2===1){const bl=label('Block '+((i+1)>>1),{h:.26,color:P.mute});bl.position.set(X+.95,4.05,0);root.add(bl);}
  });
  // vector bars (current) with ghost of previous
  const mx=Math.max(...x.map(Math.abs),...prev.map(Math.abs),1e-6),sc=2.6/mx;
  x.forEach((v,i)=>{
    const X=(i-3.5)*1.15;
    const gp=new T.BoxGeometry(.8,1,.8);gp.translate(0,.5,0);
    const ghost=new T.Mesh(gp,new T.MeshBasicMaterial({color:P.n.dim,transparent:true,opacity:.35}));
    ghost.position.set(X,-.6,-.9);ghost.scale.set(1,Math.max(.02,Math.abs(prev[i])*sc),1);if(prev[i]<0)ghost.scale.y*=-1;root.add(ghost);
    const g2=new T.BoxGeometry(.8,1,.8);g2.translate(0,.5,0);
    const m=new T.Mesh(g2,mat(v>=0?MINT:CORAL,.3));m.position.set(X,-.6,0);m.scale.set(1,.02,1);root.add(m);
    mv(m,null,[1,Math.max(.02,Math.abs(v)*sc)*(v<0?-1:1),1],RM?0:i*2);
    const vl=label(v.toFixed(1),{h:.28,color:P.ink2,mono:true});vl.position.set(X,v>=0?-.6+Math.abs(v)*sc+.3:-.6-Math.abs(v)*sc-.3,.5);root.add(vl);
  });
  const base=new T.Mesh(new T.BoxGeometry(9.6,.02,.02),new T.MeshBasicMaterial({color:P.n.neutral}));base.position.set(0,-.6,0);root.add(base);
  const nl=label(`‖x‖ = ${bnorm(x).toFixed(1)}   (scale: tallest bar = ${mx.toFixed(1)})`,{h:.36,color:P.ink,weight:600});nl.position.set(0,-3.4,0);root.add(nl);
  view([0,.6,13],[0,.4,0],14);
}
function blkScene(){
  const k=blkHist.length-1;
  $('#blkStat').innerHTML=`Step ${k} of 6 · <b>${BLK_STAGES[k]}</b> · vector size ‖x‖ = <b>${bnorm(blkHist[k]).toFixed(1)}</b><br>History: ${blkHist.map(v=>bnorm(v).toFixed(1)).join(' → ')}`;
  $('#blkStep').disabled=k>=6;buildBlock();
}
function blkCheck(){
  if(blkHist.length===7){blkDone[blkLN?'on':'off']=1;
    if(blkDone.on&&blkDone.off)win('block','Cleared! Without LayerNorm the numbers explode as they go deeper.');
    else goal('block',`Challenge: now run all 3 blocks with LayerNorm ${blkLN?'off':'on'} and compare (1/2).`);}
}
$('#blkStep').onclick=()=>{blkNext();blkScene();blkCheck();};
$('#blkReset').onclick=()=>{blkHist=[BLK.x0.slice()];blkScene();};
$('#blkLN').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;blkLN=b.dataset.v==='1';$$('#blkLN button').forEach(x=>x.classList.toggle('on',x===b));blkHist=[BLK.x0.slice()];blkScene();});
scenes.block=blkScene;

HINTS.block=['Press Next step 6 times to send the vector through all 3 blocks.','Watch the vector size ‖x‖ in the history line, then switch LayerNorm off at the top.','With LayerNorm off, press Next step 6 more times. The size ends about 10 times bigger.'];
SOLVE.block=()=>{const run=(ln,done)=>{$(`#blkLN button[data-v="${ln?1:0}"]`).click();let k=0;const t=setInterval(()=>{$('#blkStep').click();if(++k>=6){clearInterval(t);done&&done();}},350);};run(!blkDone.on,()=>{if(!(blkDone.on&&blkDone.off))run(!blkDone.on);});};

TIER.block={
 2:{text:'One pre-norm Transformer block. The two lines with x = x + … are the residual connections: each sub-layer adds a correction to the stream instead of replacing it.',
   code:`def layer_norm(x, g, b, eps=1e-5):
    mu, var = x.mean(-1, keepdims=True), x.var(-1, keepdims=True)
    return (x - mu) / np.sqrt(var + eps) * g + b

def mlp(x, p):
    h = gelu(x @ p["fc_w"] + p["fc_b"])      # expand 4x, non-linearity
    return h @ p["out_w"] + p["out_b"]       # project back down

def block(x, p):
    x = x + attention(layer_norm(x, p["ln1_g"], p["ln1_b"]), p)
    x = x + mlp(layer_norm(x, p["ln2_g"], p["ln2_b"]), p)
    return x`,
   tasks:[Q('What is the x = x + sublayer(x) pattern called?',['A residual (skip) connection','Weight decay','Dropout'],'The input skips around the sub-layer and is added back to its output.','The original x takes a shortcut around the sub-layer.'),
          Q('Why do residual connections make deep models trainable?',['Gradients can flow straight down the stream without passing through every layer','They remove the need for an optimizer','They make each layer smaller'],'Adding means the derivative of x + f(x) is 1 + f′(x), so a signal always gets through, even 100 layers down.','What is the derivative of x + f(x) with respect to x?'),
          A('Open the Transformer block script, change the number of layers, and run it.','edit10',['Press "Try it in Python" below to open the Transformer block script.','Change range(12) to range(24) and press Run. Compare the two size lists.'])]},
 3:{text:String.raw`LayerNorm: $\mathrm{LN}(x)=\gamma\odot\dfrac{x-\mu}{\sqrt{\sigma^2+\epsilon}}+\beta$ with $\mu$ and $\sigma^2$ the mean and variance over the vector. GELU: $\mathrm{GELU}(x)=x\,\Phi(x)$, a smooth ReLU. With width $d$, attention has about $4d^2$ weights ($Q,K,V,O$) and the MLP $2\cdot d\cdot 4d = 8d^2$, so a block has about $12d^2$.`,
   tasks:[C('LayerNorm of x = [1, 2, 3] with γ = 1, β = 0 (ignore ε). What is the first output value? (3 decimals)',-1.225,.003,String.raw`$\mu = 2$, $\sigma^2 = (1+0+1)/3 = 0.667$, so $(1-2)/\sqrt{0.667} = -1/0.8165 \approx -1.225$.`,[String.raw`First find $\mu$ and $\sigma^2 = \frac{1}{3}\sum (x_i-\mu)^2$.`,String.raw`$\sigma = \sqrt{2/3} \approx 0.8165$.`]),
          C(String.raw`Width $d = 4096$, MLP hidden size $4d$, ignoring biases. How many million weights in one block's MLP? (1 decimal)`,134.2,.1,String.raw`$2 \cdot d \cdot 4d = 8 \cdot 4096^2 = 134{,}217{,}728 \approx 134.2$ million.`,[String.raw`Two matrices: $d \times 4d$ and $4d \times d$.`,String.raw`$8d^2$ with $d = 4096$, then divide by $10^6$.`]),
          C(String.raw`Using $12d^2$ per block, how many billion weights do 32 blocks with $d = 4096$ have? (2 decimals)`,6.44,.02,String.raw`$12 \cdot 4096^2 \cdot 32 = 6{,}442{,}450{,}944 \approx 6.44$ billion: most of a "7B" model.`,[String.raw`Per block: $12 \cdot 4096^2 \approx 201.3$M.`,'Multiply by 32 blocks.'])]}
};
