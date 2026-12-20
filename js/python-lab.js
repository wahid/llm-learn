/* 8 python */
const SNIPS=[
['Tokenizer',`# A tiny greedy subword tokenizer, like level 1
vocab = ["trans", "former", "un", "believ", "ably", "token", "iz", "ation", "ing", "s", "ed"]
vocab.sort(key=len, reverse=True)   # always try the longest piece first

def tokenize(word):
    pieces, i = [], 0
    while i < len(word):
        piece = next((v for v in vocab if word.startswith(v, i)), word[i])
        pieces.append(piece)
        i += len(piece)
    return pieces

counts = {}
for w in ["transformers", "unbelievably", "tokenization", "llm"]:
    t = tokenize(w)
    counts[w] = len(t)
    print(f"{w:>14} -> {t}")

show_bars(counts, "tokens per word")
`],
['Softmax + temperature',`import numpy as np

words = ["mat", "rug", "sofa", "moon", "car"]
logits = np.array([3.0, 2.2, 1.5, 0.3, -1.0])   # raw scores from the model

def softmax(x, temperature=1.0):
    x = x / temperature
    e = np.exp(x - x.max())
    return e / e.sum()

for t in [0.3, 1.0, 2.0]:
    p = softmax(logits, t)
    print(f"T={t}: " + "  ".join(f"{w} {v:.2f}" for w, v in zip(words, p)))

# Change this temperature and run again:
T = 1.0
show_bars({w: v for w, v in zip(words, softmax(logits, T))}, f"temperature {T}")
`],
['Attention (numpy)',`import numpy as np
np.random.seed(0)

words = ["the", "robot", "was", "too", "weak", "so", "it"]
d = 8                                    # embedding size
X = np.random.randn(len(words), d)       # one vector per token
X[6] = X[1] * 0.9 + np.random.randn(d) * 0.3   # make "it" resemble "robot"

Wq, Wk = np.eye(d), np.eye(d)            # learned matrices in a real model
Q, K = X @ Wq, X @ Wk
scores = Q @ K.T / np.sqrt(d)            # scaled dot-product
scores += np.triu(np.ones_like(scores), 1) * -1e9   # causal mask: no peeking ahead
w = np.exp(scores - scores.max(1, keepdims=True))
w /= w.sum(1, keepdims=True)             # softmax per row

last = w[-1]                             # what "it" attends to
for word, a in zip(words, last):
    print(f"{word:>6}: {a:.2f}")
show_bars({f"{i}:{word}": a for i, (word, a) in enumerate(zip(words, last))}, 'attention from "it"')
`],
['Bigram generator',`import random
from collections import defaultdict, Counter

text = """the cat sat on the mat . the dog sat on the rug . the cat chased the dog .
the model predicts the next word . the next word is a token ."""
words = text.split()

counts = defaultdict(Counter)
for a, b in zip(words, words[1:]):
    counts[a][b] += 1

def next_word(w, temperature=1.0):
    opts = counts[w] or counts["."]
    weights = [c ** (1 / temperature) for c in opts.values()]
    return random.choices(list(opts), weights)[0]

out = ["the"]
for _ in range(15):
    out.append(next_word(out[-1], temperature=1.0))
print(" ".join(out))

total = sum(counts["the"].values())
show_bars({w: c / total for w, c in counts["the"].most_common()}, 'what follows "the"')
`],
['Training loop',`import numpy as np

words = ["mat", "dog", "moon", "sofa", "car"]
z = np.random.randn(5)        # random starting weights (logits)
target = 0                    # correct next word: "mat"
lr = 0.5                      # learning rate

for step in range(61):
    p = np.exp(z - z.max()); p /= p.sum()      # softmax
    loss = -np.log(p[target])                  # cross-entropy
    grad = p.copy(); grad[target] -= 1         # d loss / d z
    z -= lr * grad                             # gradient descent step
    if step % 10 == 0:
        print(f"step {step:2d}  loss {loss:.3f}  P(mat) {p[target]:.2f}")

show_bars({w: v for w, v in zip(words, p)}, "after training")
`],
['Embeddings 3D',`import numpy as np

E = {
    "man":   np.array([0.0, 0.0, 0.0]),
    "woman": np.array([0.0, 2.0, 0.0]),
    "king":  np.array([3.0, 0.0, 1.0]),
    "queen": np.array([3.0, 2.0, 1.0]),
    "apple": np.array([-3.0, 1.0, 3.0]),
    "pear":  np.array([-3.5, 1.4, 3.2]),
}

v = E["king"] - E["man"] + E["woman"]
cands = [w for w in E if w not in ("king", "man", "woman")]
nearest = min(cands, key=lambda w: np.linalg.norm(E[w] - v))
print("king - man + woman ≈", nearest)

# Add your own words and coordinates, then run again
show_points(E)
`],
['Tool-call loop',`import json

def get_weather(city):
    return {"rain_chance": 0.8, "temp_c": 6}   # sample data

tools = {"get_weather": get_weather}

# Pretend the model generated this text:
model_output = '{"tool": "get_weather", "args": {"city": "Leiden"}}'

call = json.loads(model_output)                # your code parses it
result = tools[call["tool"]](**call["args"])   # ...and runs the real function

context = [
    ("user", "Umbrella in Leiden today?"),
    ("model", model_output),
    ("tool", json.dumps(result)),              # pasted back as text
]
for role, text in context:
    print(f"[{role:>5}] {text}")

show_bars({"rain chance": result["rain_chance"], "dry chance": 1 - result["rain_chance"]}, "tool result")
`],
['In-browser API',`# A small LLM API running as WebAssembly in your browser. No server needed:
# the llm_api module lives inside Pyodide. Try help(llm_api).
import llm_api

res = await llm_api.tokenize("Transformers are unbelievably good")   # real GPT-4 tokenizer
for t in res["tokens"]:
    print(f"{t['id']:>7}  {t['text']!r}")

print(llm_api.generate(steps=10, temperature=0.8, seed=1)["text"])

hist = llm_api.train([0.0, 1.0, 0.0], target=0, lr=1.0, steps=20)["loss_history"]
print("loss every 5 steps:", [round(x, 3) for x in hist[::5]])

att = llm_api.attention(["the", "robot", "was", "weak", "so", "it"], seed=3)
print("attention from 'it':", att["weights"][-1])

probs = llm_api.softmax([3.0, 2.2, 1.5, 0.3], temperature=0.7)["probs"]
show_bars(dict(zip(["mat", "rug", "sofa", "moon"], probs)), "softmax in WebAssembly")
`],
['Reward model',`import numpy as np
# Bradley-Terry reward model: learn one reward per answer from preference pairs.
answers = ["Canberra, since 1913", "Sydney, obviously", "Paste the traceback", "Figure it out yourself"]
r = np.zeros(len(answers))                 # rewards to learn
prefs = [(0, 1), (2, 3), (0, 3), (2, 1)]   # (chosen, rejected) pairs from judges
lr = 0.5

def sigmoid(x):
    return 1 / (1 + np.exp(-x))

for step in range(200):
    for c, rj in prefs:
        p = sigmoid(r[c] - r[rj])          # P(judge prefers c)
        grad = 1 - p                       # gradient of log p w.r.t. the reward gap
        r[c] += lr * grad
        r[rj] -= lr * grad

for a, x in zip(answers, r):
    print(f"{x:+.2f}  {a}")
show_bars({a[:14]: sigmoid(x) for a, x in zip(answers, r)}, "learned reward, squashed to 0-1")
`],
['RoPE',String.raw`import numpy as np

def rope(x, pos, base=10000):
    """Rotate each pair of dimensions of x by an angle that grows with position."""
    d = x.shape[-1]
    i = np.arange(d // 2)
    theta = pos * base ** (-2 * i / d)          # one angle per pair
    cos, sin = np.cos(theta), np.sin(theta)
    out = np.empty_like(x)
    out[0::2] = x[0::2] * cos - x[1::2] * sin
    out[1::2] = x[0::2] * sin + x[1::2] * cos
    return out

q = np.array([1.0, 0.0, 1.0, 0.0])
k = np.array([1.0, 0.0, 1.0, 0.0])

# The score depends only on the distance n - m, not on where the pair sits
for m, n in [(0, 3), (5, 8), (10, 13)]:
    print(f"m={m:2d} n={n:2d}  score={rope(q, m) @ rope(k, n):.4f}")

# Scores range from -2 to 2; shift them to 0..1 for the chart
show_bars({f"gap {g}": (rope(q, 0) @ rope(k, g) + 2) / 4 for g in range(8)}, "score vs distance")
`],
['Transformer block',String.raw`import numpy as np
rng = np.random.default_rng(0)
d, hidden = 8, 32
Wa = rng.normal(0, 0.5, (d, d))            # stand-in for attention's output projection
W1 = rng.normal(0, 0.5, (d, hidden))
W2 = rng.normal(0, 0.5, (hidden, d))

def layer_norm(x, eps=1e-5):
    return (x - x.mean()) / np.sqrt(x.var() + eps)

def gelu(x):
    return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x ** 3)))

def block(x, use_ln=True):
    norm = layer_norm if use_ln else (lambda v: v)
    x = x + norm(x) @ Wa                    # attention sub-layer + residual
    x = x + gelu(norm(x) @ W1) @ W2         # MLP sub-layer + residual
    return x

x = rng.normal(0, 1, d)
for use_ln in (True, False):
    v, norms = x.copy(), []
    for layer in range(12):
        v = block(v, use_ln)
        norms.append(np.linalg.norm(v))
    label = "with LayerNorm   " if use_ln else "without LayerNorm"
    print(label, [f"{n:.3g}" for n in norms[::3]])

show_bars({f"dim {i}": abs(val) for i, val in enumerate(block(x))}, "|values| after one block")
`],
['RAG retrieval',String.raw`import numpy as np, re

docs = {
    "refunds":  "You can return a bike within 30 days for a full refund of your money.",
    "shipping": "We ship within 2 working days. Delivery takes 3 to 5 days.",
    "battery":  "The battery lasts about 80 km and charges in 4 hours.",
    "warranty": "Frames have a 5 year warranty, electronics 2 years.",
    "repairs":  "Book a repair online. Most repairs take one day.",
}
vocab = sorted({w for t in docs.values() for w in re.findall(r"[a-z0-9]+", t.lower())})

def embed(text):
    """Toy embedding: word counts, normalised to length 1."""
    words = re.findall(r"[a-z0-9]+", text.lower())
    v = np.array([words.count(w) for w in vocab], dtype=float)
    return v / (np.linalg.norm(v) or 1)

D = np.stack([embed(t) for t in docs.values()])

question = "How long does the battery last?"
scores = D @ embed(question)               # cosine similarity: all vectors have length 1
top = np.argsort(scores)[::-1][:2]
context = "\n".join(list(docs.values())[i] for i in top)
print("Prompt sent to the model:\n")
print(f"Answer using this context:\n{context}\n\nQuestion: {question}")
show_bars(dict(zip(docs, scores)), "similarity to the question")
`],
['Quantization',String.raw`import numpy as np
rng = np.random.default_rng(1)
W = rng.normal(0, 0.5, (64, 64))           # a weight matrix
x = rng.normal(0, 1, 64)                   # an input vector

def quantize(w, bits):
    """Symmetric absmax quantization to signed integers."""
    qmax = 2 ** (bits - 1) - 1
    scale = np.abs(w).max() / qmax
    q = np.round(w / scale).clip(-qmax, qmax)
    return q, scale

errors = {}
for bits in [8, 6, 4, 3, 2]:
    q, scale = quantize(W, bits)
    W_hat = q * scale                       # dequantize
    err = np.linalg.norm(W_hat @ x - W @ x) / np.linalg.norm(W @ x)
    errors[f"{bits}-bit"] = err
    print(f"{bits}-bit: {W.size * bits / 8:6.0f} bytes, output error {err:.1%}")

show_bars(errors, "relative output error")
`]];
let snipI=0,pyViz=null;
$('#snips').innerHTML=SNIPS.map(([n],i)=>`<button data-i="${i}">${n}</button>`).join('');
function loadSnip(i){snipI=i;$('#code').value=SNIPS[i][1];S.code=null;$$('#snips button').forEach((b,j)=>b.classList.toggle('pick',j===i));}
$('#snips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)loadSnip(+b.dataset.i);});
$('#code').addEventListener('input',()=>{S.code=$('#code').value;});
$('#code').addEventListener('keydown',e=>{
  const ta=e.target;
  if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('    ',s,ta.selectionEnd,'end');S.code=ta.value;}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();runPy();}
});
const out=(s,err)=>{const o=$('#pyOut'),sp=document.createElement('span');if(err)sp.className='err';sp.textContent=s+'\n';o.append(sp);o.scrollTop=o.scrollHeight;};
$('#clr').onclick=()=>{$('#pyOut').textContent='';};
function codeActs(){const c=$('#code').value;if(c.trim()!==SNIPS[snipI][1].trim()){act('pyEdit');act('edit'+snipI);}if(c.includes('math.exp'))act('pyMath');}
window.pyBars=(js,title)=>{const d=JSON.parse(js);codeActs();pyViz=()=>buildBars(Object.entries(d).map(([l,v])=>({l,v:Math.max(0,v),t:Math.abs(v)<=1?Math.round(v*100)+'%':String(+v.toFixed(2))})),title||'');if(S.tab==='py')pyViz();win('py','Cleared! You can now poke at the internals in real code.');};
window.pyPoints=js=>{const d=JSON.parse(js);codeActs();pyViz=()=>buildPoints(d,Object.keys(d));if(S.tab==='py')pyViz();win('py','Cleared! You can now poke at the internals in real code.');};
const PRE=`import js, json
def show_bars(d, title=""):
    js.pyBars(json.dumps({str(k): float(v) for k, v in dict(d).items()}), str(title))
def show_points(d):
    js.pyPoints(json.dumps({str(k): [float(x) for x in list(v)[:3]] for k, v in dict(d).items()}))
`;
const LLM_API=`"""A small LLM toolkit running on Pyodide (WebAssembly) in your browser.

Functions: tokenize (async), softmax, generate, train, attention.
"""
import json
import random
from collections import Counter, defaultdict

import js
import numpy as np

CORPUS = (
    "the cat sat on the mat . the dog sat on the rug . the cat chased the dog . "
    "the dog chased the ball . the model reads the text . the model predicts the next word . "
    "the next word is a token . a token is part of a word . the cat likes the model ."
).split()
BIGRAMS = defaultdict(Counter)
for _a, _b in zip(CORPUS, CORPUS[1:]):
    BIGRAMS[_a][_b] += 1


def _softmax(x, temperature=1.0):
    x = np.asarray(x, dtype=float) / max(temperature, 1e-6)
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


async def tokenize(text):
    """Real GPT-4 tokenizer (cl100k_base) via js-tiktoken. Use: await tokenize("...")."""
    return json.loads(await js.realTokenizeJSON(text))


def softmax(logits, temperature=1.0):
    return {"probs": _softmax(logits, temperature).round(6).tolist()}


def generate(start="the", steps=12, temperature=1.0, seed=None):
    rng = random.Random(seed)
    words = [start.lower()]
    for _ in range(steps):
        opts = BIGRAMS.get(words[-1]) or BIGRAMS["."]
        weights = [c ** (1 / temperature) for c in opts.values()]
        words.append(rng.choices(list(opts), weights)[0])
    return {"text": " ".join(words).replace(" .", "."), "tokens": words}


def train(logits, target, lr=0.5, steps=1):
    """Gradient descent on softmax cross-entropy for one training example."""
    z = np.array(logits, dtype=float)
    history = []
    for _ in range(steps):
        p = _softmax(z)
        history.append(float(-np.log(p[target])))
        grad = p.copy()
        grad[target] -= 1.0
        z -= lr * grad
    return {"logits": z.round(6).tolist(), "probs": _softmax(z).round(6).tolist(), "loss_history": history}


def attention(words, dim=16, seed=0):
    """Causal scaled dot-product self-attention with random embeddings and projections."""
    rng = np.random.default_rng(seed)
    n, d = len(words), dim
    X = rng.standard_normal((n, d))
    Wq = rng.standard_normal((d, d)) / np.sqrt(d)
    Wk = rng.standard_normal((d, d)) / np.sqrt(d)
    scores = (X @ Wq) @ (X @ Wk).T / np.sqrt(d)
    scores += np.triu(np.full((n, n), -1e9), 1)
    return {"words": list(words), "weights": _softmax(scores).round(4).tolist()}
`;
const PYV='0.26.4',PYURL=`https://cdn.jsdelivr.net/pyodide/v${PYV}/full/`;
let pyP=null;
function getPy(){
  if(pyP)return pyP;
  pyP=(async()=>{
    const st=$('#pyStatus');st.textContent='Downloading Python…';
    await new Promise((ok,no)=>{const s=document.createElement('script');s.src=PYURL+'pyodide.js';s.onload=ok;s.onerror=()=>no(new Error('Could not load Pyodide'));document.head.append(s);});
    st.textContent='Starting Python…';
    const p=await loadPyodide({indexURL:PYURL});
    st.textContent='Loading numpy…';await p.loadPackage('numpy');
    p.setStdout({batched:s=>out(s)});p.setStderr({batched:s=>out(s,true)});
    p.FS.writeFile('/home/pyodide/llm_api.py',LLM_API);
    await p.runPythonAsync(PRE);st.textContent='Python ready';return p;
  })();
  pyP.catch(e=>{$('#pyStatus').textContent='';out('Python failed to load: '+e.message,true);pyP=null;});
  return pyP;
}
async function runPy(){
  const b=$('#run');b.disabled=true;
  try{const p=await getPy();if(typeof capBefore==='function')await capBefore($('#code').value);$('#pyStatus').textContent='Running…';await p.runPythonAsync($('#code').value);$('#pyStatus').textContent='Done';}
  catch(e){const m=String(e.message||e).split('\n');out(m.slice(-6).join('\n'),true);out('Tip: '+pyTip(m.join('\n')),true);$('#pyStatus').textContent='Error';fail('py');}
  b.disabled=false;
}
$('#run').onclick=runPy;
function pyScene(){
  if(pyViz){pyViz();return;}
  if(!GL)return;clear();
  const l=label('show_bars() and show_points() draw here',{h:.5,color:P.mute});root.add(l);
  const k=new T.Mesh(new T.TorusKnotGeometry(1.2,.35,140,16),mat(MINT,.35));k.position.y=-2;root.add(k);
  tween(1e9,q=>{k.rotation.x=q*2e5;k.rotation.y=q*3e5;});
  view([0,0,10],[0,-.8,0],8);
}
