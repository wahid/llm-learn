Object.assign(scenes,{tok:tokScene,emb:embScene,att:attScene,gen:genScene,train:trScene,rl:rlScene,agent:agScene,py:pyScene});

/* boot */
function start(d){
  if(d&&d.done)S=Object.assign(S,d);
  S.tabByTier=S.tabByTier||{};if(!S.tabByTier[S.tier||1])S.tabByTier[S.tier||1]=S.tab;
  setupHints();
  tokQuiz();trNew();loadSnip(0);
  if(S.code)$('#code').value=S.code;
  attSet.call(null,'A');
  for(const k of Object.keys(S.done)){const g=$('#'+k+'Goal');if(g)g.classList.add('won');const nb=$('#'+k+' .nextlv');if(nb)nb.hidden=false;}
  inits.forEach(f=>f());
  setupHints();applyLang();realUI();
  resize();show(S.tab);
  document.fonts?.ready.then(()=>scenes[S.tab]());
}
// Save progress and settings (language, tier, answers, code) in this browser, so a reload keeps them.
const STORE_KEY='inside-an-llm:v1';
function loadLocal(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'null');}catch(e){return null;}}
function saveLocal(){try{localStorage.setItem(STORE_KEY,JSON.stringify(S));}catch(e){}}
setInterval(saveLocal,2000);
addEventListener('pagehide',saveLocal);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveLocal();});
document.addEventListener('click',()=>setTimeout(saveLocal,0));

window.claude?.hot?.snapshot?.(()=>S);
const boot=d=>start(d&&d.done?d:(loadLocal()||{}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);

// Offline support (GitHub Pages / localhost). Sandboxed previews refuse service workers, which is fine.
if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))&&!/claude\.ai|claudeusercontent/.test(location.hostname)){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
