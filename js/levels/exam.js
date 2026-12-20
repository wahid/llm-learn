/* Final exam: 8 questions for the current tier. Basics uses its own bank,
   Code draws from every Code-tier quiz, Math from every Math-tier calculation. Pass = 6/8. */
addLevel({id:'exam',name:'Final exam',after:'gpt',html:`
<section class="lv" id="exam" hidden>
  <div class="card">
    <h2>Final exam</h2>
    <p>Eight questions from across the whole course, at the tier you've selected at the top. <b>Basics</b> checks the concepts, <b>Code</b> picks questions about the implementations, and <b>Math</b> gives you calculations. Get 6 or more right to pass and earn your completion card.</p>
    <p class="real">After every answer you'll see the correct answer and why, whether you got it right or not.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <div id="exBox"></div>
    <div class="goal" id="examGoal">Challenge: pass the exam with 6 or more out of 8.</div>
    <div class="foot"><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

const EX_BASICS=[
 Q('What does a language model actually receive as input?',['A list of token IDs','The letters of the text','A picture of the text'],'Text is split into tokens, and each token becomes a number from the vocabulary.','Level 1.'),
 Q('Two words used in similar ways end up with embeddings that are…',['Close together in the vector space','Exactly identical','Random and unrelated'],'Training moves the vectors of words that appear in similar contexts towards each other.','Level 2.'),
 Q('Why does a Transformer need position information?',['Attention alone ignores word order','To count the number of tokens','To make the model smaller'],'Without position, "dog bites man" and "man bites dog" would look identical to attention.','Level 3.'),
 Q('In attention, a token can look at…',['Itself and the tokens before it','Only the next token','Every token, including future ones'],'The causal mask hides future tokens, which is what makes one-token-at-a-time generation possible.','Level 4.'),
 Q('What does a residual connection do?',['Adds a sub-layer\'s output to its input instead of replacing it','Removes unneeded layers','Stores the chat history'],'x = x + f(x): every block makes a correction to the residual stream.','Level 5.'),
 Q('What does the model output at each step?',['A probability for every token in the vocabulary','One fixed next word','A complete sentence'],'One token is then picked from that distribution, appended, and the process repeats.','Level 6.'),
 Q('What does a higher temperature do?',['Flattens the probabilities, making output more random','Makes the model more accurate','Makes generation faster'],'Dividing logits by a larger T shrinks the gaps between them.','Level 6.'),
 Q('What is the loss during pre-training?',['How surprised the model was by the real next token','The number of wrong words in a sentence','The size of the model'],'Cross-entropy: −ln of the probability the model gave the correct token.','Level 7.'),
 Q('Gradient descent changes the weights…',['A small step in the direction that lowers the loss','Randomly until the loss is zero','Only once at the end of training'],'Repeat that tiny downhill step trillions of times and the model learns.','Level 7.'),
 Q('What is RLHF mainly for?',['Turning a text predictor into a helpful, honest assistant','Making the tokenizer faster','Compressing the model'],'People or AI judges compare answers, and the model is pushed towards the preferred ones.','Level 8.'),
 Q('When a model "uses a tool", who runs the tool?',['The application code around the model','The model\'s weights','The tokenizer'],'The model only writes a structured request. The app executes it and pastes the result back in.','Level 9.'),
 Q('How does RAG give a model knowledge of your documents?',['It retrieves relevant chunks and pastes them into the prompt','It retrains the model on every question','It reads your hard drive'],'The weights don\'t change. Only the context does.','Level 10.'),
 Q('What does 4-bit quantization trade away?',['A little accuracy for much less memory','All of the model\'s knowledge','Nothing at all'],'Fewer bits per weight means rounding error, but a 7B model fits in 3.5 GB.','Level 11.'),
 Q('LoRA fine-tunes a model by…',['Training two small matrices next to frozen weights','Retraining every weight','Deleting half of the layers'],'B·A has far fewer parameters than the full matrix it adjusts.','Level 11.'),
 Q('A real model like DistilGPT-2 differs from the toy levels mainly in…',['Scale: far more parameters, data and layers','Using a completely different algorithm','Not using tokens'],'The loop is the same: tokens in, probabilities out, pick, repeat.','Level 12.'),
 Q('What is the final layer\'s job in a GPT?',['Turning the last vector into a score for every vocabulary token','Choosing the temperature','Splitting text into tokens'],'LayerNorm, then a matrix multiply with the unembedding matrix, gives the logits.','Level 14.')
];
let EX=null;
function exBank(t){
  if(t===1)return EX_BASICS;
  const out=[];for(const id in TIER){const tt=TIER[id][t];if(tt)tt.tasks.forEach(x=>{if(x.type!=='act')out.push(x);});}
  return out;
}
function exStart(){
  const t=curT(),bank=exBank(t).slice();
  for(let i=bank.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]];}
  EX={t,qs:bank.slice(0,8),i:0,res:[],answered:null,seed:Math.floor(Math.random()*1e6)};exRender();
}
function exAnswer(val){
  const x=EX.qs[EX.i];let ok;
  if(x.type==='calc'){const v=parseFloat(String(val).replace(/[\s,_]/g,''));if(isNaN(v))return;ok=Math.abs(v-x.ans)<=x.tol;EX.answered={ok,val:v};}
  else{ok=+val===0;EX.answered={ok,val:+val};}
  EX.res.push(ok);exRender();
}
function exNext(){EX.i++;EX.answered=null;exRender();}
function exRender(){
  const box=$('#exBox'),t=curT();
  if(!EX||EX.t!==t){
    box.innerHTML=`<div style="display:grid;gap:12px"><div class="note">Tier ${t} · ${TIERN[t]} exam · 8 questions · pass with 6</div><div class="row"><button class="pri" id="exGo">Start the ${TIERN[t]} exam</button></div></div>`;
    if(S.tab==='exam')buildExam();return;
  }
  const bar=`<div class="exbar">${EX.qs.map((_,i)=>`<i class="${i<EX.res.length?(EX.res[i]?'ok':'bad'):i===EX.i?'cur':''}"></i>`).join('')}</div>`;
  if(EX.i>=EX.qs.length){
    const sc=EX.res.filter(Boolean).length,pass=sc>=6;
    if(pass){S.done[dkey('exam')]=1;S.exam=S.exam||{};S.exam[t]=Math.max(S.exam[t]||0,sc);nav();refreshLv('exam');$('#examGoal').classList.add('won');$('#examGoal').textContent=`Passed the ${TIERN[t]} exam with ${sc}/8.`;}
    box.innerHTML=`<div style="display:grid;gap:14px">${bar}<h3 style="font-size:20px">${pass?'Passed':'Not passed yet'}: ${sc} out of 8</h3><p style="margin:0">${pass?'Well done. Here is your completion card.':'You need 6 to pass. Every question showed the correct answer, so another attempt will go better.'}</p>${pass?shareHTML(t,sc):''}<div class="row"><button class="${pass?'':'pri'}" id="exGo">${pass?'Take it again':'Try again'}</button></div></div>`;
    if(pass)drawShare(t,sc);
    if(S.tab==='exam')buildExam();return;
  }
  const x=EX.qs[EX.i],a=EX.answered;
  let body;
  if(x.type==='calc'){
    body=a?`<div class="verdict ${a.ok?'good':'badv'}"><b>${a.ok?'Correct':`Not quite. You answered ${a.val}.`}</b>The correct answer is <b style="display:inline">${x.ans.toLocaleString('en')}</b>. ${esc(x.why)}</div>`
      :`<div class="calc"><input type="text" inputmode="decimal" id="exIn" aria-label="Your answer" placeholder="Your answer"><button class="pri" id="exChk">Check</button></div>`;
  }else{
    body=`<div class="qopts">${shuffled(x.opts,EX.seed+EX.i).map(([o,j],n)=>{const c=!a?'':j===0?'right':j===a.val?'wrong':'dim';return `<button data-ex="${j}" class="${c}"${a?' disabled':''}><span class="k">${'ABCD'[n]}</span><span>${esc(o)}</span></button>`;}).join('')}</div>`;
    if(a)body+=`<div class="verdict ${a.ok?'good':'badv'}"><b>${a.ok?'Correct':'Not quite'}</b>${a.ok?'':`The correct answer is: <b style="display:inline">${esc(x.opts[0])}</b>. `}${esc(x.why)}</div>`;
  }
  box.innerHTML=`<div style="display:grid;gap:14px">${bar}<div class="note">Question ${EX.i+1} of ${EX.qs.length}</div><div class="exq"><div style="font-weight:500">${esc(x.q)}</div>${x.code?`<pre class="code"><code>${esc(x.code)}</code></pre>`:''}${body}</div>${a?`<div class="row"><button class="pri" id="exNext">${EX.i===EX.qs.length-1?'See my result':'Next question'}</button></div>`:''}</div>`;
  math(box);highlightIn(box);
  if(S.tab==='exam')buildExam();
}
function buildExam(){
  if(!GL)return;clear();
  const n=8,res=EX&&EX.t===curT()?EX.res:[],cur=EX&&EX.t===curT()?EX.i:-1;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2,c=i<res.length?(res[i]?MINT:0xdc2626):i===cur?CORAL:DIM;
    const m=new T.Mesh(new T.BoxGeometry(.9,.9,.9),mat(c,i<res.length||i===cur?.4:.12));m.position.set(Math.cos(a)*3,-Math.sin(a)*3,0);m.rotation.z=-a;root.add(m);}
  const sc=res.filter(Boolean).length;
  const l=label(res.length?`${sc} / ${res.length}`:`${TIERN[curT()]} exam`,{h:.8,weight:700});root.add(l);
  view([0,0,12],[0,0,0],8);
}
function examScene(){if(EX&&EX.t!==curT())EX=null;exRender();}
document.addEventListener('click',e=>{
  if(e.target.closest('#exGo'))exStart();
  const o=e.target.closest('[data-ex]');if(o&&!o.disabled)exAnswer(o.dataset.ex);
  if(e.target.closest('#exChk'))exAnswer($('#exIn').value);
  if(e.target.closest('#exNext'))exNext();
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='exIn')exAnswer(e.target.value);});
scenes.exam=examScene;
inits.push(()=>{for(const t of [1,2,3])if(S.done[dkey('exam',t)]&&t===curT()){$('#examGoal').classList.add('won');}});

HINTS.exam=['Press Start. Each question comes from a level you\'ve played.','Every answer shows the correct one and why, so you learn as you go even if you miss some.','If you don\'t pass, press Try again: you get a new random set of questions.'];
SOLVE.exam=()=>{if(!EX||EX.t!==curT())exStart();const go=()=>{if(!EX||EX.i>=EX.qs.length)return;const x=EX.qs[EX.i];if(!EX.answered)exAnswer(x.type==='calc'?x.ans:0);setTimeout(()=>{exNext();setTimeout(go,250);},450);};go();};
