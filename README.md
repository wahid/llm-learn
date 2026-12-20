# Inside an LLM

[![Tests](https://github.com/wahid/llm-learn/actions/workflows/test.yml/badge.svg)](https://github.com/wahid/llm-learn/actions/workflows/test.yml)

An interactive 3D course that teaches how large language models work, from tokens to building a GPT yourself. Every level has three tiers (concepts, code, math), and the course ends with a real model running in your browser and a final exam.

**Play it:** https://wahid.github.io/llm-learn/

![Inside an LLM](og.png)

## Levels

| # | Level | You learn | You do |
|---|---|---|---|
| 1 | Tokens | Tokenization, BPE, why tokens drive cost | Split text into 3D blocks, try the real GPT-4 tokenizer |
| 2 | Embeddings | Vectors, cosine similarity, contextual meaning | Do word math (king − man + woman) in 3D |
| 3 | Position | RoPE, relative position | Rotate query and key vectors on frequency rings |
| 4 | Attention | Query/Key/Value, causal masking, KV cache | Find what "it" refers to, follow the attention beams |
| 5 | Inside a block | Residual stream, LayerNorm, MLP | Push a vector through 3 blocks, with and without LayerNorm |
| 6 | Next token | Softmax, temperature, top-p, speculative decoding | Generate text token by token |
| 7 | Training | Gradient descent, learning rates, backprop, scaling laws | Roll a ball down a real loss landscape |
| 8 | Feedback | RLHF, reward models, KL penalty, reward hacking | Judge answers and shape the model's habits |
| 9 | Tools | Tool calls, MCP, agents, prompt injection | Step through a tool-call loop |
| 10 | RAG | Retrieval, embeddings search, recall@k | Search documents with a real embedding model |
| 11 | Efficiency | Quantization, LoRA, mixture of experts | Fit a 7B model in 4 GB, pick a LoRA rank, route tokens |
| 12 | Real model | How a production model runs | Run DistilGPT-2 in your browser and see its predictions |
| 13 | Python lab | All of the above, in code | Edit and run numpy scripts that draw in 3D |
| 14 | Build a GPT | The full forward pass | Implement a trained 28k-parameter GPT in 7 checked steps |
| 15 | Final exam | Everything | 8 questions per tier, with a shareable completion card |

**Three tiers per level**
- **Basics:** the concept, with a hands-on 3D scene and a challenge.
- **Code:** the real implementation, with code questions and edit-and-run tasks in the Python lab.
- **Math:** the formulas (rendered with KaTeX) and calculations you work out yourself.

**Built for learning:** every answer, right or wrong, shows the correct answer and why. Hints unlock step by step, "Show me" demonstrates a challenge, there's a hover glossary of 32 terms, and the interface switches between English and Dutch.

## How it works

Everything runs in the browser. There is no server and no build step, so the whole site is static and runs on GitHub Pages.

| Part | Technology |
|---|---|
| 3D scenes | [three.js](https://threejs.org/) r128 |
| Python lab and capstone | [Pyodide](https://pyodide.org/): CPython and numpy compiled to WebAssembly |
| Real models | [Transformers.js](https://huggingface.co/docs/transformers.js) with ONNX Runtime Web: DistilGPT-2 (85 MB) and all-MiniLM-L6-v2 (23 MB), downloaded once and cached |
| Real tokenizer | [js-tiktoken](https://github.com/dqbd/tiktoken) (GPT-4 `cl100k_base`) |
| Math | [KaTeX](https://katex.org/) |
| Offline | Web app manifest and a service worker that caches the app and its libraries |
| Tests | [Playwright](https://playwright.dev/) end-to-end tests, run by GitHub Actions on every push |

### The capstone model

`data/gpt_weights.json` is a real character-level GPT (2 blocks, 2 heads, width 32, 28,224 parameters) trained with PyTorch on simple templated sentences. `py/train_tiny_gpt.py` is the training script, and `py/gpt_ref.py` is the numpy reference implementation that the capstone checks your code against. It matches PyTorch's output to within 0.001.

## Project structure

```
llm-learn/
├── index.html              page markup and the static lessons
├── css/style.css           design tokens, light and dark mode
├── js/
│   ├── core.js             state, registries, addLevel()
│   ├── engine3d.js         three.js scene, labels, shared scenes, theme palette
│   ├── game.js             outline, navigation, progress
│   ├── levels/*.js         one file per level: lesson, 3D scene, challenge, hints, tiers
│   ├── python-lab.js       Pyodide runner and scripts
│   ├── hints.js, tiers.js  hints, Show me, tier questions and answer feedback
│   ├── glossary.js, i18n.js, share.js
│   └── boot.js             start-up and service worker registration
├── data/gpt_weights.json   capstone model weights
├── py/                     capstone reference code and training script
├── tests/game.spec.js      end-to-end tests
├── sw.js, manifest.webmanifest, icons/, og.png
└── .github/workflows/test.yml
```

Adding a level means adding one file in `js/levels/` that calls `addLevel()` and registers its scene, hints and tiers, plus a `<script>` tag in `index.html`.

## Run locally

```bash
git clone https://github.com/wahid/llm-learn.git
cd llm-learn
python -m http.server 8000
# open http://localhost:8000
```

### Tests

```bash
npm install
npx playwright install chromium
npm test              # all tests, including the Python ones (about 1 minute)
npm run test:fast     # skip the tests that start Python
```

## GitHub Pages

The site deploys from the `main` branch root: **Settings → Pages → Build and deployment**, Source **Deploy from a branch**, branch **main** / **(root)**. Every push to `main` redeploys within a minute or two, and the Tests workflow runs on the same push.
