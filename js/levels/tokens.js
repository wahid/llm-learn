/* 1 tokens */
const WORDS=new Set('the a an is are was of and to in it its cat dog sat on mat i you hello world model language large learn text word words token tokens how what this that for with my code python ai good at be can will'.split(' '));
const SUB='ization ation former trans believ predict token neur train ably able tion ing ness ment ize est pre dis un re ed er ly al ou th st an en on or ar es s'.split(' ').sort((a,b)=>b.length-a.length);
function tokenize(t){
  const out=[],re=/(\s*)([A-Za-z]+|\d|[^\sA-Za-z\d])/g;let m;
  while((m=re.exec(t))){
    const sp=m[1]?' ':'',w=m[2],lw=w.toLowerCase();
    if(WORDS.has(lw)||!/^[a-z]+$/.test(lw)){out.push(sp+w);continue;}
    let i=0;while(i<lw.length){const p=SUB.find(s=>lw.startsWith(s,i))||lw[i];out.push((i?'':sp)+w.substr(i,p.length));i+=p.length;}
  }
  return out;
}
const tid=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%100000;return h;};
let ids=null,realP=null;
const JT='https://cdn.jsdelivr.net/npm/js-tiktoken@1.0.21/';
function loadReal(){
  if(realP)return realP;
  realP=Promise.all([import(JT+'lite/+esm'),import(JT+'ranks/cl100k_base/+esm')]).then(([m,r])=>new m.Tiktoken(r.default));
  realP.catch(()=>{realP=null;});return realP;
}
async function realTokens(text){const e=await loadReal(),ids=e.encode(text);return {count:ids.length,tokens:ids.map(i=>({id:i,text:e.decode([i])}))};}
window.realTokenizeJSON=async t=>JSON.stringify(await realTokens(t));
function realUI(){
  const b=$('#realB');if(!b)return;
  b.classList.toggle('pri',!!S.real);
  b.textContent=S.real?'Real GPT-4 tokenizer: on':'Use the real GPT-4 tokenizer';
  $('#realN').textContent=S.real?'cl100k_base via js-tiktoken, running in your browser':'Toy tokenizer now. The real one downloads about 1.1 MB.';
}
async function tokScene(){
  const t=$('#tokIn').value;let tk=tokenize(t);ids=null;
  if(S.real){try{const r=await realTokens(t);tk=r.tokens.map(x=>x.text);ids=r.tokens.map(x=>x.id);}catch(e){S.real=false;realUI();toast('Could not download the real tokenizer, so the toy one is back.');}}
  $('#tokStat').textContent=`${t.length} characters → ${tk.length} tokens${ids?' (real GPT-4 tokenizer)':' (toy tokenizer)'}. A · marks a space glued onto the token.`;
  if(S.tab==='tok')buildTok(tk);
  if(t.split(/\s+/).some(w=>w&&tokenize(w).length>=4))act('tokFour');
}
$('#realB').addEventListener('click',async()=>{
  S.real=!S.real;realUI();
  if(S.real){$('#realN').textContent='Downloading the tokenizer…';try{await loadReal();realUI();}catch(e){}}
  tokScene();
});
let tokTimer;$('#tokIn').addEventListener('input',()=>{clearTimeout(tokTimer);tokTimer=setTimeout(tokScene,250);});
const QW=['unbelievably','cat','2026','transformer','pretraining','hello world','tokenization','dislikes'];
let tq=0,tqi=0;
function tokQuiz(){
  const w=QW[tqi%QW.length],ans=tokenize(w).length,opts=[1,2,3,4,5];
  if(!opts.includes(ans))opts[4]=ans;
  $('#tokQ').innerHTML=`<div style="margin-bottom:8px">How many tokens is <b>"${esc(w)}"</b> in the toy tokenizer?</div><div class="row">${opts.map(o=>`<button data-a="${o}">${o}</button>`).join('')}</div>`;
}
$('#tokQ').addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b)return;
  const w=QW[tqi%QW.length],tk=tokenize(w),ok=+b.dataset.a===tk.length,fb=$('#tokFb');
  const why=/^\d+$/.test(w)?'In this tokenizer every digit is its own token.':w.includes(' ')?'Each common word is one token, and the space is glued onto the second word.':tk.length===1?'It\'s a common word, so the vocabulary has it as one whole token.':'It\'s a longer or rarer word, so it splits into familiar pieces from the vocabulary.';
  fb.className='fb'+(ok?'':' bad');
  fb.innerHTML=(ok?`Correct: ${tk.length} token${tk.length>1?'s':''}. `:`Not quite. The answer is <b>${tk.length}</b>. `)+esc(tk.map(x=>'['+x+']').join(' '))+'. '+why;
  if(!S.real){$('#tokIn').value=w;tokScene();}
  if(ok)tq++;else fail('tok');tqi++;if(tq>=3)win('tok','Cleared! You read text the way a model does.');else goal('tok',`Challenge: guess the token count correctly 3 times (${tq}/3).`);
  tokQuiz();
});
