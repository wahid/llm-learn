/* ---------- tiers ---------- */
Object.assign(TIER,{
 tok:{2:{text:'This is the greedy longest-match tokenizer this level uses. Real BPE tokenizers apply learned merge rules in priority order, but the idea is the same: turn a string into known pieces, then map each piece to an ID.',
   code:`vocab = sorted(VOCAB, key=len, reverse=True)

def tokenize(word):
    pieces, i = [], 0
    while i < len(word):
        piece = next((v for v in vocab if word.startswith(v, i)), word[i])
        pieces.append(piece)
        i += len(piece)
    return pieces

ids = [token_to_id[p] for p in tokenize("unbelievably")]`,
   tasks:[Q('What does sorting the vocabulary longest-first guarantee?',['At each position the longest matching piece wins','Tokens come out in alphabetical order','Every word becomes exactly one token'],'next() returns the first match, so with long pieces first, "believ" wins over "be".','next() stops at the first match it finds.'),
          Q('What happens at the word[i] fallback, when no vocabulary piece matches?',['It falls back to a single character','It raises an error','It skips that character'],'That is why unknown words still tokenize, just into many small pieces. Real BPE falls back to raw bytes.','Look at the default argument of next().'),
          A('Open the Tokenizer script (Try it in Python), add a new piece to vocab, and run it.','edit0',['Press "Try it in Python" below to open the Tokenizer script.','Add "llm" to the vocab list, then press Run. Watch "llm" become 1 token.'])]},
     3:{text:String.raw`A token ID is a choice among $V$ options, so it carries at most $\log_2 V$ bits. BPE starts from 256 byte tokens and adds one token per merge, so after $N$ merges the vocabulary is $V = 256 + N$. Compression is measured in characters per token: English averages about 4, so 1,000 words come to roughly 1,300 tokens.`,
   tasks:[C('How many bits does it take to identify one token in a 100,000-token vocabulary? (2 decimals)',16.61,.02,String.raw`$\log_2 100000 = \ln 100000 / \ln 2 = 11.513 / 0.693 \approx 16.61$ bits.`,[String.raw`Use $\log_2 V$.`,String.raw`$\log_2 x = \ln x / \ln 2$, and $\ln 100000 \approx 11.513$.`]),
          C('A BPE tokenizer starts from 256 byte tokens and ends with a 100,256-token vocabulary. How many merges did it learn?',100000,.5,String.raw`$N = V - 256 = 100256 - 256 = 100000$.`,[String.raw`Each merge adds exactly one token.`,String.raw`$V = 256 + N$, so solve for $N$.`])]}},
 emb:{2:{text:'In code, an embedding table is just a matrix you index into, and similarity is a dot product divided by the vectors\' lengths.',
   code:`E = np.random.randn(vocab_size, d)   # learned during training
v_king = E[token_id["king"]]         # lookup = row indexing

def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

target = E[token_id["king"]] - E[token_id["man"]] + E[token_id["woman"]]
best = max(vocab, key=lambda w: cosine(E[token_id[w]], target))`,
   tasks:[Q('In cosine(), why divide by both norms?',['So only the angle matters, not the vectors\' lengths','To make the result an integer','To speed up the dot product'],'Dividing by the lengths gives a value between −1 and 1 that depends only on direction.','What does a long vector do to a raw dot product?'),
          Q('What does E[token_id["king"]] return?',['One row of E: the vector for "king"','The number of times "king" appeared in training','A probability'],'An embedding lookup is plain row indexing. That is why it is so cheap.','E has one row per token.'),
          A('Open the Embeddings 3D script, add a word with your own coordinates, and run it.','edit5',['Press "Try it in Python" below to open Embeddings 3D.','Add a line such as "plum": np.array([-2.8, 0.6, 3.6]), inside the dict, then press Run.'])]},
     3:{text:String.raw`Cosine similarity is $\cos\theta = \dfrac{a\cdot b}{\lVert a\rVert\,\lVert b\rVert}$, which always lies between $-1$ and $1$. The embedding table is a $V \times d$ matrix, so it holds $V \cdot d$ parameters on its own.`,
   tasks:[C(String.raw`Cosine similarity of $a=[1,2,2]$ and $b=[2,0,1]$? (3 decimals)`,.596,.005,String.raw`$a\cdot b = 2+0+2 = 4$, $\lVert a\rVert = 3$, $\lVert b\rVert = \sqrt5 \approx 2.236$, so $4 / 6.708 \approx 0.596$.`,[String.raw`First compute $a\cdot b = 1\cdot2 + 2\cdot0 + 2\cdot1$.`,String.raw`$\lVert a\rVert = \sqrt{1+4+4} = 3$ and $\lVert b\rVert = \sqrt{4+0+1}$.`]),
          C(String.raw`A model has $V = 100{,}000$ tokens and $d = 4{,}096$. How many million parameters is the embedding table?`,409.6,.1,String.raw`$100000 \times 4096 = 409{,}600{,}000 = 409.6$ million.`,[String.raw`Parameters $= V \times d$.`,'Then divide by 1,000,000.'])]}},
 att:{2:{text:'Single-head causal attention in numpy. Each row of w says how much one token attends to every token before it.',
   code:`Q, K, V = X @ Wq, X @ Wk, X @ Wv        # (n, d) each
scores = Q @ K.T / np.sqrt(d)           # (n, n)
mask = np.triu(np.ones((n, n)), k=1)    # 1 above the diagonal = future
scores = np.where(mask == 1, -1e9, scores)
w = np.exp(scores - scores.max(1, keepdims=True))
w /= w.sum(1, keepdims=True)            # softmax per row
out = w @ V                             # weighted sum of values`,
   tasks:[Q('Why set future positions to −1e9 rather than 0?',['exp(−1e9) is effectively 0, so softmax gives them zero weight','So they get a small negative weight','Because 0 would crash numpy'],'A score of 0 would still become e⁰ = 1 before normalising, so the token could peek ahead.','What is exp(0)?'),
          Q('What shape is scores for a 6-token input?',['6 × 6','6 × d','d × d'],'Every token gets a score against every token: n × n.','Q is (n, d) and K.T is (d, n).'),
          A('Open the Attention script, change which word "it" resembles, and run it.','edit2',['Press "Try it in Python" below to open the attention script.','Change X[6] = X[1] to X[6] = X[4] (make "it" resemble "weak"), then press Run.'])]},
     3:{text:String.raw`$$\text{Attention}(Q,K,V)=\operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}+M\right)V$$ Here $M$ is the causal mask ($-\infty$ above the diagonal). Dividing by $\sqrt{d_k}$ keeps the scores' variance near 1: a dot product of $d_k$ unit-variance terms has variance $d_k$, and without the scaling softmax saturates. The KV cache stores $2 \times L \times h_{kv} \times d_{head}$ numbers per token.`,
   tasks:[C(String.raw`Query $q=[1,0]$, keys $k_1=[1,0]$ and $k_2=[0,1]$, $d_k=2$. What attention weight goes to $k_1$? (3 decimals)`,.670,.005,String.raw`Scores: $1/\sqrt2 \approx 0.707$ and $0$. Softmax: $e^{0.707}/(e^{0.707}+e^{0}) = 2.028/3.028 \approx 0.670$.`,[String.raw`Scores are $q\cdot k_i / \sqrt{2}$.`,String.raw`Then softmax the two scores: $e^{s_1}/(e^{s_1}+e^{s_2})$.`]),
          C('KV cache: 32 layers, 8 KV heads, head size 128, fp16 (2 bytes per number). How many KiB per token?',128,.5,String.raw`$2 \times 32 \times 8 \times 128 \times 2 = 131{,}072$ bytes $= 128$ KiB. At 8,192 tokens that is 1 GiB.`,[String.raw`Numbers per token $= 2 \times L \times h_{kv} \times d_{head}$, and the 2 is for K and V.`,'Multiply by 2 bytes, then divide by 1,024.'])]}},
 gen:{2:{text:'Sampling takes a few lines: scale the logits, softmax, draw. Top-p keeps only the smallest set of tokens whose probabilities add up to p.',
   code:`def sample(logits, temperature=1.0, top_p=1.0):
    x = logits / temperature
    p = np.exp(x - x.max()); p /= p.sum()
    order = np.argsort(p)[::-1]               # most likely first
    keep = order[: np.searchsorted(np.cumsum(p[order]), top_p) + 1]
    q = p[keep] / p[keep].sum()               # renormalise
    return np.random.choice(keep, p=q)`,
   tasks:[Q('Why subtract x.max() before np.exp?',['To avoid overflow, without changing the softmax result','To make the probabilities sum to zero','To lower the temperature'],'softmax(x − c) = softmax(x) for any constant c, and it keeps exp() from overflowing on big logits.','Try exp(1000) in your head.'),
          Q('As the temperature approaches 0, sample() behaves like…',['Greedy decoding: always the top token','A uniform random choice','It returns the last token'],'Dividing by a tiny T blows up the gaps between logits, so all the probability lands on the largest one.','What happens to x when you divide by a tiny number?'),
          A('Open the Softmax + temperature script, change the temperature, and run it.','edit1',['Press "Try it in Python" below.','Change T = 1.0 to T = 0.3, then press Run and compare the bars.'])]},
     3:{text:String.raw`$$p_i=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}}$$ Models are judged by their average surprise on real text, the cross-entropy $H=-\frac1N\sum \ln p(\text{correct token})$. It's often reported as perplexity $e^{H}$: a perplexity of 4 means the model is as unsure as a fair pick between 4 tokens.`,
   tasks:[C(String.raw`Logits $[2,1,0]$ at $T=1$. What is the probability of the first token? (3 decimals)`,.665,.005,String.raw`$e^2/(e^2+e^1+e^0)=7.389/11.107\approx0.665$.`,[String.raw`$p_1 = e^{2}/(e^{2}+e^{1}+e^{0})$.`,String.raw`$e^2 \approx 7.389$ and $e \approx 2.718$.`]),
          C(String.raw`Same logits at $T=0.5$. What is the probability of the first token? (3 decimals)`,.867,.005,String.raw`Divide by 0.5 to get $[4,2,0]$. Then $e^4/(e^4+e^2+1)=54.6/63.0\approx0.867$. A lower temperature sharpens the distribution.`,[String.raw`First divide each logit by $T$.`,String.raw`$e^4 \approx 54.6$.`]),
          C('The model always gives the correct token probability 0.25. What is its perplexity?',4,.01,String.raw`$H=-\ln 0.25 = 1.386$, and $e^{1.386}=4$. Perplexity is simply $1/p$ here.`,[String.raw`$H = -\ln 0.25$.`,String.raw`Perplexity $= e^{H}$, which here is $1/0.25$.`])]}},
 train:{2:{text:'Here is one training step on one example, written out by hand. PyTorch computes grad for you with autograd, but for softmax plus cross-entropy it has this simple closed form.',
   code:`p = softmax(z)                  # model's prediction
loss = -np.log(p[target])       # cross-entropy
grad = p.copy()
grad[target] -= 1               # dL/dz = p - onehot(target)
z -= lr * grad                  # gradient descent step

# PyTorch equivalent:
# loss = F.cross_entropy(logits, target); loss.backward(); opt.step()`,
   tasks:[Q('After grad[target] -= 1, the target entry of grad is…',['Negative, so the step increases the target logit','Positive, so the step decreases the target logit','Always exactly zero'],'p[target] < 1, so p − 1 < 0, and z −= lr·grad pushes the target logit up.','p[target] is a probability below 1.'),
          Q('What does loss.backward() do in PyTorch?',['Computes the gradient of the loss for every weight (backprop)','Undoes the last training step','Runs the model on the next example'],'Autograd records the forward pass and applies the chain rule backwards. Here, by hand, that is the single line grad = p − onehot.','"backward" refers to the direction the chain rule runs.'),
          A('Open the Training loop script, change the learning rate, and run it.','edit4',['Press "Try it in Python" below.','Change lr = 0.5 to lr = 2.0, then press Run. Does the loss fall faster?'])]},
     3:{text:String.raw`For $L=-\ln p_t$ with $p=\operatorname{softmax}(z)$, the gradient is $\dfrac{\partial L}{\partial z_i}=p_i-\mathbb{1}[i=t]$. Gradient descent updates $z \leftarrow z-\eta\,\nabla L$. The bowl in this level adds weight decay $\lambda\lVert z\rVert^2$, which adds $2\lambda z$ to the gradient.`,
   tasks:[C(String.raw`The model gives the correct token $p_t = 0.2$. What is the loss $-\ln p_t$? (3 decimals)`,1.609,.005,String.raw`$-\ln 0.2 = \ln 5 \approx 1.609$.`,[String.raw`$-\ln 0.2 = \ln(1/0.2)$.`,String.raw`$\ln 5 \approx 1.609$.`]),
          C(String.raw`Same example: the target logit is $z_t = 1.0$, $p_t=0.2$ and $\eta = 0.5$. What is $z_t$ after one step?`,1.4,.005,String.raw`$\partial L/\partial z_t = 0.2-1 = -0.8$, so $z_t = 1.0 - 0.5\times(-0.8) = 1.4$.`,[String.raw`The gradient for the target is $p_t - 1$.`,String.raw`$z_t \leftarrow z_t - \eta \cdot (p_t - 1)$.`])]}},
 rl:{2:{text:'A reward model is trained on (chosen, rejected) pairs with a pairwise loss. This is the core of it. The Reward model script in the lab trains one end to end.',
   code:`def sigmoid(x):
    return 1 / (1 + np.exp(-x))

# r_chosen, r_rejected: reward model scores for the two answers
p = sigmoid(r_chosen - r_rejected)   # P(judge prefers chosen)
loss = -np.log(p)                    # Bradley-Terry loss
# RL step later: maximise  reward - beta * KL(policy || reference)`,
   tasks:[Q('Minimising this loss pushes r_chosen − r_rejected…',['Up: the chosen answer should score higher','Toward zero: both should score the same','Down: the rejected answer should win'],'−log σ(Δ) shrinks as Δ grows, so training widens the gap in favour of the chosen answer.','When is σ(Δ) close to 1?'),
          Q('What is sigmoid(0)?',['0.5','0','1'],'With equal rewards, the model thinks either answer is equally likely to be preferred.','1 / (1 + e⁰).'),
          A('Open the Reward model script, add one more preference pair, and run it.','edit8',['Press "Try it in Python" below to open the Reward model script.','Add a pair like (1, 3) to prefs, meaning answer 1 beat answer 3, then press Run.'])]},
     3:{text:String.raw`Preferences follow the Bradley–Terry model: $P(A \succ B)=\sigma(r_A-r_B)$ with $\sigma(x)=\frac{1}{1+e^{-x}}$. RLHF then maximises $\mathbb{E}[r(x,y)]-\beta\,\mathrm{KL}(\pi\,\Vert\,\pi_{\text{ref}})$: the reward, minus a penalty for drifting away from the original model.`,
   tasks:[C(String.raw`The reward model scores $r_A=2$ and $r_B=0.5$. What is $P(A \succ B)$? (3 decimals)`,.818,.005,String.raw`$\sigma(1.5)=1/(1+e^{-1.5})=1/1.223\approx0.818$.`,[String.raw`Compute $\sigma(r_A - r_B) = \sigma(1.5)$.`,String.raw`$e^{-1.5} \approx 0.223$.`]),
          C(String.raw`An answer gets reward 3, with $\beta=0.1$ and KL $=5$. What is its RLHF objective?`,2.5,.005,String.raw`$3 - 0.1 \times 5 = 2.5$.`,[String.raw`Objective $= r - \beta \cdot \mathrm{KL}$.`,'3 − 0.5.'])]}},
 agent:{2:{text:'A minimal agent loop. Real harnesses add schema validation, permission checks, retries and context trimming, but this is the skeleton.',
   code:`context = [system_prompt, user_message]
while True:
    reply = model.generate(context)          # text, maybe a tool call
    context.append(reply)
    call = parse_tool_call(reply)            # None if it's a final answer
    if call is None:
        break
    result = tools[call["tool"]](**call["args"])
    context.append(tool_message(json.dumps(result)))`,
   tasks:[Q('When does this loop stop?',['When the model replies without a tool call','After exactly one tool call','When the context is empty'],'The model decides when it is done by answering in plain text instead of requesting a tool.','Look at the break.'),
          Q('Why is the tool result appended to context instead of returned to the user?',['So the model can read it on its next generate() call','To save memory','Because tools cannot return values'],'The model only "sees" what is in the context. The result has to go back in for it to use it.','What does model.generate() take as input?'),
          A('Open the Tool-call loop script, change what the weather tool returns, and run it.','edit6',['Press "Try it in Python" below.','Change "rain_chance": 0.8 to 0.3 in get_weather, then press Run.'])]},
     3:{text:String.raw`If each step succeeds with probability $p$, a $k$-step task succeeds with probability $p^k$. And because the whole context is resent every step, an agent that adds $c$ tokens per step processes $c\,(1+2+\dots+n)=c\,\frac{n(n+1)}{2}$ input tokens over $n$ steps: quadratic in the length of the run.`,
   tasks:[C('Each step succeeds 95% of the time. What is the chance a 20-step task succeeds? (3 decimals)',.358,.005,String.raw`$0.95^{20} \approx 0.358$: barely one in three.`,[String.raw`Compute $0.95^{20}$.`,String.raw`$0.95^{10} \approx 0.599$, then square it.`]),
          C('An agent adds 2,000 tokens per step and resends the full context each time. How many input tokens in total over 30 steps?',930000,1,String.raw`$2000 \times \frac{30 \cdot 31}{2} = 2000 \times 465 = 930{,}000$.`,[String.raw`Step $k$ resends $2000k$ tokens.`,String.raw`$1+2+\dots+30 = 30\cdot31/2 = 465$.`])]}},
 py:{2:{text:'Change the code and watch what happens: edit numbers, add words, print intermediate values. Reading code helps, but changing it and seeing what breaks is what makes it stick.',
   tasks:[A('Edit any script (change at least one value), run it, and make it draw a chart.','pyEdit',['Open "Softmax + temperature" and change T = 1.0 to T = 0.3.','Then press Run. The bars should look much more peaked.'])]},
     3:{text:String.raw`Write the math yourself. Implement $\operatorname{softmax}(z)_i = e^{z_i} / \sum_j e^{z_j}$ with Python's built-in math module, no numpy, then chart it.`,
   tasks:[A('Write a softmax using math.exp (no numpy) and chart its output with show_bars().','pyMath',['Start from a blank editor: import math, then write def softmax(z):','e = [math.exp(x) for x in z]; s = sum(e); return [v / s for v in e]. Then: show_bars(dict(zip(["a", "b", "c"], softmax([2, 1, 0]))))'])]}}
});

const curT=()=>S.tier||1;
const dkey=(id,t=curT())=>t===1?id:id+'@'+t;
const isDone=(id,t=curT())=>!!S.done[dkey(id,t)];
function shuffled(opts,seed){const a=opts.map((o,i)=>[o,i]);let s=seed;for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function hintList(id){const t=curT();if(t===1||!TIER[id])return (S.lang==='nl'&&NL.hints[id])||HINTS[id];return TIER[id][t].tasks.filter((x,i)=>!S.q[`${id}@${t}#${i}`]).flatMap(x=>x.hints);}
function renderTier(id){
  const t=curT(),deep=$('#'+id+'Deep'),box=$('#'+id+'Tasks'),g=$('#'+id+'Goal');
  if(!TIER[id]){deep.innerHTML='';box.hidden=true;g.hidden=false;const nb=$('#'+id+' .nextlv');if(nb)nb.hidden=!isDone(id);g.classList.toggle('won',isDone(id));return;}
  deep.innerHTML=t===1?'':`<div class="deepp"><span class="tb">Tier ${t} · ${TIERN[t]}</span>${TIER[id][t].text}${TIER[id][t].code?`<pre class="code"><code>${esc(TIER[id][t].code)}</code></pre>`:''}</div>`;
  g.hidden=t!==1;box.hidden=t===1;
  if(t>1){
    const tasks=TIER[id][t].tasks;
    box.innerHTML=`<div class="th">Tier ${t} · ${TIERN[t]} challenges (${tasks.filter((x,i)=>S.q[`${id}@${t}#${i}`]).length}/${tasks.length})</div>`+tasks.map((x,i)=>{
      const k=`${id}@${t}#${i}`,ok=S.q[k];
      if(x.type==='act')return `<div class="task ${ok?'ok':''}"><b>${ok?'✓':i+1}</b>${esc(x.t)}</div>`;
      return taskHTML(x,k,i*7+id.length*13+t,i+1);
    }).join('');
  }
  const nb=$('#'+id+' .nextlv');if(nb)nb.hidden=!isDone(id);
  if(t===1&&isDone(id))g.classList.add('won');
  math(deep);math(box);glossWrap(deep);highlightIn(deep);highlightIn(box);
}
// Renders a quiz or calculation task, including its answered state.
// S.q[k]: 1 = answered correctly, 'm:<choice>' = answered wrongly (the correct answer is shown).
function taskHTML(x,k,seed,num){
  const st=S.q[k],miss=typeof st==='string',ok=st===1,kk=k.replace(/[@#]/g,'_'),pick=miss?st.slice(2):null;
  const cls=ok?'ok':miss?'miss':'',badge=ok?'✓':miss?'!':num;
  let body='';
  if(x.type==='calc'){
    if(st){body=`<div class="verdict ${ok?'good':'badv'}"><b>${ok?'Correct':`Not quite. You answered ${esc(pick)}.`}</b>The correct answer is <b style="display:inline">${x.ans.toLocaleString('en')}</b>. ${esc(x.why)}</div>`;}
    else body=`<div class="calc"><input type="text" inputmode="decimal" id="in-${kk}" aria-label="Your answer" placeholder="Your answer"><button class="pri" data-c="${k}">Check</button></div><div class="qfb" id="fb-${kk}"></div>`;
  }else{
    const opts=shuffled(x.opts,seed);
    body=`<div class="qopts">${opts.map(([o,j],n)=>{const c=!st?'':j===0?'right':(miss&&String(j)===pick)?'wrong':'dim';return `<button data-k="${k}" data-j="${j}" class="${c}"${st?' disabled':''}><span class="k">${'ABCD'[n]}</span><span>${esc(o)}</span></button>`;}).join('')}</div>`;
    if(st)body+=`<div class="verdict ${ok?'good':'badv'}"><b>${ok?'Correct':'Not quite'}</b>${ok?'':`The correct answer is: <b style="display:inline">${esc(x.opts[0])}</b>. `}${esc(x.why)}</div>`;
  }
  return `<div class="task ${cls}"><b>${badge}</b>${esc(x.q)}${x.code?`<pre class="code"><code>${esc(x.code)}</code></pre>`:''}${body}</div>`;
}
function math(el){if(el&&window.renderMathInElement){try{renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}catch(e){}}}
addEventListener('load',()=>{if(typeof tierUI==='function')tierUI();});
function passTask(k,val){
  if(S.q[k])return;S.q[k]=val||1;
  const [id,rest]=k.split('@'),t=+rest.split('#')[0];
  const all=TIER[id][t].tasks.every((x,i)=>S.q[`${id}@${t}#${i}`]);
  if(all&&!S.done[dkey(id,t)]){S.done[dkey(id,t)]=1;toast(`Tier ${t} of ${LV.find(l=>l[0]===id)[1]} cleared!`);}
  else toast(val?'Answer shown below, with the explanation.':'Correct!');
  nav();refreshLv(id);
}
function act(name){
  for(const id in TIER)for(const t of [2,3])TIER[id][t].tasks.forEach((x,i)=>{if(x.type==='act'&&x.check===name)passTask(`${id}@${t}#${i}`);});
}
function refreshLv(id){renderTier(id);renderHints(id);}
LV.forEach(([id])=>{
  const c1=$('#'+id+' .card'),d=document.createElement('div');d.id=id+'Deep';d.className='deep';c1.append(d);
  const g=$('#'+id+'Goal'),tb=document.createElement('div');tb.id=id+'Tasks';tb.className='tasks';g.after(tb);
});
document.addEventListener('click',e=>{
  const b=e.target.closest('.qopts button[data-k]');if(b){
    const k=b.dataset.k,[id,rest]=k.split('@'),[t,i]=rest.split('#').map(Number),x=TIER[id][t].tasks[i];
    if(+b.dataset.j===0)passTask(k);else passTask(k,'m:'+b.dataset.j);
  }
  const tb=e.target.closest('#tiers button');if(tb){
    // each tier remembers the level you were on; a tier you haven't visited keeps the current level
    S.tabByTier=S.tabByTier||{};S.tabByTier[curT()]=S.tab;
    S.tier=+tb.dataset.t;tierUI();
    // no remembered level yet (new tier, or progress saved before this feature): resume at the first unfinished level
    let back=S.tabByTier[S.tier];
    if(!back||!LV.some(l=>l[0]===back))back=(LV.find(([id])=>!isDone(id))||LV[0])[0];
    if(back!==S.tab){show(back);window.scrollTo({top:0,behavior:'smooth'});}
  }
  const cb=e.target.closest('.calc button');if(cb)checkCalc(cb.dataset.c);
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.calc input')){const b=e.target.parentElement.querySelector('button');if(b)checkCalc(b.dataset.c);}});
const calcTries={};
function checkCalc(k){
  const [id,rest]=k.split('@'),[t,i]=rest.split('#').map(Number),x=TIER[id][t].tasks[i],kk=k.replace(/[@#]/g,'_');
  const raw=$('#in-'+kk).value.replace(/[\s,_]/g,''),v=parseFloat(raw);
  const f=$('#fb-'+kk);
  if(!raw||isNaN(v)){f.textContent='Type a number first.';return;}
  if(Math.abs(v-x.ans)<=x.tol)passTask(k);else passTask(k,'m:'+v);
}
function tierUI(){
  $$('#tiers button').forEach(b=>b.classList.toggle('on',+b.dataset.t===curT()));
  LV.forEach(([id])=>refreshLv(id));nav();
}
Object.assign(EDITS,{0:['"s", "ed"]','"s", "ed", "llm"]'],1:['T = 1.0','T = 0.3'],2:['X[6] = X[1] * 0.9','X[6] = X[4] * 0.9'],4:['lr = 0.5','lr = 2.0'],5:['"pear":  np.array([-3.5, 1.4, 3.2]),','"pear":  np.array([-3.5, 1.4, 3.2]),\n    "plum":  np.array([-2.8, 0.6, 3.6]),'],6:['"rain_chance": 0.8, "temp_c": 6}','"rain_chance": 0.3, "temp_c": 6}'],8:['prefs = [(0, 1), (2, 3), (0, 3), (2, 1)]','prefs = [(0, 1), (2, 3), (0, 3), (2, 1), (1, 3)]'],9:['base=10000','base=100'],10:['range(12)','range(24)'],11:['question = "How long does the battery last?"','question = "Can I get my money back?"'],12:['[8, 6, 4, 3, 2]','[16, 8, 6, 4, 3, 2]']});
function editRun(i){loadSnip(i);const [a,b]=EDITS[i];$('#code').value=$('#code').value.replace(a,b);S.code=$('#code').value;show('py');runPy();toast('Opened the script in the Python lab with a change. Watch it run.');}
Object.assign(SOLVE2,{
  edit0:()=>editRun(0),edit1:()=>editRun(1),edit2:()=>editRun(2),edit4:()=>editRun(4),edit5:()=>editRun(5),edit6:()=>editRun(6),edit8:()=>editRun(8),edit9:()=>editRun(9),edit10:()=>editRun(10),edit11:()=>editRun(11),edit12:()=>editRun(12),
  pyEdit:()=>editRun(1),
  pyMath:()=>{$('#code').value='import math\n\ndef softmax(z):\n    e = [math.exp(x) for x in z]\n    s = sum(e)\n    return [v / s for v in e]\n\nprobs = softmax([2, 1, 0])\nprint(probs)\nshow_bars(dict(zip(["a", "b", "c"], probs)), "softmax with math.exp")\n';S.code=$('#code').value;runPy();}
});
function solveTier(id){
  const t=curT(),tasks=TIER[id][t].tasks,i=tasks.findIndex((x,i)=>!S.q[`${id}@${t}#${i}`]);if(i<0)return;
  const x=tasks[i];if(x.type==='quiz')passTask(`${id}@${t}#${i}`);else SOLVE2[x.check]();
}
