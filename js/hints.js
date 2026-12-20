/* ---------- hints & anti-stuck ---------- */
Object.assign(HINTS,{
  tok:['Spaces count. A token often carries the space in front of a word, shown as ·.','Short, common words like cat, the and hello are usually 1 token. Long or rare words split into familiar pieces: un + believ + ably.','In this toy each digit is its own token, so 2026 is 2 · 0 · 2 · 6. Type the word into the box above and count the blocks before you answer.'],
  emb:['Tap one of the three equation buttons. Each one you try counts toward the challenge.','Watch the mint arrow: it is the difference between two words. The coral arrow copies that difference to a new starting word.','You need all three: the king, Paris and kitten equations.'],
  att:['"it" can only see the words before it. The grey words after it don\'t count.','Ask yourself what was weak (sentence A) or heavy (sentence B). That is what "it" refers to.','Sentence A: the robot was weak. Sentence B: the box was heavy. Use the buttons at the top to switch sentences.'],
  gen:['Tap any word chip to add it, or press Sample to let the model pick.','"Sample ×8" adds 8 words at once. The (end) period doesn\'t count as a word.','You need 12 words. Pressing Sample ×8 twice will get you there.'],
  train:['Press "Train ×25" and watch the white ball roll down the surface.','If the loss goes up or the ball jumps around, the learning rate is too big. Keep it between 0.5 and 2.','Set the learning rate to about 1 and press Train ×25 two or three times. The challenge clears once the ball sits in the ring.'],
  rl:['Pick the answer you would want a good assistant to give.','Look for the answer that is correct, actually helps, and doesn\'t waste words.','Good picks: Canberra, "paste the full traceback", and "The meeting is now on Tuesday".'],
  agent:['Press Next step to add one message to the context window.','Watch for the moment the model writes JSON. That is the tool call, and your code takes over from there.','There are 5 steps in total. Keep pressing Next step until the final answer appears.'],
  py:['Pick a script from the buttons above the editor, then press Run.','The first run downloads Python (about 10 MB), so give it a moment. Ctrl/Cmd + Enter runs the script too.','Any script that calls show_bars() or show_points() clears the challenge. Try "Softmax + temperature".']
});
Object.assign(SOLVE,{
  tok:()=>{const w=QW[tqi%QW.length];[...$$('#tokQ button')].find(x=>+x.dataset.a===tokenize(w).length)?.click();},
  emb:()=>{const i=[0,1,2].find(i=>!embSeen.has(i));$$('#embBtns button')[i??0].click();},
  att:()=>{if(attWon[attK])attSet(attK==='A'?'B':'A');$(`#attOut button[data-i="${ATT[attK].t}"]`)?.click();},
  gen:()=>{let k=0;const t=setInterval(()=>{genAdd(sample());if(++k>=12)clearInterval(t);},220);},
  train:()=>{$('#lr').value=1;$('#lrV').textContent='1.0';let k=0;const t=setInterval(()=>{trTick();if(++k>=60||S.done.train)clearInterval(t);},70);},
  rl:()=>{if(rlI<RL.length){const i=RL[rlI].o.findIndex(o=>o[1]);$(`#rlOpts button[data-i="${i}"]`)?.click();}},
  agent:()=>{const t=setInterval(()=>{if(agI<AG.length){agI++;agScene();}else clearInterval(t);},900);},
  py:()=>{loadSnip(1);runPy();}
});
function goal(id,txt){const g=$('#'+id+'Goal');if(g&&!S.done[id])g.textContent=txt;}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),4500);}
let hintsReady=false;
function setupHints(){
  if(hintsReady)return;hintsReady=true;
  LV.forEach(([id])=>{
    const foot=$('#'+id+' .foot'),box=document.createElement('div');box.className='hints';box.id=id+'Hints';foot.before(box);
    const b=document.createElement('button');b.className='hintb';b.dataset.l=id;foot.prepend(b);
  });
}
function renderHints(id){
  const box=$('#'+id+'Hints');if(!box)return;
  const H=hintList(id),hk=dkey(id),n=Math.min(S.hint[hk]||0,H.length);
  box.innerHTML=H.slice(0,n).map((x,i)=>`<p><b>${L('hint')} ${i+1}</b>${esc(x)}</p>`).join('')+(n>=H.length&&!isDone(id)?`<button class="alt showme" data-l="${id}">${L('stuck')}</button>`:'');
  const b=$(`#${id} .hintb`);b.textContent=isDone(id)?L('done'):n>=H.length?L('allHints'):`${L('hint')} (${n}/${H.length})`;b.disabled=n>=H.length||isDone(id);
}
function hint(id){const hk=dkey(id);S.hint[hk]=Math.min(hintList(id).length,(S.hint[hk]||0)+1);renderHints(id);$(`#${id}Hints p:last-of-type`)?.scrollIntoView({block:'nearest',behavior:'smooth'});}
const fails={};
function fail(id){fails[id]=(fails[id]||0)+1;if(fails[id]%2===0&&(S.hint[dkey(id)]||0)<hintList(id).length){hint(id);toast('A hint just unlocked below.');}}
document.addEventListener('click',e=>{
  const b=e.target.closest('.hintb');if(b){hint(b.dataset.l);$$('.hintb').forEach(x=>x.classList.remove('pulse'));}
  const s=e.target.closest('.showme');if(s){curT()===1||!TIER[s.dataset.l]?SOLVE[s.dataset.l]():solveTier(s.dataset.l);toast('Watch what happens. The next level is yours to try.');}
});
let idleT;
function poke(){
  clearTimeout(idleT);
  idleT=setTimeout(()=>{if(isDone(S.tab))return;const b=$(`#${S.tab} .hintb`);if(b&&!b.disabled){b.classList.add('pulse');toast('Stuck? Tap Hint for a nudge.');}},40000);
}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,poke,true));
function pyTip(m){
  if(/IndentationError|unexpected indent/.test(m))return 'Python uses indentation for blocks. Keep 4 spaces per level and don\'t mix tabs.';
  if(/SyntaxError/.test(m))return 'Check the line it mentions for a missing bracket, quote or colon.';
  if(/NameError/.test(m))return 'A name isn\'t defined. Check for a typo, or a line you deleted that created it.';
  if(/realTokenize|import|JsException|Failed to fetch/.test(m))return 'The real tokenizer downloads from a CDN the first time. Check your connection and run again.';
  if(/TypeError|ValueError/.test(m))return 'show_bars() wants a dict of label: number. show_points() wants a dict of label: [x, y, z].';
  if(/Could not load|Pyodide/.test(m))return 'Python could not download. Check your connection and press Run again.';
  return 'Press "Reset script" to get the original script back.';
}
$('#rst').onclick=()=>{loadSnip(snipI);toast('Script restored.');};
