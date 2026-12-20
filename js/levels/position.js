/* Level: Position (rotary position embeddings, RoPE) */
addLevel({id:'pos',name:'Position',after:'emb',html:`
<section class="lv" id="pos" hidden>
  <div class="card">
    <h2>Position: where is each word?</h2>
    <p>Attention on its own treats the input like a bag of words: "dog bites man" and "man bites dog" would look the same. So models mix in <b>position</b>. Modern models use <b>RoPE</b>: before attention, each query and key vector is <b>rotated</b> by an angle that grows with its position.</p>
    <p>The trick: when two rotated vectors are compared, only the <b>difference</b> in their angles matters. So the attention score depends on how far apart two words are, not on where they sit in the text.</p>
    <p class="real">Real models rotate hundreds of pairs of dimensions, each at its own speed: fast pairs track nearby words, slow pairs track long distances.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <label for="posM">Query word at position <b id="posMv" style="color:var(--hl)">0</b></label>
    <input type="range" id="posM" min="0" max="15" step="1" value="0">
    <label for="posN">Key word at position <b id="posNv" style="color:var(--accent)">2</b></label>
    <input type="range" id="posN" min="0" max="15" step="1" value="2">
    <div id="posStat" class="note"></div>
    <div class="goal" id="posGoal">Challenge: find 3 different position pairs that are exactly 3 apart, and watch the score stay the same.</div>
    <div class="foot"><button class="pyjump" data-s="9">Try it in Python</button><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

const ROPE_TH=[1.0,0.35,0.1];
const posSeen=new Set();
const ropeScore=(m,n)=>ROPE_TH.reduce((s,t)=>s+Math.cos((n-m)*t),0);
function buildRope(m,n){
  if(!GL)return;clear();
  ROPE_TH.forEach((th,i)=>{
    const cx=(i-1)*4.2,R=1.6,g=new T.Group();g.position.set(cx,.4,0);root.add(g);
    const ring=new T.Mesh(new T.TorusGeometry(R,.025,8,96),new T.MeshBasicMaterial({color:P.n.dim}));g.add(ring);
    for(let p=0;p<16;p++){const a=p*th,d=new T.Mesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:P.n.dim}));d.position.set(R*Math.cos(a),R*Math.sin(a),0);g.add(d);}
    const arrow=(ang,col)=>{const a=new T.ArrowHelper(new T.Vector3(Math.cos(ang),Math.sin(ang),0),new T.Vector3(0,0,0),R,col,.38,.24);g.add(a);return a;};
    arrow(m*th,CORAL);arrow(n*th,MINT);
    const s=Math.cos((n-m)*th);
    const l=label(`pair ${i+1} · θ = ${th}`,{h:.34,color:P.mute});l.position.set(0,-2.25,0);g.add(l);
    const sl=label(`cos = ${s.toFixed(2)}`,{h:.38,color:P.ink,mono:true});sl.position.set(0,2.2,0);g.add(sl);
  });
  const t=label(`score = Σ cos((n − m)·θ) = ${ropeScore(m,n).toFixed(3)}`,{h:.5,color:P.ink,weight:700});t.position.set(0,3.6,0);root.add(t);
  view([0,1,13],[0,.6,0],13.5);
}
let posRAF=0;
function posScene(){
  const m=+$('#posM').value,n=+$('#posN').value;
  $('#posMv').textContent=m;$('#posNv').textContent=n;
  $('#posStat').innerHTML=`Distance n − m = <b>${n-m}</b> · score <b>${ropeScore(m,n).toFixed(3)}</b>`;
  cancelAnimationFrame(posRAF);posRAF=requestAnimationFrame(()=>buildRope(m,n));
}
function posInput(){
  const m=+$('#posM').value,n=+$('#posN').value;
  posScene();
  if(n-m===3){const had=posSeen.size;posSeen.add(m);if(posSeen.size>had&&posSeen.size<3)toast(`Gap 3 found (${posSeen.size}/3). Same score: ${ropeScore(m,n).toFixed(3)}`);}
  if(posSeen.size>=3)win('pos','Cleared! Same distance, same score, wherever the words are.');
  else goal('pos',`Challenge: find 3 different position pairs that are exactly 3 apart (${posSeen.size}/3).`);
}
$('#posM').addEventListener('input',posInput);$('#posN').addEventListener('input',posInput);
scenes.pos=posScene;

HINTS.pos=['Move both sliders. The score only changes when the distance between them changes.','Set the key slider exactly 3 higher than the query slider, for example query 0 and key 3.','Try (0, 3), then (5, 8), then (10, 13). The score stays the same each time.'];
SOLVE.pos=()=>{const pairs=[[0,3],[5,8],[10,13]];let k=0;const t=setInterval(()=>{const [m,n]=pairs[k];$('#posM').value=m;$('#posN').value=n;posInput();if(++k>=3)clearInterval(t);},700);};

TIER.pos={
 2:{text:'RoPE in numpy. Each pair of dimensions is a 2D point that gets rotated. The angle is position × θ, and θ shrinks for later pairs, so they turn more slowly.',
   code:`def rope(x, pos, base=10000):
    d = x.shape[-1]
    i = np.arange(d // 2)
    theta = pos * base ** (-2 * i / d)       # one angle per pair
    cos, sin = np.cos(theta), np.sin(theta)
    out = np.empty_like(x)
    out[0::2] = x[0::2] * cos - x[1::2] * sin
    out[1::2] = x[0::2] * sin + x[1::2] * cos
    return out

score = rope(q, m) @ rope(k, n)             # used inside attention`,
   tasks:[Q('Why does RoPE work on pairs of dimensions?',['A rotation needs two coordinates, so each pair is one 2D plane to rotate in','To halve the size of the model','Because the odd dimensions are unused'],'Rotating by an angle is a 2D operation: (x, y) → (x cos − y sin, x sin + y cos).','Look at which two slices get mixed together.'),
          Q('rope(q, m) @ rope(k, n) depends on…',['Only n − m, the distance between the tokens','Only m, the query\'s position','Where the sentence sits in the document'],'Rotating both by their own angle and comparing leaves only the angle between them, which is (n − m)·θ.','What did the score do on the 3D rings when you moved both sliders together?'),
          A('Open the RoPE script, change the base, and run it.','edit9',['Press "Try it in Python" below to open the RoPE script.','Change base=10000 to base=100, then press Run. The scores change faster with distance.'])]},
 3:{text:String.raw`A 2D rotation is $R(\theta)=\begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$, and rotations compose: $R(a)^\top R(b) = R(b-a)$. So $(R_m q)^\top (R_n k) = q^\top R_{n-m}\,k$: the score only sees the relative position $n-m$. Pair $i$ turns at $\theta_i = \text{base}^{-2i/d}$.`,
   tasks:[C('Rotate the vector [1, 0] by 90°. What is its new second (y) coordinate?',1,.005,String.raw`$R(90°)\,[1,0]^\top = [\cos 90°, \sin 90°] = [0, 1]$.`,[String.raw`The new vector is $[\cos\theta, \sin\theta]$.`,String.raw`$\sin 90° = 1$.`]),
          C(String.raw`With base 10000 and $d = 4$, what is $\theta_1 = 10000^{-2\cdot1/4}$?`,.01,.0005,String.raw`$10000^{-0.5} = 1/\sqrt{10000} = 1/100 = 0.01$.`,[String.raw`The exponent is $-2/4 = -0.5$.`,String.raw`$x^{-0.5} = 1/\sqrt{x}$.`]),
          C(String.raw`$q = k = [1, 0]$, $\theta = \pi/4$ per position, $m = 1$, $n = 3$. What is the score $(R_m q)\cdot(R_n k)$?`,0,.005,String.raw`Only the gap matters: $(3-1)\cdot\pi/4 = \pi/2$, and $\cos(\pi/2) = 0$. The vectors end up perpendicular.`,[String.raw`The score is $\cos((n-m)\theta)$ for these unit vectors.`,String.raw`$(n-m)\theta = 2\cdot\pi/4$.`])]}
};
