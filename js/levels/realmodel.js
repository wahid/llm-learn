/* Level: a real language model (DistilGPT-2) running in the browser with Transformers.js */
addLevel({id:'real',name:'Real model',after:'eff',html:`
<section class="lv" id="real" hidden>
  <div class="card">
    <h2>A real model, in your browser</h2>
    <p>Everything so far was a toy. Here is the real thing: <b>DistilGPT-2</b>, an 82-million-parameter Transformer from Hugging Face, running locally through ONNX Runtime with WebAssembly. It uses a real tokenizer, real attention and real weights, and it does exactly what you learned: tokens in, one probability per vocabulary token out.</p>
    <p>It's small and from 2019, so it rambles. Today's frontier models run the same loop with up to thousands of times more parameters.</p>
    <p class="real">The model downloads once (about 85 MB) and is cached by your browser after that.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <div class="row"><button class="pri" id="rmLoad">Load DistilGPT-2 (85 MB)</button></div>
    <div><div class="note" id="rmStat">Not loaded yet.</div><div class="prog2" style="margin-top:6px"><i></i></div></div>
    <input type="text" id="rmIn" value="The robot picked up the" aria-label="Prompt">
    <div class="big" id="rmOut"></div>
    <div class="chips" id="rmToks"></div>
    <label for="rmTemp">Temperature <b id="rmTempV" style="color:var(--accent)">0.8</b></label>
    <input type="range" id="rmTemp" min="0.1" max="2" step="0.1" value="0.8">
    <div class="row"><button id="rmPred" disabled>Predict next token</button><button id="rmTop" disabled>Add top token</button><button id="rmSample" disabled>Sample</button><button id="rmGen" disabled>Generate 10</button><button class="quiet" id="rmReset">Reset</button></div>
    <div id="rmList" class="note"></div>
    <div class="goal" id="realGoal">Challenge: load the model, look at its predictions, and add at least 10 tokens.</div>
    <div class="foot"><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

let rmM=null,rmTok=null,rmModel=null,rmIds=null,rmAdded=0,rmCold=0,rmHot=0,rmTopList=null,rmBusy=false;
const rmShow=t=>t.replace(/ /g,'·').replace(/\n/g,'⏎');
async function rmLogits(ids){
  const n=ids.length,T_=rmM.Tensor;
  const input_ids=new T_('int64',BigInt64Array.from(ids.map(BigInt)),[1,n]);
  const attention_mask=new T_('int64',new BigInt64Array(n).fill(1n),[1,n]);
  const out=await rmModel({input_ids,attention_mask});
  const [,L,V]=out.logits.dims;return out.logits.data.slice((L-1)*V,L*V);
}
function rmProbs(logits,temp=1){let mx=-1e9;for(const v of logits)if(v>mx)mx=v;const e=new Float64Array(logits.length);let s=0;for(let i=0;i<logits.length;i++){e[i]=Math.exp((logits[i]-mx)/temp);s+=e[i];}for(let i=0;i<e.length;i++)e[i]/=s;return e;}
function rmTopK(p,k=10){const idx=[];for(let i=0;i<p.length;i++){if(idx.length<k||p[i]>p[idx[idx.length-1]]){idx.push(i);idx.sort((a,b)=>p[b]-p[a]);if(idx.length>k)idx.pop();}}return idx;}
function rmRender(){
  const has=!!rmModel;['#rmPred','#rmTop','#rmSample','#rmGen'].forEach(s=>$(s).disabled=!has||rmBusy);
  if(!rmIds&&rmTok)rmIds=rmTok.encode($('#rmIn').value);
  $('#rmOut').textContent=rmIds&&rmTok?rmTok.decode(rmIds):$('#rmIn').value;
  $('#rmToks').innerHTML=rmIds&&rmTok?rmIds.slice(-24).map(i=>`<span title="token ${i}">${esc(rmShow(rmTok.decode([i])))}<small style="margin-left:6px;opacity:.6">${i}</small></span>`).join(''):'';
  $('#rmList').innerHTML=rmTopList?'Top predictions: '+rmTopList.map(([t,p])=>`<b>${esc(rmShow(t))}</b> ${(p*100).toFixed(1)}%`).join(' · '):'';
}
function buildReal(){
  if(!GL)return;
  if(rmTopList){buildBars(rmTopList.map(([t,p],i)=>({l:rmShow(t).slice(0,10)||'?',v:p,t:(p*100).toFixed(1)+'%',c:i===0?CORAL:MINT})),'DistilGPT-2 · next token');return;}
  clear();
  const l=label(rmModel?'Press "Predict next token"':'Load the model to see real predictions',{h:.5,color:P.mute});l.position.y=1.6;root.add(l);
  const k=new T.Mesh(new T.IcosahedronGeometry(1.3,1),new T.MeshStandardMaterial({color:MINT,wireframe:true}));k.position.y=-1;root.add(k);
  tween(1e9,q=>{k.rotation.y=q*2e5;k.rotation.x=q*1e5;});
  view([0,0,10],[0,0,0],8);
}
function realScene(){rmRender();buildReal();}
async function rmPredict(){
  rmBusy=true;rmRender();
  try{const p=rmProbs(await rmLogits(rmIds),1);rmTopList=rmTopK(p,10).map(i=>[rmTok.decode([i]),p[i],i]);}
  finally{rmBusy=false;}
  rmRender();if(S.tab==='real')buildReal();
}
async function rmAdd(mode){
  rmBusy=true;rmRender();
  try{
    const temp=+$('#rmTemp').value,logits=await rmLogits(rmIds);let id;
    if(mode==='top'){let b=0;for(let i=1;i<logits.length;i++)if(logits[i]>logits[b])b=i;id=b;}
    else{const p=rmProbs(logits,temp);let r=Math.random();id=p.length-1;for(let i=0;i<p.length;i++){r-=p[i];if(r<=0){id=i;break;}}
      if(temp<=.3)rmCold++;if(temp>=1.5)rmHot++;}
    rmIds=[...rmIds,id];rmAdded++;
    const p=rmProbs(await rmLogits(rmIds),1);rmTopList=rmTopK(p,10).map(i=>[rmTok.decode([i]),p[i],i]);
  }finally{rmBusy=false;}
  rmRender();if(S.tab==='real')buildReal();rmCheck();
}
function rmCheck(){
  if(rmCold>=5&&rmHot>=5)act('realBoth');
  if(rmAdded>=10)win('real','Cleared! You just ran a real language model, token by token.');
  else if(rmModel)goal('real',`Challenge: add at least 10 tokens (${rmAdded}/10).`);
}
$('#rmLoad').onclick=async()=>{
  const b=$('#rmLoad'),st=$('#rmStat');b.disabled=true;st.textContent='Loading Transformers.js…';
  try{
    rmM=await hf();
    rmTok=await rmM.AutoTokenizer.from_pretrained('Xenova/distilgpt2');
    rmModel=await rmM.AutoModelForCausalLM.from_pretrained('Xenova/distilgpt2',{dtype:'q8',progress_callback:hfProgress(st,'Downloading DistilGPT-2')});
    st.textContent='DistilGPT-2 loaded: 6 layers, 768 dimensions, 50,257-token vocabulary.';b.textContent='Model loaded';
    rmIds=rmTok.encode($('#rmIn').value);await rmPredict();
  }catch(e){b.disabled=false;st.textContent=hfBlocked(e)?'This page can\'t download models here. Open the game from GitHub Pages or a local server to run the real model.':'Could not load the model: '+e.message;}
};
$('#rmPred').onclick=rmPredict;
$('#rmTop').onclick=()=>rmAdd('top');
$('#rmSample').onclick=()=>rmAdd('sample');
$('#rmGen').onclick=async()=>{for(let k=0;k<10;k++)await rmAdd('sample');};
$('#rmReset').onclick=()=>{rmIds=rmTok?rmTok.encode($('#rmIn').value):null;rmTopList=null;rmRender();if(rmModel)rmPredict();else buildReal();};
$('#rmIn').addEventListener('change',()=>$('#rmReset').click());
$('#rmTemp').addEventListener('input',()=>{$('#rmTempV').textContent=(+$('#rmTemp').value).toFixed(1);});
scenes.real=realScene;

HINTS.real=['Press "Load DistilGPT-2". It downloads about 85 MB once, then the buttons unlock.','"Add top token" always picks the most likely token. "Sample" draws one using the temperature.','Press "Generate 10" once: that adds 10 tokens and clears the challenge.'];
SOLVE.real=async()=>{if(!rmModel){await $('#rmLoad').onclick();}if(rmModel)$('#rmGen').click();};

TIER.real={
 2:{text:'The same thing in Python with Hugging Face Transformers, which is what you would use on a server. The browser version uses the matching JavaScript library, Transformers.js, with the model converted to ONNX.',
   code:`from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

tok = AutoTokenizer.from_pretrained("distilgpt2")
model = AutoModelForCausalLM.from_pretrained("distilgpt2")

ids = tok("The robot picked up the", return_tensors="pt").input_ids
with torch.no_grad():
    logits = model(ids).logits[0, -1]        # scores for the next token
probs = torch.softmax(logits / 0.8, dim=-1)  # temperature 0.8
next_id = torch.multinomial(probs, 1)
print(tok.decode(next_id))`,
   tasks:[Q('What does logits[0, -1] select?',['The scores at the last position: the next-token prediction','The score of the first token','The model\'s loss'],'The model outputs a score vector at every position. Only the last one predicts what comes next.','Shape is (batch, positions, vocab).'),
          Q('Why is the model fast to load the second time?',['The browser caches the downloaded files','The model gets smaller after the first run','It switches to a toy model'],'Transformers.js stores the files in the browser\'s Cache Storage, so only the first visit downloads them.','Think about where the 85 MB went.'),
          A('Sample at least 5 tokens at temperature 0.3 or lower, and 5 at 1.5 or higher. Compare the text.','realBoth',['Set the temperature slider to 0.3 or lower and press Sample 5 times (or Generate 10).','Then set it to 1.5 or higher and do the same. The hot text gets much stranger.'])]},
 3:{text:String.raw`DistilGPT-2 has $V = 50{,}257$ tokens, $d = 768$ and 6 blocks. Its token-embedding matrix alone is $V\times d$. A model that guesses uniformly at random has perplexity $V$. Between two tokens, a logit gap $\Delta$ means a probability ratio of $e^{\Delta}$.`,
   tasks:[C(String.raw`How many million parameters is DistilGPT-2's token-embedding matrix ($50{,}257 \times 768$)? (1 decimal)`,38.6,.1,String.raw`$50257 \times 768 = 38{,}597{,}376 \approx 38.6$M, almost half of its 82M parameters.`,[String.raw`Multiply $V \times d$.`,'Then divide by 1,000,000.']),
          C('A model that gives every one of the 50,257 tokens equal probability has what perplexity?',50257,.5,String.raw`$p = 1/V$, so $H = \ln V$ and perplexity $= e^{\ln V} = V = 50{,}257$.`,[String.raw`Perplexity $= e^{H}$ with $H = -\ln p$.`,String.raw`$p = 1/50257$.`]),
          C('The top token\'s logit is 2 higher than the second token\'s. How many times more likely is it? (2 decimals)',7.39,.01,String.raw`$p_1/p_2 = e^{z_1}/e^{z_2} = e^{2} \approx 7.39$.`,[String.raw`Softmax ratios only depend on logit differences.`,String.raw`$e^2$.`])]}
};
