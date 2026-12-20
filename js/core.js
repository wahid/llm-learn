const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LV=[['tok','Tokens'],['emb','Embeddings'],['att','Attention'],['gen','Next token'],['train','Training'],['rl','Feedback'],['agent','Tools'],['py','Python lab']];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let S={tab:'tok',done:{},code:null,hint:{},tier:1,q:{},real:false};

// Registries that level files fill in
const scenes={},inits=[],HINTS={},SOLVE={},TIER={},SOLVE2={},EDITS={};
// Each level file can add itself with addLevel({id, name, after, html})
function addLevel({id,name,after,html}){
  const i=LV.findIndex(l=>l[0]===after);LV.splice(i+1,0,[id,name]);
  const prev=document.querySelector('#'+after+' .nextlv'),next=prev?prev.dataset.next:'';
  if(prev)prev.dataset.next=id;
  document.getElementById('fin').insertAdjacentHTML('beforebegin',html.replace(/__NEXT__/g,next));
}

// Tier names and task helpers: Q = quiz, A = action, C = calculation
const TIERN=['','Basics','Code','Math'];
const Q=(q,opts,why,hint,code)=>({type:'quiz',q,opts,why,hints:[hint],code});
const A=(t,check,hints)=>({type:'act',t,check,hints});
const C=(q,ans,tol,why,hints)=>({type:'calc',q,ans,tol,why,hints});
