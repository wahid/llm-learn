/* 4 generation */
const CORPUS='the cat sat on the mat . the dog sat on the rug . the cat chased the dog . the dog chased the ball . the model reads the text . the model predicts the next word . the next word is a token . a token is part of a word . the cat likes the model . the dog likes the ball . the model likes the text .'.split(' ');
const BG={};for(let i=0;i<CORPUS.length-1;i++){const a=CORPUS[i],b=CORPUS[i+1];(BG[a]??={})[b]=(BG[a][b]||0)+1;}
let gen=['the'];
function dist(){const T_=+$('#temp').value,c=BG[gen.at(-1)]||BG['.'],e=Object.entries(c).map(([w,n])=>[w,n**(1/T_)]),z=e.reduce((s,x)=>s+x[1],0);return e.map(([w,v])=>[w,v/z]).sort((a,b)=>b[1]-a[1]);}
function genScene(){
  $('#tempV').textContent=(+$('#temp').value).toFixed(1);
  $('#genText').textContent=gen.join(' ').replace(/ \./g,'.');
  const d=dist().slice(0,7);
  $('#genOpts').innerHTML=d.map(([w,p])=>`<button data-w="${esc(w)}">${w==='.'?'. (end)':esc(w)} <span style="color:var(--mint);margin-left:6px">${Math.round(p*100)}%</span></button>`).join('');
  buildBars(d.map(([w,p])=>({l:w==='.'?'(end)':w,v:p})),`after "${gen.at(-1)}"`);
  const gn=gen.filter(w=>w!=='.').length;if(gn>=12)win('gen','Cleared! Every chatbot answer is this loop, repeated.');else goal('gen',`Challenge: generate a 12-word text (${gn}/12 words).`);
}
let coldRun=0;
function genAdd(w){coldRun=+$('#temp').value<=.3?coldRun+1:0;if(coldRun>=12)act('cold');gen.push(w);if(gen.length>40)gen=gen.slice(-40);genScene();}
function sample(){let r=Math.random();for(const [w,p] of dist()){if((r-=p)<=0)return w;}return '.';}
$('#genOpts').addEventListener('click',e=>{const b=e.target.closest('button');if(b)genAdd(b.dataset.w);});
$('#genSample').onclick=()=>genAdd(sample());
$('#genAuto').onclick=()=>{let k=0;const t=setInterval(()=>{genAdd(sample());if(++k>=8)clearInterval(t);},260);};
$('#genReset').onclick=()=>{gen=['the'];coldRun=0;genScene();};
let tempT;$('#temp').addEventListener('input',()=>{$('#tempV').textContent=(+$('#temp').value).toFixed(1);clearTimeout(tempT);tempT=setTimeout(genScene,120);});
