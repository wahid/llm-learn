/* Shared loader for Transformers.js (real models in the browser, via ONNX Runtime Web) */
const HF_URL='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1';
let hfP=null;
function hf(){
  if(!hfP){hfP=import(HF_URL).then(m=>{m.env.allowLocalModels=false;return m;});hfP.catch(()=>{hfP=null;});}
  return hfP;
}
// progress_callback helper: shows a percentage in el, summed over all model files
function hfProgress(el,label){
  const files={};
  return p=>{
    if(p.status==='progress'&&p.total){files[p.file]=[p.loaded,p.total];
      const [a,b]=Object.values(files).reduce((s,[l,t])=>[s[0]+l,s[1]+t],[0,0]);
      el.textContent=`${label}: ${Math.round(a/1e6)} of ${Math.round(b/1e6)} MB`;
      const bar=el.parentElement.querySelector('.prog2 i');if(bar)bar.style.width=(a/b*100)+'%';}
    if(p.status==='ready')el.textContent=label+': ready';
  };
}
const hfBlocked=e=>/Failed to fetch|NetworkError|Content Security|CSP|blocked/i.test(String(e&&e.message||e));
