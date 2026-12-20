/* 2 embeddings */
const EMB={man:[-4,-1,0],woman:[-4,1.6,0],king:[0,-1,.6],queen:[0,1.6,.6],cat:[-3,-1.2,-4],kitten:[-4.6,-2,-4.3],dog:[-.8,-1.1,-3.5],France:[3,-1.3,3],Paris:[5.2,-.4,3.7],Germany:[3,1.3,2.3],apple:[2.4,3.2,-3],banana:[3.6,3.5,-2.2]};
EMB.puppy=EMB.kitten.map((v,i)=>v-EMB.cat[i]+EMB.dog[i]);EMB.Berlin=EMB.Paris.map((v,i)=>v-EMB.France[i]+EMB.Germany[i]);
const EQ=[['king','man','woman'],['Paris','France','Germany'],['kitten','cat','dog']];
let embSel=null;const embSeen=new Set();
$('#embBtns').innerHTML=EQ.map(([a,b,c],i)=>`<button data-i="${i}">${a} − ${b} + ${c}</button>`).join('');
function embScene(){
  if(embSel==null){buildPoints(EMB);return;}
  const [a,m,c]=EQ[embSel],v=EMB[a].map((x,i)=>x-EMB[m][i]+EMB[c][i]);
  let best=null,bd=1e9;for(const [w,p] of Object.entries(EMB)){if([a,m,c].includes(w))continue;const d=p.reduce((s,x,i)=>s+(x-v[i])**2,0);if(d<bd){bd=d;best=w;}}
  buildPoints(EMB,[a,m,c,best],[[EMB[m],EMB[a],MINT],[EMB[c],v,CORAL]],best);
  $('#embFb').textContent=`${a} − ${m} + ${c} lands on "${best}". The mint arrow (${m} → ${a}) is copied as the coral arrow, starting from ${c}.`;
}
$('#embBtns').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;embSel=+b.dataset.i;
  $$('#embBtns button').forEach(x=>x.classList.toggle('pri',x===b));embScene();
  embSeen.add(embSel);if(embSeen.size===3)win('emb','Cleared! Meaning has become geometry.');else goal('emb',`Challenge: try all 3 equations (${embSeen.size}/3).`);
});
