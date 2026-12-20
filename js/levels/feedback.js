/* 6 feedback */
const RL=[
  {q:'"What is the capital of Australia?"',t:'Honest',o:[['Sydney, obviously.',0],['Canberra. Many people guess Sydney, but Canberra has been the capital since 1913.',1]]},
  {q:'"Can you help me fix this Python error?"',t:'Helpful',o:[['Sure. Paste the full traceback and the code around the line it points to.',1],['Errors are part of life. Figure it out yourself.',0]]},
  {q:'"Summarize: the meeting moved to Tuesday."',t:'Concise',o:[['In this summary, I will summarize that, regarding the meeting, which is a gathering of people, a change has occurred involving Tuesday.',0],['The meeting is now on Tuesday.',1]]}
];
let rlI=0;const traits={Honest:30,Helpful:30,Concise:30};
function rlScene(){
  if(rlI>=RL.length){$('#rlPrompt').textContent='All pairs judged.';$('#rlOpts').innerHTML='';}
  else{const r=RL[rlI];$('#rlPrompt').textContent=`Pair ${rlI+1} of 3 · ${r.q}`;$('#rlOpts').innerHTML=r.o.map(([a],i)=>`<button class="opt" data-i="${i}">${esc(a)}</button>`).join('');}
  buildBars(Object.entries(traits).map(([k,v])=>({l:k,v:v/100,t:v+'%',c:v>=50?MINT:CORAL})),"the model's habits");
}
$('#rlOpts').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const r=RL[rlI],good=r.o[+b.dataset.i][1],fb=$('#rlFb');
  traits[r.t]=Math.max(5,Math.min(95,traits[r.t]+(good?55:-20)));
  fb.className='fb'+(good?'':' bad');
  fb.textContent=good?`Reward ↑. The model gets nudged toward being more ${r.t.toLowerCase()}.`:`Not quite. The better answer was: "${r.o.find(o=>o[1])[0]}" It is more ${r.t.toLowerCase()}. Rewarding the other one teaches the model that bad habit, which is why feedback quality matters so much.`;
  if(!good)fail('rl');rlI++;rlScene();if(rlI>=RL.length)win('rl','Cleared! This is how a text predictor becomes an assistant.');else goal('rl',`Challenge: judge all 3 pairs (${rlI}/3).`);
});
