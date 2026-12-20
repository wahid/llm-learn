/* 7 agent */
const AG=[
  ['System','Tools available: get_weather(city) → JSON.','The developer\'s instructions go first. The model sees the tool description as plain text.'],
  ['User','Should I bring an umbrella in Leiden today?','Your question joins the same context.'],
  ['Model','{"tool":"get_weather","args":{"city":"Leiden"}}','The model predicts tokens that happen to form a tool call, a format it learned in fine-tuning. Generation pauses here and the packet flies to your code.'],
  ['Tool (your code)','{"rain_chance":0.8,"temp_c":6}','Your program runs the real function and appends the result as more text. The model never touched the internet.'],
  ['Model','Yes, bring one: 80% chance of rain and 6 °C, so wear a coat too.','The whole context is fed in again, and the answer is just the most likely continuation.']
];
let agI=0;
function agScene(){
  $('#agFb').textContent=agI?AG[agI-1][2]:'The context window is empty. Press Next step.';
  $('#agTok').textContent=`Context: ${AG.slice(0,agI).reduce((s,x)=>s+tokenize(x[1]).length+3,0)} tokens`;
  $('#agStep').disabled=agI>=AG.length;buildAgent(agI);
  if(agI>=AG.length)win('agent','Cleared! Tools, agents and MCP are all this loop.');else goal('agent',`Challenge: run the loop to the final answer (step ${agI}/5).`);
}
$('#agStep').onclick=()=>{if(agI<AG.length){agI++;agScene();}};
$('#agReset').onclick=()=>{agI=0;agScene();};
