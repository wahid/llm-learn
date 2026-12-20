import json, math, random
import torch, torch.nn as nn, torch.nn.functional as F
random.seed(0); torch.manual_seed(0)
# --- corpus: simple templated sentences so a tiny model can learn them ---
subj = ["the cat", "the dog", "the model", "a robot", "the bird", "my friend", "the teacher", "a token"]
verb = ["sat on", "looked at", "jumped over", "learned from", "talked to", "ran past", "wrote about", "dreamed of"]
obj  = ["the mat", "the moon", "a book", "the river", "the garden", "a small box", "the old tree", "the next word"]
tail = ["", " today", " again", " at night", " in the rain", " with joy"]
lines = []
for _ in range(1400):
    lines.append(f"{random.choice(subj)} {random.choice(verb)} {random.choice(obj)}{random.choice(tail)}.")
text = "\n".join(lines) + "\n"
chars = sorted(set(text)); stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text])
V, D, H, L, CTX = len(chars), 32, 2, 2, 32
print("vocab", V, "chars", len(text))

class Block(nn.Module):
    def __init__(s):
        super().__init__()
        s.ln1, s.ln2 = nn.LayerNorm(D), nn.LayerNorm(D)
        s.qkv, s.proj = nn.Linear(D, 3 * D), nn.Linear(D, D)
        s.fc, s.out = nn.Linear(D, 4 * D), nn.Linear(4 * D, D)
    def forward(s, x):
        B, T, _ = x.shape
        q, k, v = s.qkv(s.ln1(x)).split(D, dim=2)
        q, k, v = [t.view(B, T, H, D // H).transpose(1, 2) for t in (q, k, v)]
        att = (q @ k.transpose(-2, -1)) / math.sqrt(D // H)
        att = att.masked_fill(torch.triu(torch.ones(T, T, dtype=torch.bool), 1), float("-inf")).softmax(-1)
        y = (att @ v).transpose(1, 2).reshape(B, T, D)
        x = x + s.proj(y)
        return x + s.out(F.gelu(s.fc(s.ln2(x)), approximate="tanh"))

class GPT(nn.Module):
    def __init__(s):
        super().__init__()
        s.wte, s.wpe = nn.Embedding(V, D), nn.Embedding(CTX, D)
        s.blocks = nn.ModuleList(Block() for _ in range(L))
        s.lnf, s.head = nn.LayerNorm(D), nn.Linear(D, V, bias=False)
    def forward(s, idx):
        T = idx.shape[1]
        x = s.wte(idx) + s.wpe(torch.arange(T))
        for b in s.blocks: x = b(x)
        return s.head(s.lnf(x))

m = GPT(); opt = torch.optim.AdamW(m.parameters(), lr=3e-3, weight_decay=0.01)
print("params", sum(p.numel() for p in m.parameters()))
for step in range(3000):
    ix = torch.randint(len(data) - CTX - 1, (64,))
    x = torch.stack([data[i:i + CTX] for i in ix]); y = torch.stack([data[i + 1:i + CTX + 1] for i in ix])
    loss = F.cross_entropy(m(x).view(-1, V), y.view(-1))
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 500 == 0 or step == 2999: print(step, round(loss.item(), 3))

# sample
m.eval(); idx = torch.tensor([[stoi[c] for c in "the cat "]])
with torch.no_grad():
    for _ in range(80):
        p = m(idx[:, -CTX:])[0, -1].div(0.7).softmax(-1)
        idx = torch.cat([idx, torch.multinomial(p, 1)[None]], 1)
print(repr("".join(chars[i] for i in idx[0])))

r = lambda t: [[round(v, 4) for v in row] for row in t.tolist()] if t.dim() == 2 else [round(v, 4) for v in t.tolist()]
W = {"vocab": "".join(chars), "n_layer": L, "n_head": H, "d": D, "ctx": CTX,
     "wte": r(m.wte.weight), "wpe": r(m.wpe.weight), "lnf_g": r(m.lnf.weight), "lnf_b": r(m.lnf.bias),
     "head_w": r(m.head.weight.T), "layers": []}
for b in m.blocks:
    W["layers"].append({"ln1_g": r(b.ln1.weight), "ln1_b": r(b.ln1.bias), "qkv_w": r(b.qkv.weight.T), "qkv_b": r(b.qkv.bias),
        "proj_w": r(b.proj.weight.T), "proj_b": r(b.proj.bias), "ln2_g": r(b.ln2.weight), "ln2_b": r(b.ln2.bias),
        "fc_w": r(b.fc.weight.T), "fc_b": r(b.fc.bias), "out_w": r(b.out.weight.T), "out_b": r(b.out.bias)})
json.dump(W, open("gpt_weights.json", "w"), separators=(",", ":"))
# reference logits for checking the numpy version
with torch.no_grad():
    test = torch.tensor([[stoi[c] for c in "the dog ran"]])
    json.dump({"prompt": "the dog ran", "logits_last": [round(v, 4) for v in m(test)[0, -1].tolist()]}, open("ref.json", "w"))
