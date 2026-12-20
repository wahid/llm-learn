/* 3 attention */
const ATT={
  A:{w:['The','robot','was','too','weak','to','lift','the','box',',','so','it','gave','up'],t:1,a:[.02,.52,.04,.05,.18,.01,.06,.02,.07,.01,.02]},
  B:{w:['The','box','was','too','heavy','for','the','robot','to','lift',',','so','it','stayed','put'],t:1,a:[.02,.50,.04,.04,.20,.02,.02,.09,.01,.03,.01,.02]}
};
let attK='A',attRev=false,attPick=-1;const attWon={};
function attScene(){
  const s=ATT[attK],it=s.w.indexOf('it');
  $('#attOut').innerHTML=s.w.map((w,i)=>i===it?`<span class="it">it</span>`:i>it?`<span title="Hidden: it cannot look ahead">${esc(w)}</span>`:`<button data-i="${i}" class="${i===attPick?'pick':''}">${esc(w)}</button>`).join('');
  buildAtt(s,attRev,attPick);
}
$('#attOut').addEventListener('click',e=>{
  const b=e.target.closest('button[data-i]');if(!b)return;
  const s=ATT[attK],i=+b.dataset.i,ok=i===s.t,fb=$('#attFb');
  attRev=true;attPick=i;attScene();
  fb.className='fb'+(ok?'':' bad');
  fb.textContent=ok?`Yes: ${Math.round(s.a[s.t]*100)}% of the attention goes to "${s.w[s.t]}", and "${s.w[4]}" is the clue. Grey words come after "it", so they're invisible to it.`:`Not quite. The answer is "${s.w[s.t]}" (${Math.round(s.a[s.t]*100)}% of the attention). Why: the clue "${s.w[4]}" describes the ${s.w[s.t]}, so that's what "it" must refer to. Tap "${s.w[s.t]}" to continue.`;
  if(ok){attWon[attK]=1;if(attWon.A&&attWon.B)win('att','Cleared! Same word, different meaning, decided by context.');else goal('att',`Challenge: get both sentences right (1/2). Now switch to Sentence ${attK==='A'?'B':'A'} at the top.`);}else fail('att');
});
function attSet(k){attK=k;attRev=false;attPick=-1;$('#attA').className=k==='A'?'pri':'';$('#attB').className=k==='B'?'pri':'';$('#attFb').textContent='';attScene();}
$('#attA').onclick=()=>attSet('A');$('#attB').onclick=()=>attSet('B');
