/* ================= game logic ================= */
const GROUPS=[['Foundations',['tok','emb','pos','att','block']],['Generate & learn',['gen','train','rl']],['In practice',['agent','rag','eff','real']],['Build it',['py','gpt','exam']]];
// overridden by the language module
let groupName=g=>g,lvName=(id,n)=>n;
function nav(){
  const t=S.tier||1;
  const ix=Object.fromEntries(LV.map(([id],i)=>[id,i+1])),used=new Set();
  const btn=([id,n])=>`<button data-t="${id}" class="${S.tab===id?'on':''} ${isDone(id)?'ok':''}"${S.tab===id?' aria-current="page"':''}><span class="ix">${isDone(id)?'✓':ix[id]}</span><span>${esc(lvName(id,n))}</span></button>`;
  let html='';
  GROUPS.forEach(([g,ids])=>{const items=LV.filter(l=>ids.includes(l[0]));if(!items.length)return;items.forEach(l=>used.add(l[0]));html+=`<div class="ng">${esc(groupName(g))}</div>`+items.map(btn).join('');});
  html+=LV.filter(l=>!used.has(l[0])).map(btn).join('');
  $('#nav').innerHTML=html;
  $('#nav .on')?.scrollIntoView({block:'nearest',inline:'nearest'});
  const k=LV.filter(([id])=>isDone(id)).length;
  $('#ptxt').textContent=`${L('tier')} ${t}: ${k} / ${LV.length} ${L('cleared')}`;$("#pbar i").style.width=(k/LV.length*100)+'%';
  $("#fin").hidden=k<LV.length;
  $('#finT').textContent=`Tier ${t} · ${TIERN[t]} cleared`;
  $('#finN').textContent=t<3?`Ready for the next layer? Tier ${t+1} goes into the ${t===1?'code':'math'} behind every level. Switch at the top.`:'You went all the way down. Next step: build a tiny GPT yourself. Andrej Karpathy\'s "Let\'s build GPT from scratch" does it in about 300 lines of Python.';
  $$('#tiers button').forEach(b=>{const tt=+b.dataset.t,c=LV.filter(([id])=>isDone(id,tt)).length;b.querySelector('small').textContent=c+"/"+LV.length;});
}
function show(t){
  S.tabByTier=S.tabByTier||{};S.tabByTier[S.tier||1]=t;
  S.tab=t;$$('.lv:not(#fin)').forEach(s=>s.hidden=s.id!==t);nav();
  const i=LV.findIndex(l=>l[0]===t);
  $('#hudT').innerHTML=`<small>${L('level')} ${i+1}</small>${esc(lvName(t,LV[i][1]))}`;
  scenes[t]();poke();
}
function win(id,msg){
  const g=$('#'+id+'Goal');if(g){g.classList.add('won');if(msg)g.textContent=msg;}
  if(!S.done[id]){S.done[id]=1;nav();}
  refreshLv(id);
}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.t);});
document.addEventListener('click',e=>{
  const n=e.target.closest('.nextlv');if(n){show(n.dataset.next);window.scrollTo({top:0,behavior:'smooth'});}
  const pj=e.target.closest('.pyjump');if(pj){loadSnip(+pj.dataset.s);show('py');window.scrollTo({top:0,behavior:'smooth'});}
});

