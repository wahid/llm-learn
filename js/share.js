/* Completion card: drawn on a canvas so it can be downloaded or shared as an image. */
const SITE_URL='https://wahid.github.io/llm-learn/';
function shareHTML(t,sc){
  return `<img class="shareImg" id="shareImg" alt="Completion card for the ${TIERN[t]} tier">
  <div class="row"><button id="shareDl">Download card</button><button id="shareCopy">Copy share text</button></div>`;
}
function drawShare(t,sc){
  const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');
  const F='Inter,-apple-system,"Segoe UI",sans-serif';
  x.fillStyle='#ffffff';x.fillRect(0,0,1200,630);
  // soft dot grid
  x.fillStyle='#e2e8f0';for(let i=40;i<1200;i+=28)for(let j=40;j<630;j+=28){x.beginPath();x.arc(i,j,1.4,0,7);x.fill();}
  x.fillStyle='#ffffff';x.fillRect(60,60,700,510);
  // logo
  x.fillStyle='#2563eb';x.beginPath();x.roundRect?x.roundRect(80,90,64,64,16):x.rect(80,90,64,64);x.fill();
  x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;x.beginPath();[[98,112],[98,132]].forEach(([a,b])=>{x.moveTo(a,b);x.lineTo(112,122);});[[126,112],[126,132]].forEach(([a,b])=>{x.moveTo(112,122);x.lineTo(a,b);});x.stroke();
  x.fillStyle='#fff';[[98,112],[98,132],[112,122],[126,112],[126,132]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,5,0,7);x.fill();});
  x.fillStyle='#0f172a';x.font=`600 30px ${F}`;x.fillText('Inside an LLM',164,133);
  x.fillStyle='#64748b';x.font=`500 26px ${F}`;x.fillText('Course completed',80,230);
  x.fillStyle='#0f172a';x.font=`700 68px ${F}`;x.fillText(`Tier ${t} · ${TIERN[t]}`,78,310);
  x.fillStyle='#334155';x.font=`400 28px ${F}`;
  x.fillText(`Final exam: ${sc} out of 8`,80,372);
  x.fillText(`${LV.length} levels on how large language models work`,80,414);
  x.fillStyle='#64748b';x.font=`400 22px ${F}`;
  x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),80,520);
  x.fillStyle='#2563eb';x.font=`500 22px ${F}`;x.fillText(SITE_URL.replace('https://',''),80,552);
  // network graphic
  const nodes=[[880,170],[1060,140],[960,300],[1110,320],[860,430],[1040,470]],cols=['#2563eb','#ea580c','#2563eb','#2563eb','#ea580c','#2563eb'];
  x.strokeStyle='#cbd5e1';x.lineWidth=3;x.beginPath();[[0,2],[1,2],[2,3],[2,4],[2,5],[0,1],[3,5],[4,5]].forEach(([a,b])=>{x.moveTo(...nodes[a]);x.lineTo(...nodes[b]);});x.stroke();
  nodes.forEach(([a,b],i)=>{x.fillStyle=cols[i];x.beginPath();x.arc(a,b,i===2?30:20,0,7);x.fill();});
  const url=c.toDataURL('image/png'),img=$('#shareImg');if(img)img.src=url;
  const dl=$('#shareDl');if(dl)dl.onclick=()=>{const a=document.createElement('a');a.href=url;a.download=`inside-an-llm-tier-${t}.png`;document.body.append(a);a.click();a.remove();toast('Card downloaded. If nothing happened, right-click the image to save it.');};
  const cp=$('#shareCopy');if(cp)cp.onclick=async()=>{const txt=`I completed the ${TIERN[t]} tier of Inside an LLM (final exam ${sc}/8), an interactive 3D course on how large language models work: ${SITE_URL}`;try{await navigator.clipboard.writeText(txt);toast('Share text copied.');}catch(e){toast(txt);}};
}
