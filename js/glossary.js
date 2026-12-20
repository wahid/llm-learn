/* Glossary: hover or tap underlined terms in the lessons; the Glossary button lists all of them. */
const GLOSS=[
 ['token','tokens?','A chunk of text from a fixed vocabulary, often a word or part of a word. Models read and write tokens, not letters.','Een stukje tekst uit een vaste woordenschat, vaak een woord of deel van een woord. Modellen lezen en schrijven tokens, geen letters.'],
 ['tokenizer','tokenizers?','The program that splits text into tokens and turns each one into an ID.','Het programma dat tekst in tokens opsplitst en elk token een nummer (ID) geeft.'],
 ['vocabulary','vocabular(?:y|ies)','The fixed list of all tokens a model knows, typically 30,000 to 200,000.','De vaste lijst van alle tokens die een model kent, meestal 30.000 tot 200.000.'],
 ['embedding','embeddings?','A learned vector of numbers that represents a token. Similar tokens get similar vectors.','Een geleerde vector van getallen die een token voorstelt. Vergelijkbare tokens krijgen vergelijkbare vectoren.'],
 ['cosine similarity','cosine similarity','How closely two vectors point in the same direction, from −1 to 1. For length-1 vectors it equals the dot product.','Hoe sterk twee vectoren dezelfde kant op wijzen, van −1 tot 1. Voor vectoren met lengte 1 is het gelijk aan het inproduct.'],
 ['RoPE','RoPE','Rotary position embedding: rotates query and key vectors by an angle that depends on position, so attention sees relative distance.','Rotary position embedding: draait query- en keyvectoren over een hoek die van de positie afhangt, zodat attention de onderlinge afstand ziet.'],
 ['attention','attention','The mechanism that lets each token gather information from earlier tokens, weighted by relevance.','Het mechanisme waarmee elk token informatie ophaalt bij eerdere tokens, gewogen naar relevantie.'],
 ['query, key, value','quer(?:y|ies)','Three vectors each token makes in attention: what it looks for (query), what it offers (key), and what it passes on (value).','Drie vectoren die elk token maakt in attention: wat het zoekt (query), wat het aanbiedt (key) en wat het doorgeeft (value).'],
 ['causal mask','causal mask','Blocks attention to future tokens, so the model can only look back.','Blokkeert attention naar toekomstige tokens, zodat het model alleen terug kan kijken.'],
 ['residual stream','residual stream','The vector each token carries through the model. Every block adds its result to it.','De vector die elk token door het model meeneemt. Elk blok telt er zijn resultaat bij op.'],
 ['LayerNorm','LayerNorm','Rescales a vector to mean 0 and variance 1 (then a learned scale and shift), keeping numbers stable in deep stacks.','Schaalt een vector naar gemiddelde 0 en variantie 1 (plus een geleerde schaal en verschuiving), zodat getallen stabiel blijven in diepe modellen.'],
 ['MLP','MLP','The feed-forward part of a block: expand, apply a non-linearity, project back. Holds much of the model\'s knowledge.','Het feed-forward deel van een blok: uitbreiden, een niet-lineaire functie toepassen, terug projecteren. Hier zit veel kennis van het model.'],
 ['logit','logits?','The raw score the model gives each vocabulary token before softmax turns the scores into probabilities.','De ruwe score die het model elk token geeft, voordat softmax er kansen van maakt.'],
 ['softmax','softmax','Turns a list of scores into probabilities that are positive and add up to 1.','Zet een lijst scores om in kansen die positief zijn en samen 1 zijn.'],
 ['temperature','temperature','Divides the logits before softmax. Low values make output predictable, high values make it random.','Deelt de logits vóór softmax. Lage waarden maken de uitvoer voorspelbaar, hoge waarden willekeurig.'],
 ['top-p','top-p','Sampling only from the smallest set of tokens whose probabilities add up to p.','Alleen kiezen uit de kleinste groep tokens waarvan de kansen samen p zijn.'],
 ['loss','loss','A number that measures how wrong the model\'s prediction was. Training tries to make it smaller.','Een getal dat meet hoe fout de voorspelling van het model was. Training probeert het kleiner te maken.'],
 ['cross-entropy','cross-entropy','The standard language-model loss: −ln of the probability given to the correct token.','Het standaard verlies voor taalmodellen: −ln van de kans die het juiste token kreeg.'],
 ['gradient descent','gradient descent','Repeatedly nudging every weight a small step in the direction that lowers the loss.','Telkens elk gewicht een klein stapje bijstellen in de richting die het verlies verlaagt.'],
 ['learning rate','learning rate','How big each gradient-descent step is. Too small is slow, too big overshoots.','Hoe groot elke stap van gradient descent is. Te klein is traag, te groot schiet voorbij.'],
 ['backpropagation','backpropagation','The chain rule applied backwards through the network to get every weight\'s gradient.','De kettingregel achterwaarts door het netwerk toegepast, om de gradiënt van elk gewicht te krijgen.'],
 ['RLHF','RLHF','Reinforcement learning from human feedback: training a model towards answers people prefer.','Reinforcement learning from human feedback: een model trainen richting antwoorden die mensen verkiezen.'],
 ['reward model','reward models?','A model trained on answer comparisons that scores how good an answer is.','Een model, getraind op vergelijkingen van antwoorden, dat scoort hoe goed een antwoord is.'],
 ['KV cache','KV cache','Stored keys and values of earlier tokens, so generation doesn\'t recompute them for every new token.','Opgeslagen keys en values van eerdere tokens, zodat ze niet voor elk nieuw token opnieuw berekend worden.'],
 ['context window','context window','All the text the model can see at once, measured in tokens.','Alle tekst die het model tegelijk kan zien, gemeten in tokens.'],
 ['tool call','tool calls?','Structured text the model writes to ask the app to run a function, such as a search or a calculation.','Gestructureerde tekst waarmee het model de app vraagt een functie uit te voeren, zoals zoeken of rekenen.'],
 ['RAG','RAG','Retrieval-augmented generation: finding relevant documents and pasting them into the prompt.','Retrieval-augmented generation: relevante documenten zoeken en in de prompt plakken.'],
 ['quantization','quantization','Storing weights with fewer bits (for example 4 instead of 16) to save memory.','Gewichten met minder bits opslaan (bijvoorbeeld 4 in plaats van 16) om geheugen te besparen.'],
 ['LoRA','LoRA','Low-rank adaptation: fine-tuning by training two small matrices next to frozen weights.','Low-rank adaptation: fijn afstellen door twee kleine matrices te trainen naast bevroren gewichten.'],
 ['mixture of experts','mixture of experts','An MLP split into many experts, of which a router runs only a few per token.','Een MLP opgesplitst in veel experts, waarvan een router er per token maar een paar gebruikt.'],
 ['perplexity','perplexity','e to the power of the average loss: how many tokens the model is effectively choosing between.','e tot de macht het gemiddelde verlies: tussen hoeveel tokens het model in feite twijfelt.'],
 ['parameter','parameters?','One learned number (weight) in the model. GPT-style models have millions to trillions.','Eén geleerd getal (gewicht) in het model. GPT-achtige modellen hebben er miljoenen tot biljoenen.']
];
const gpop=document.createElement('div');gpop.id='gpop';gpop.setAttribute('role','tooltip');document.body.append(gpop);
const glossDef=i=>(S.lang==='nl'?GLOSS[i][3]:GLOSS[i][2]);
function glossWrap(root){
  if(!root)return;
  const seen=new Set(),skip='button,code,pre,abbr,h2,h3,label,input,textarea,.katex,.chips,.big,.verdict,.qopts,.goal,.tb,script,style';
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(skip)||!n.nodeValue.trim()?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const n of nodes){
    let text=n.nodeValue,frag=null,last=0;
    const re=new RegExp('\\b('+GLOSS.map((g,i)=>`(?<g${i}>${g[1]})`).join('|')+')\\b','gi');
    let m;const parts=[];
    while((m=re.exec(text))){
      const i=GLOSS.findIndex((g,k)=>m.groups['g'+k]!==undefined);
      if(i<0||seen.has(i))continue;seen.add(i);
      parts.push([m.index,m[0],i]);
    }
    if(!parts.length)continue;
    frag=document.createDocumentFragment();
    for(const [at,word,i] of parts){
      frag.append(text.slice(last,at));
      const a=document.createElement('abbr');a.className='g';a.dataset.g=i;a.tabIndex=0;a.textContent=word;frag.append(a);last=at+word.length;
    }
    frag.append(text.slice(last));n.replaceWith(frag);
  }
}
function glossAll(){LV.forEach(([id])=>{const c=$('#'+id+' .card');if(c)glossWrap(c);});}
function gShow(a){
  const i=+a.dataset.g,r=a.getBoundingClientRect();
  gpop.innerHTML=`<b>${esc(GLOSS[i][0])}</b>${esc(glossDef(i))}`;gpop.style.display='block';
  const w=gpop.offsetWidth,h=gpop.offsetHeight;
  gpop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
  gpop.style.top=(r.top-h-8>8?r.top-h-8:r.bottom+8)+'px';
}
document.addEventListener('mouseover',e=>{const a=e.target.closest('abbr.g');if(a)gShow(a);});
document.addEventListener('mouseout',e=>{if(e.target.closest('abbr.g'))gpop.style.display='none';});
document.addEventListener('focusin',e=>{const a=e.target.closest('abbr.g');if(a)gShow(a);});
document.addEventListener('focusout',e=>{if(e.target.closest('abbr.g'))gpop.style.display='none';});
document.addEventListener('click',e=>{const a=e.target.closest('abbr.g');if(a){gShow(a);e.stopPropagation();}else if(!e.target.closest('#gpop'))gpop.style.display='none';});
addEventListener('scroll',()=>{gpop.style.display='none';},{passive:true});

const gsheet=document.createElement('div');gsheet.className='sheet';gsheet.id='gsheet';
gsheet.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="gsT"><div class="row" style="justify-content:space-between"><h2 id="gsT">Glossary</h2><button class="quiet" id="gsX" aria-label="Close">✕</button></div><input type="text" id="gsQ" placeholder="Search terms" aria-label="Search terms"><div class="glist" id="gsL"></div></div>`;
document.body.append(gsheet);
function gList(){const q=$('#gsQ').value.toLowerCase();$('#gsL').innerHTML=GLOSS.map((g,i)=>[g,i]).filter(([g,i])=>!q||g[0].toLowerCase().includes(q)||glossDef(i).toLowerCase().includes(q)).sort((a,b)=>a[0][0].localeCompare(b[0][0])).map(([g,i])=>`<div><b>${esc(g[0])}</b>${esc(glossDef(i))}</div>`).join('');}
$('#glossB').onclick=()=>{gsheet.classList.add('on');$('#gsT').textContent=S.lang==='nl'?'Begrippen':'Glossary';$('#gsQ').placeholder=S.lang==='nl'?'Zoek een begrip':'Search terms';gList();$('#gsQ').focus();};
$('#gsQ').addEventListener('input',gList);
$('#gsX').onclick=()=>gsheet.classList.remove('on');
gsheet.addEventListener('click',e=>{if(e.target===gsheet)gsheet.classList.remove('on');});
addEventListener('keydown',e=>{if(e.key==='Escape')gsheet.classList.remove('on');});
