"""Reference numpy implementation of the tiny character-level GPT used in the capstone."""
import json
import numpy as np

W = json.load(open("gpt_weights.json"))
VOCAB = W["vocab"]
D, H, CTX = W["d"], W["n_head"], W["ctx"]
A = lambda x: np.array(x, dtype=np.float64)
wte, wpe = A(W["wte"]), A(W["wpe"])
lnf_g, lnf_b, head_w = A(W["lnf_g"]), A(W["lnf_b"]), A(W["head_w"])
LAYERS = [{k: A(v) for k, v in layer.items()} for layer in W["layers"]]
stoi = {c: i for i, c in enumerate(VOCAB)}


def encode(s):
    return [stoi[c] for c in s if c in stoi]


def decode(ids):
    return "".join(VOCAB[i] for i in ids)


def embed(idx):
    return wte[idx] + wpe[np.arange(len(idx))]


def layer_norm(x, g, b, eps=1e-5):
    mu = x.mean(-1, keepdims=True)
    var = x.var(-1, keepdims=True)
    return (x - mu) / np.sqrt(var + eps) * g + b


def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def attention(x, p):
    T = x.shape[0]
    qkv = x @ p["qkv_w"] + p["qkv_b"]
    q, k, v = np.split(qkv, 3, axis=-1)
    hd = D // H
    out = []
    for h in range(H):
        s = slice(h * hd, (h + 1) * hd)
        scores = q[:, s] @ k[:, s].T / np.sqrt(hd)
        scores = scores + np.triu(np.full((T, T), -1e9), 1)
        out.append(softmax(scores) @ v[:, s])
    return np.concatenate(out, -1) @ p["proj_w"] + p["proj_b"]


def gelu(x):
    return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x ** 3)))


def mlp(x, p):
    return gelu(x @ p["fc_w"] + p["fc_b"]) @ p["out_w"] + p["out_b"]


def block(x, p):
    x = x + attention(layer_norm(x, p["ln1_g"], p["ln1_b"]), p)
    return x + mlp(layer_norm(x, p["ln2_g"], p["ln2_b"]), p)


def forward(idx):
    x = embed(idx)
    for p in LAYERS:
        x = block(x, p)
    return layer_norm(x, lnf_g, lnf_b) @ head_w


def generate(prompt, n=60, temperature=0.7, seed=None):
    rng = np.random.default_rng(seed)
    idx = encode(prompt)
    for _ in range(n):
        logits = forward(idx[-CTX:])[-1] / temperature
        idx.append(int(rng.choice(len(VOCAB), p=softmax(logits))))
    return decode(idx)
