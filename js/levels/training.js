/* 5 training */
const tr={z:[-3,4],path:[],min:[0,0],minL:0,steps:0};
{let a=0,b=0;for(let i=0;i<4000;i++){const g=gradAt(a,b);a-=.3*g[0];b-=.3*g[1];}tr.min=[a,b];tr.minL=lossAt(a,b);}
function trNew(){tr.z=[-3.5+Math.random()*2.5,2+Math.random()*3.5];tr.path=[[...tr.z]];tr.steps=0;}
function trStep(){const lr=+$('#lr').value,g=gradAt(...tr.z);tr.z=[tr.z[0]-lr*g[0],tr.z[1]-lr*g[1]];tr.path.push([...tr.z]);if(tr.path.length>300)tr.path.shift();tr.steps++;}
function trStat(){
  const e=[Math.exp(tr.z[0]),Math.exp(tr.z[1]),1,1,1],s=e.reduce((a,b)=>a+b),L=lossAt(...tr.z),gap=L-tr.minL;
  $('#trStat').innerHTML=`Step ${tr.steps} · loss <b style="color:var(--ink)">${L.toFixed(3)}</b> (floor ${tr.minL.toFixed(3)}) · P(mat) ${Math.round(e[0]/s*100)}% · P(dog) ${Math.round(e[1]/s*100)}%`;
  if(gap<.002&&tr.steps<=4&&tr.steps>0)act('trFast');
  if(gap<.002)win('train','Cleared! Now set the learning rate to 7: too-big steps overshoot the valley.');
}
function trScene(){trStat();buildTrain();}
let trWarn=0;
function trTick(){
  trStep();trStat();updTrainScene(false);
  const hs=tr.path.slice(-5).map(q=>lossAt(...q));let up=0;for(let i=1;i<hs.length;i++)if(hs[i]>hs[i-1]+1e-4)up++;
  if(tr.steps-trWarn>15&&!S.done.train){
    if(up>=2){trWarn=tr.steps;toast('The loss keeps going up because your steps overshoot. Lower the learning rate below 3.');}
    else if(+$('#lr').value<.4&&tr.steps>30){trWarn=tr.steps;toast('Tiny steps take forever. Try a learning rate around 1.');}
  }
}
$('#trStep').onclick=trTick;
$('#trMany').onclick=()=>{let k=0;const t=setInterval(()=>{trTick();if(++k>=25)clearInterval(t);},90);};
$('#trReset').onclick=()=>{trNew();trStat();updTrainScene(true);};
$('#lr').addEventListener('input',()=>{$('#lrV').textContent=(+$('#lr').value).toFixed(1);});
