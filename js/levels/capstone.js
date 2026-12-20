/* Capstone: build a tiny character-level GPT step by step in the Python lab.
   Weights: data/gpt_weights.json (28k parameters, trained with py/train_tiny_gpt.py).
   Reference: py/gpt_ref.py. Each step is checked against the reference with cap_check(). */
addLevel({id:'gpt',name:'Build a GPT',after:'py',html:`
<section class="lv" id="gpt" hidden>
  <div class="card">
    <h2>Build a GPT</h2>
    <p>Time to put it all together. This is a real, trained GPT: 2 Transformer blocks, 2 attention heads and 32-dimensional vectors, <b>28,224 parameters</b> in total. It was trained on simple sentences, one character at a time.</p>
    <p>First run the finished model. Then rebuild its forward pass yourself in 7 steps, from embeddings to sampling. Each step opens in the Python lab and is checked against the reference implementation.</p>
    <p class="real">It's the same architecture as GPT-2 and its successors, just about 10 million times smaller.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <div class="row"><button class="pri" id="capRun">Run the finished GPT</button><span class="note" id="capRunSt"></span></div>
    <div class="big" id="capOut">Generated text appears here.</div>
    <h3>Build it yourself</h3>
    <div class="steps" id="capSteps"></div>
    <div class="goal" id="gptGoal">Challenge: run the finished GPT and see what it writes.</div>
    <div class="foot"><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

const CAP_PRE=String.raw`
import numpy as np, js
import gpt_ref as ref
from gpt_ref import encode, decode, softmax, gelu, VOCAB, D, H, CTX, wte, wpe, LAYERS, lnf_g, lnf_b, head_w

def cap_check(step, fn):
    rng = np.random.default_rng(step)
    try:
        if step == 7:
            text = fn("the dog ", 60)
            ok = (isinstance(text, str) and text.startswith("the dog ")
                  and len(text) == len("the dog ") + 60 and len(set(text[8:])) >= 8)
            print(text)
            print("✓ Step 7 passed: your GPT writes text!" if ok else
                  "✗ generate() should return the prompt plus 60 sampled characters.")
            js.capstoneStep(7, ok, text if ok else "")
            return ok
        if step == 1:
            idx = [3, 7, 1, 12]; got, want = fn(idx), ref.embed(idx)
        elif step == 2:
            x = rng.normal(0, 2, (4, D)); got, want = fn(x, lnf_g, lnf_b), ref.layer_norm(x, lnf_g, lnf_b)
        elif step == 3:
            x = rng.normal(0, 1, (5, D)); got, want = fn(x, LAYERS[0]), ref.attention(x, LAYERS[0])
        elif step == 4:
            x = rng.normal(0, 1, (5, D)); got, want = fn(x, LAYERS[1]), ref.mlp(x, LAYERS[1])
        elif step == 5:
            x = rng.normal(0, 1, (5, D)); got, want = fn(x, LAYERS[0]), ref.block(x, LAYERS[0])
        else:
            idx = encode("the cat sat"); got, want = fn(idx), ref.forward(idx)
        got = np.asarray(got, dtype=float)
        ok = got.shape == want.shape and np.allclose(got, want, atol=1e-4)
    except Exception as e:
        print(f"✗ Error: {type(e).__name__}: {e}")
        js.capstoneStep(step, False, "")
        return False
    if ok:
        print(f"✓ Step {step} passed. Your output matches the reference implementation.")
    else:
        print(f"✗ Not yet. Expected shape {want.shape}, got {got.shape}.")
        if got.shape == want.shape:
            print(f"  Largest difference from the reference: {np.abs(got - want).max():.4f}")
    js.capstoneStep(step, ok, "")
    return ok
`;
const CAP=[
 {t:'Embedding',tmpl:String.raw`# Step 1 of 7 · Embedding
# Each token ID picks its row from wte (token embeddings, shape 27 × 32).
# Each position 0, 1, 2, ... picks its row from wpe (position embeddings, 32 × 32).
# The input to the first block is their sum.

def embed(idx):
    idx = np.array(idx)
    # TODO: return the token vectors plus the position vectors
    return np.zeros((len(idx), D))

cap_check(1, embed)
`,sol:String.raw`# Step 1 of 7 · Embedding
def embed(idx):
    idx = np.array(idx)
    return wte[idx] + wpe[np.arange(len(idx))]

cap_check(1, embed)
`,hints:['Index a matrix with a list of IDs to get one row per ID: wte[idx].','return wte[idx] + wpe[np.arange(len(idx))]']},
 {t:'LayerNorm',tmpl:String.raw`# Step 2 of 7 · LayerNorm
# Normalise each row of x to mean 0 and variance 1, then scale by g and shift by b.

def layer_norm(x, g, b, eps=1e-5):
    # TODO: mean and variance over the last axis (use keepdims=True), then normalise
    return x

cap_check(2, layer_norm)
`,sol:String.raw`# Step 2 of 7 · LayerNorm
def layer_norm(x, g, b, eps=1e-5):
    mu = x.mean(-1, keepdims=True)
    var = x.var(-1, keepdims=True)
    return (x - mu) / np.sqrt(var + eps) * g + b

cap_check(2, layer_norm)
`,hints:['mu = x.mean(-1, keepdims=True) and var = x.var(-1, keepdims=True).','return (x - mu) / np.sqrt(var + eps) * g + b']},
 {t:'Causal self-attention',tmpl:String.raw`# Step 3 of 7 · Causal self-attention with 2 heads
# p["qkv_w"] (32 × 96) and p["qkv_b"] make queries, keys and values in one go.
# For each head (16 dims): scores = q @ k.T / sqrt(16), hide the future with -1e9,
# softmax, then multiply by v. Join the heads and apply p["proj_w"], p["proj_b"].

def attention(x, p):
    T = x.shape[0]
    qkv = x @ p["qkv_w"] + p["qkv_b"]
    q, k, v = np.split(qkv, 3, axis=-1)
    hd = D // H
    heads = []
    for h in range(H):
        s = slice(h * hd, (h + 1) * hd)
        # TODO: scores, causal mask, softmax, weighted sum of the values
        heads.append(np.zeros((T, hd)))
    return np.concatenate(heads, -1) @ p["proj_w"] + p["proj_b"]

cap_check(3, attention)
`,sol:String.raw`# Step 3 of 7 · Causal self-attention with 2 heads
def attention(x, p):
    T = x.shape[0]
    qkv = x @ p["qkv_w"] + p["qkv_b"]
    q, k, v = np.split(qkv, 3, axis=-1)
    hd = D // H
    heads = []
    for h in range(H):
        s = slice(h * hd, (h + 1) * hd)
        scores = q[:, s] @ k[:, s].T / np.sqrt(hd)
        scores = scores + np.triu(np.full((T, T), -1e9), 1)
        heads.append(softmax(scores) @ v[:, s])
    return np.concatenate(heads, -1) @ p["proj_w"] + p["proj_b"]

cap_check(3, attention)
`,hints:['scores = q[:, s] @ k[:, s].T / np.sqrt(hd), then add np.triu(np.full((T, T), -1e9), 1).','heads.append(softmax(scores) @ v[:, s])']},
 {t:'MLP',tmpl:String.raw`# Step 4 of 7 · MLP
# Expand to 128 dims with p["fc_w"], p["fc_b"], apply gelu,
# then project back to 32 dims with p["out_w"], p["out_b"].

def mlp(x, p):
    # TODO
    return x

cap_check(4, mlp)
`,sol:String.raw`# Step 4 of 7 · MLP
def mlp(x, p):
    return gelu(x @ p["fc_w"] + p["fc_b"]) @ p["out_w"] + p["out_b"]

cap_check(4, mlp)
`,hints:['First h = gelu(x @ p["fc_w"] + p["fc_b"]).','return gelu(x @ p["fc_w"] + p["fc_b"]) @ p["out_w"] + p["out_b"]']},
 {t:'Transformer block',tmpl:String.raw`# Step 5 of 7 · Transformer block (pre-norm, with residual connections)
# x = x + attention(layer_norm(x, ln1)), then x = x + mlp(layer_norm(x, ln2)).
# Reference versions: ref.attention, ref.mlp and ref.layer_norm.

def block(x, p):
    # TODO
    return x

cap_check(5, block)
`,sol:String.raw`# Step 5 of 7 · Transformer block
def block(x, p):
    x = x + ref.attention(ref.layer_norm(x, p["ln1_g"], p["ln1_b"]), p)
    return x + ref.mlp(ref.layer_norm(x, p["ln2_g"], p["ln2_b"]), p)

cap_check(5, block)
`,hints:['The LayerNorm weights are p["ln1_g"], p["ln1_b"] and p["ln2_g"], p["ln2_b"].','x = x + ref.attention(ref.layer_norm(x, p["ln1_g"], p["ln1_b"]), p), then the same with ref.mlp and ln2.']},
 {t:'Forward pass',tmpl:String.raw`# Step 6 of 7 · The full forward pass
# embed → every block in LAYERS → final layer_norm (lnf_g, lnf_b) → @ head_w = logits (T × 27).
# Use ref.embed, ref.block and ref.layer_norm.

def forward(idx):
    # TODO
    return np.zeros((len(idx), len(VOCAB)))

cap_check(6, forward)
`,sol:String.raw`# Step 6 of 7 · The full forward pass
def forward(idx):
    x = ref.embed(idx)
    for p in LAYERS:
        x = ref.block(x, p)
    return ref.layer_norm(x, lnf_g, lnf_b) @ head_w

cap_check(6, forward)
`,hints:['x = ref.embed(idx), then loop: for p in LAYERS: x = ref.block(x, p).','return ref.layer_norm(x, lnf_g, lnf_b) @ head_w']},
 {t:'Generate text',tmpl:String.raw`# Step 7 of 7 · Generate text
# Repeat n times: run ref.forward on the last CTX tokens, take the last row of logits,
# divide by the temperature, softmax, sample the next character, append it.

def generate(prompt, n, temperature=0.7):
    idx = encode(prompt)
    rng = np.random.default_rng()
    for _ in range(n):
        # TODO: probabilities for the next character, then sample one
        idx.append(0)
    return decode(idx)

cap_check(7, generate)
`,sol:String.raw`# Step 7 of 7 · Generate text
def generate(prompt, n, temperature=0.7):
    idx = encode(prompt)
    rng = np.random.default_rng()
    for _ in range(n):
        logits = ref.forward(idx[-CTX:])[-1] / temperature
        idx.append(int(rng.choice(len(VOCAB), p=softmax(logits))))
    return decode(idx)

cap_check(7, generate)
`,hints:['logits = ref.forward(idx[-CTX:])[-1] / temperature','idx.append(int(rng.choice(len(VOCAB), p=softmax(logits))))']}
];
let capReady=false;
async function capPy(){
  const p=await getPy();
  if(!capReady){
    const [w,src]=await Promise.all([fetch('data/gpt_weights.json').then(r=>r.text()),fetch('py/gpt_ref.py').then(r=>r.text())]);
    p.FS.writeFile('/home/pyodide/gpt_weights.json',w);p.FS.writeFile('/home/pyodide/gpt_ref.py',src);
    await p.runPythonAsync(CAP_PRE);capReady=true;
  }
  return p;
}
// called by the Python lab before running code that uses the capstone helpers
async function capBefore(code){if(/cap_check|gpt_ref|\bref\./.test(code))await capPy();}
window.capstoneStep=(step,ok,text)=>{
  if(!ok)return;
  S.cap=S.cap||{};S.cap[step]=1;act('gpt'+step);capRender();
  if(text)$('#capOut').textContent=text;
  toast(step===7?'Your own GPT just wrote text!':`Step ${step} passed.`);
  if(S.tab==='gpt')buildCap();
};
function capOpen(i,sol){
  loadSnip(0);$('#code').value=sol?CAP[i].sol:CAP[i].tmpl;S.code=$('#code').value;
  show('py');window.scrollTo({top:0,behavior:'smooth'});
  capPy().catch(()=>{});
  toast(sol?'Solution loaded. Press Run to check it.':'Fill in the TODO, then press Run.');
}
function capRender(){
  const c=S.cap||{};
  $('#capSteps').innerHTML=CAP.map((s,i)=>`<div class="step ${c[i+1]?'ok':''}"><b>${c[i+1]?'✓':i+1}</b><span>${esc(s.t)}</span><button data-o="${i}">${c[i+1]?'Open again':'Open in lab'}</button></div>`).join('');
}
$('#capSteps').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(b)capOpen(+b.dataset.o);});
$('#capRun').onclick=async()=>{
  const b=$('#capRun'),st=$('#capRunSt');b.disabled=true;st.textContent='Starting Python…';
  try{const p=await capPy();st.textContent='Generating…';
    const txt=await p.runPythonAsync('ref.generate("the cat ", 160, temperature=0.7)');
    $('#capOut').textContent=txt;st.textContent='Done. Every character came from the 28k-parameter model.';
    win('gpt','Cleared! Now rebuild it yourself in the Code tier.');
  }catch(e){st.textContent='Could not run: '+String(e.message||e).split('\n').pop();}
  b.disabled=false;
};
function buildCap(){
  if(!GL)return;clear();
  const c=S.cap||{},next=[1,2,3,4,5,6,7].find(s=>!c[s]);
  const parts=[['Sample next char',7],['Unembed → logits',6],['Final LayerNorm',2],['MLP',4],['LayerNorm',2],['Attention',3],['LayerNorm',2],['MLP',4],['LayerNorm',2],['Attention',3],['LayerNorm',2],['Token + position embedding',1]];
  parts.forEach(([n,s],i)=>{
    const y=3.9-i*.72,done=c[s],cur=s===next;
    const m=new T.Mesh(new T.BoxGeometry(4.6,.56,.5),mat(done?MINT:cur?CORAL:DIM,done||cur?.4:.12));m.position.set(0,y,0);root.add(m);
    const l=label(n,{h:.3,color:done||cur?P.onAccent:P.mute,weight:600});l.position.set(0,0,.27);m.add(l);
  });
  const b1=label('Block 2',{h:.3,color:P.mute});b1.position.set(3.2,3.9-4.5*.72,0);root.add(b1);
  const b2=label('Block 1',{h:.3,color:P.mute});b2.position.set(3.2,3.9-8.5*.72,0);root.add(b2);
  const tl=label('"the cat " → 27-character vocabulary',{h:.32,color:P.mute,mono:true});tl.position.set(0,-4.9,0);root.add(tl);
  view([0,0,13.5],[0,-.4,0],7);
}
function capScene(){capRender();buildCap();}
scenes.gpt=capScene;

HINTS.gpt=['Press "Run the finished GPT". The first run starts Python in your browser, which takes a few seconds.','The output is generated one character at a time by the 28k-parameter model.','Just press the button and wait for the text to appear.'];
SOLVE.gpt=()=>$('#capRun').click();
CAP.forEach((s,i)=>{SOLVE2['gpt'+(i+1)]=()=>{capOpen(i,true);setTimeout(()=>runPy(),300);};});

TIER.gpt={
 2:{text:'Rebuild the forward pass yourself. Each step opens a template in the Python lab with a TODO. Your function is checked against the reference implementation on test inputs, so you know exactly when it\'s right. Steps build on the reference versions of the earlier ones, so you can do them in any order.',
   tasks:CAP.map((s,i)=>A(`Step ${i+1}: ${s.t}. Press "Open in lab", fill in the TODO, and run it.`,'gpt'+(i+1),s.hints))},
 3:{text:String.raw`Count the parameters of this GPT: vocabulary $V = 27$, width $d = 32$, context 32, 2 blocks. Each block has a QKV projection ($d\times 3d$ + bias), an output projection ($d\times d$ + bias), an MLP ($d\times 4d$ + bias, $4d\times d$ + bias) and two LayerNorms ($2d$ each).`,
   tasks:[C(String.raw`How many parameters does the token embedding wte have ($V = 27$, $d = 32$)?`,864,.5,String.raw`$27 \times 32 = 864$.`,[String.raw`One row of $d$ numbers per vocabulary entry.`,'27 × 32.']),
          C(String.raw`How many parameters does one QKV projection have (weights $32\times96$ plus 96 biases)?`,3168,.5,String.raw`$32\cdot96 + 96 = 3072 + 96 = 3168$.`,['Weights plus biases.','3072 + 96.']),
          C('The model has 28,224 parameters stored as 32-bit floats (4 bytes). How many kilobytes is that (1 KB = 1,000 bytes)? (1 decimal)',112.9,.1,String.raw`$28224 \times 4 = 112{,}896$ bytes $\approx 112.9$ KB. GPT-4-class models are measured in terabytes.`,['Multiply by 4 bytes.','Then divide by 1,000.'])]}
};
