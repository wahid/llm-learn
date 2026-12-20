/* Level: RAG (retrieval-augmented generation) with a real in-browser embedding model */
addLevel({id:'rag',name:'RAG',after:'agent',html:`
<section class="lv" id="rag" hidden>
  <div class="card">
    <h2>RAG: give the model your documents</h2>
    <p>A model only knows what was in its training data. To answer questions about <i>your</i> documents, apps use <b>retrieval-augmented generation</b>. Every document is turned into an embedding once. At question time the question is embedded too, the closest documents are found by <b>cosine similarity</b>, and they're pasted into the prompt.</p>
    <p>This level runs a real embedding model, <b>all-MiniLM-L6-v2</b>, in your browser. The 3D view shows the documents in its 384-dimensional space, flattened to 3D.</p>
    <p class="real">Real systems store millions of chunks in a vector database and search them in milliseconds. Same idea, bigger index.</p>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <div class="row"><button id="ragLoad">Load the real embedding model (23 MB)</button></div>
    <div><div class="note" id="ragModel">Using a simple word-count embedding until the real model is loaded.</div><div class="prog2" style="margin-top:6px"><i></i></div></div>
    <div class="row" style="flex-wrap:nowrap"><input type="text" id="ragQ" value="How long does the battery last?" aria-label="Your question"><button class="pri" id="ragGo">Search</button></div>
    <div class="chips" id="ragEx"></div>
    <div id="ragRes" class="note"></div>
    <div><div class="note" style="margin-bottom:6px">The prompt the model would receive:</div><pre class="code" id="ragPrompt" style="margin:0;white-space:pre-wrap"></pre></div>
    <div class="goal" id="ragGoal">Challenge: ask questions that make 3 different documents come out on top.</div>
    <div class="foot"><button class="pyjump" data-s="11">Try it in Python</button><button class="pri nextlv" data-next="__NEXT__" hidden>Next level →</button></div>
  </div>
</section>`});

const RAG_DOCS=[
  ['Refunds','You can return a bike within 30 days of delivery for a full refund of your money.'],
  ['Shipping','We ship within 2 working days. Delivery inside Europe takes 3 to 5 days.'],
  ['Battery','The battery lasts about 80 km per charge and fully charges in 4 hours.'],
  ['Warranty','Frames come with a 5 year warranty; motors and electronics with 2 years.'],
  ['Repairs','Book a repair appointment online. Most repairs are done within one day.'],
  ['Sizes','Pick size M if you are 165 to 180 cm tall, and size L above 180 cm.'],
  ['Payment','You can pay by card, iDEAL or PayPal, or spread the cost over 12 months.'],
  ['Store hours','Our Leiden store is open Tuesday to Saturday from 10:00 to 18:00.']
];
const RAG_EX=['Can I get my money back?','When will my order arrive?','What size fits me at 185 cm?','Is the shop open on Monday?','Can I pay in instalments?'];
let ragExt=null,ragVecs=null,ragLast=null;const ragTop=new Set();
const ragWords=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
const ragStem=w=>w.replace(/(ing|ed|es|s)$/,'');
function ragToy(text){ // hashed bag of words, length-normalised
  const v=new Array(64).fill(0);
  for(const w of ragWords(text)){if(w.length<3)continue;let h=7;for(const c of ragStem(w))h=(h*31+c.charCodeAt(0))%9973;v[h%64]+=1;}
  const n=Math.hypot(...v)||1;return v.map(x=>x/n);
}
async function ragEmbed(texts){
  if(ragExt){const t=await ragExt(texts,{pooling:'mean',normalize:true});return t.tolist();}
  return texts.map(ragToy);
}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function ragPCA(X,q){ // project documents (and the query) to 3D with PCA via the Gram matrix
  const n=X.length,d=X[0].length,mean=new Array(d).fill(0);
  X.forEach(x=>x.forEach((v,i)=>mean[i]+=v/n));
  const Xc=X.map(x=>x.map((v,i)=>v-mean[i]));
  let G=Xc.map(a=>Xc.map(b=>dot(a,b)));const dirs=[];
  for(let k=0;k<3;k++){
    let v=Array.from({length:n},(_,i)=>Math.sin(i*1.7+k+1));
    for(let it=0;it<80;it++){const w=G.map(r=>dot(r,v));const nn=Math.hypot(...w)||1;v=w.map(x=>x/nn);}
    const lam=dot(v,G.map(r=>dot(r,v)));
    const u=new Array(d).fill(0);Xc.forEach((x,i)=>x.forEach((val,j)=>u[j]+=val*v[i]));
    const un=Math.hypot(...u)||1;dirs.push(u.map(x=>x/un));
    G=G.map((r,i)=>r.map((g,j)=>g-lam*v[i]*v[j]));
  }
  const proj=x=>dirs.map(u=>dot(x.map((v,i)=>v-mean[i]),u));
  const P3=X.map(proj),Q3=q?proj(q):null;
  const R=Math.max(...P3.flat().map(Math.abs),...(Q3||[]).map(Math.abs),1e-6),s=3.6/R;
  return {docs:P3.map(p=>p.map(x=>x*s)),q:Q3&&Q3.map(x=>x*s)};
}
function buildRag(){
  if(!GL||!ragVecs)return;clear();
  const pr=ragPCA(ragVecs,ragLast&&ragLast.qv);
  const order=ragLast?ragLast.order:[];
  pr.docs.forEach((p,i)=>{
    const rank=order.indexOf(i),top=rank>=0&&rank<3;
    const s=new T.Mesh(new T.SphereGeometry(top?.3:.22,24,16),mat(rank===0?CORAL:top?MINT:DIM,top?.45:.2));s.position.set(...p);s.scale.setScalar(.01);root.add(s);mv(s,null,[1,1,1],RM?0:i*2);
    const l=label(RAG_DOCS[i][0],{h:top?.42:.34,color:top?P.ink:P.mute,weight:top?700:500});l.position.set(p[0],p[1]+.55,p[2]);root.add(l);
  });
  if(pr.q){
    const q=new T.Mesh(new T.OctahedronGeometry(.34,0),mat(CORAL,.6));q.position.set(...pr.q);root.add(q);
    tween(1e9,t=>{q.rotation.y=t*3e5;});
    const ql=label('your question',{h:.36,color:P.hl,weight:700});ql.position.set(pr.q[0],pr.q[1]-.6,pr.q[2]);root.add(ql);
    order.slice(0,3).forEach((i,r)=>{
      const a=new T.Vector3(...pr.q),b=new T.Vector3(...pr.docs[i]),mid=a.clone().add(b).multiplyScalar(.5);mid.y+=.6;
      const m=new T.MeshBasicMaterial({color:r===0?CORAL:MINT,transparent:true,opacity:0});
      root.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,mid,b),30,.05-r*.012,8,false),m));
      tween(600,t=>{m.opacity=(.9-r*.25)*t;},r*120);
      const sl=label(ragLast.scores[i].toFixed(2),{h:.3,color:r===0?P.hl:P.accent,mono:true});sl.position.copy(mid);root.add(sl);
    });
  }
  controls.autoRotate=false;
  view([2.5,2.2,10],[0,0,0],9);
}
async function ragSearch(){
  const q=$('#ragQ').value.trim();if(!q)return;
  if(!ragVecs)ragVecs=await ragEmbed(RAG_DOCS.map(d=>d[0]+'. '+d[1]));
  const [qv]=await ragEmbed([q]);
  const scores=ragVecs.map(v=>dot(v,qv)),order=scores.map((s,i)=>i).sort((a,b)=>scores[b]-scores[a]);
  ragLast={q,qv,scores,order};
  $('#ragRes').innerHTML=order.slice(0,3).map((i,r)=>`${r+1}. <b>${RAG_DOCS[i][0]}</b> · similarity ${scores[i].toFixed(3)}`).join('<br>');
  $('#ragPrompt').textContent=`Answer the question using only this context.\n\nContext:\n${order.slice(0,2).map(i=>'- '+RAG_DOCS[i][1]).join('\n')}\n\nQuestion: ${q}`;
  if(S.tab==='rag')buildRag();
  ragTop.add(order[0]);
  if(ragTop.size>=3)win('rag','Cleared! Retrieval picks the context, and the model writes the answer from it.');
  else goal('rag',`Challenge: ask questions that make 3 different documents come out on top (${ragTop.size}/3).`);
}
async function ragScene(){if(!ragVecs||!ragLast){await ragSearch();return;}buildRag();}
$('#ragGo').onclick=ragSearch;
$('#ragQ').addEventListener('keydown',e=>{if(e.key==='Enter')ragSearch();});
$('#ragEx').innerHTML=RAG_EX.map(q=>`<button>${esc(q)}</button>`).join('');
$('#ragEx').addEventListener('click',e=>{const b=e.target.closest('button');if(b){$('#ragQ').value=b.textContent;ragSearch();}});
$('#ragLoad').onclick=async()=>{
  const b=$('#ragLoad'),st=$('#ragModel');b.disabled=true;st.textContent='Loading Transformers.js…';
  try{
    const m=await hf();
    ragExt=await m.pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{dtype:'q8',progress_callback:hfProgress(st,'Downloading all-MiniLM-L6-v2')});
    ragVecs=null;st.textContent='Real model loaded: all-MiniLM-L6-v2, 384 dimensions, running in your browser.';b.textContent='Real embedding model loaded';
    await ragSearch();
  }catch(e){b.disabled=false;st.textContent=hfBlocked(e)?'This page can\'t download models here. Open the game from GitHub Pages or a local server to use the real model.':'Could not load the model: '+e.message;}
};
scenes.rag=ragScene;

HINTS.rag=['Type a question or tap one of the example questions. The top result is the document with the highest similarity.','Ask about different topics: money back, delivery, size, opening hours.','Tap "Can I get my money back?", then "When will my order arrive?", then "Is the shop open on Monday?".'];
SOLVE.rag=()=>{const qs=['Can I get my money back?','When will my order arrive?','Is the shop open on Monday?','What size fits me at 185 cm?'];let k=0;const t=setInterval(async()=>{$('#ragQ').value=qs[k];await ragSearch();if(++k>=qs.length||ragTop.size>=3)clearInterval(t);},900);};

TIER.rag={
 2:{text:'The whole retrieval step fits in a few lines. Because every embedding is normalised to length 1, cosine similarity is just a dot product, so one matrix multiply scores every document at once.',
   code:`doc_vecs = embed(chunks)                     # (n_chunks, 384), done once
doc_vecs /= np.linalg.norm(doc_vecs, axis=1, keepdims=True)

q = embed([question])[0]
q /= np.linalg.norm(q)
scores = doc_vecs @ q                        # cosine similarity per chunk
top = np.argsort(scores)[::-1][:k]          # best k chunks

prompt = f"Context:\\n{chr(10).join(chunks[i] for i in top)}\\n\\nQuestion: {question}"
answer = llm(prompt)`,
   tasks:[Q('Why normalise the embeddings to length 1?',['Then the dot product equals cosine similarity','It makes the vectors shorter to store','The model requires it to run'],'For unit vectors a·b = |a||b|cos θ = cos θ, so the dot product measures only the angle.','What is |a| for a unit vector?'),
          Q('What actually reaches the language model in RAG?',['The top-k chunks as text, plus the question, in the prompt','The embedding vectors themselves','A retrained copy of the model'],'The model only ever sees text in its context. Retrieval just chooses which text to paste in.','Look at the prompt box in this level.'),
          A('Open the RAG retrieval script, change the question, and run it.','edit11',['Press "Try it in Python" below to open the RAG retrieval script.','Change the question to "Can I get my money back?" and press Run. Which document wins?'])]},
 3:{text:String.raw`Cosine similarity $\cos\theta=\frac{a\cdot b}{\lVert a\rVert\lVert b\rVert}$ becomes $a\cdot b$ for unit vectors. Retrieval quality is measured with recall@k: the fraction of the relevant documents that appear in the top $k$ results. Context cost grows linearly: $k$ chunks of $c$ tokens add $k\cdot c$ tokens to every prompt.`,
   tasks:[C(String.raw`Cosine similarity of the unit vectors $[0.6, 0.8]$ and $[0.8, 0.6]$? (2 decimals)`,.96,.005,String.raw`Both have length 1, so it's just the dot product: $0.6\cdot0.8 + 0.8\cdot0.6 = 0.96$.`,['For unit vectors, cosine similarity is the dot product.','0.48 + 0.48.']),
          C('A question has 3 relevant documents, and the top 5 results contain 2 of them. What is recall@5? (3 decimals)',.667,.005,String.raw`Recall@5 $= 2/3 \approx 0.667$.`,['Recall = relevant found ÷ relevant total.','2 ÷ 3.']),
          C('You retrieve k = 5 chunks of 400 tokens for each question. How many tokens of context does that add to every prompt?',2000,.5,String.raw`$5 \times 400 = 2000$ tokens: retrieval cost grows with $k$.`,['Multiply k by the chunk size.','5 × 400.'])]}
};
