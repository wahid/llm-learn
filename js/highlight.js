/* Syntax highlighting with Prism.js: code blocks in lessons and a live-highlighted Python editor.
   The editor is a transparent textarea on top of a highlighted <pre>, kept in sync on every change. */
const hlOK=()=>window.Prism&&Prism.languages&&Prism.languages.python;
function hlCode(src){return hlOK()?Prism.highlight(src,Prism.languages.python,'python'):esc(src);}
// Highlight every code block inside el (lesson code, tier questions, exam questions).
function highlightIn(el){
  if(!el||!hlOK())return;
  el.querySelectorAll('pre.code > code:not(.hl-done)').forEach(c=>{c.innerHTML=hlCode(c.textContent);c.classList.add('hl-done','language-python');});
}
// Live editor
const edTA=$('#code'),edHL=$('#codeHl');
function edSync(){
  if(!edHL)return;
  edHL.innerHTML=hlCode(edTA.value)+'\n';
  edHL.parentElement.scrollTop=edTA.scrollTop;edHL.parentElement.scrollLeft=edTA.scrollLeft;
}
// Any script that sets #code.value (loading a snippet, Show me, the capstone) re-highlights automatically.
{
  const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
  Object.defineProperty(edTA,'value',{get(){return d.get.call(this);},set(v){d.set.call(this,v);edSync();},configurable:true});
}
edTA.addEventListener('input',edSync);
edTA.addEventListener('scroll',()=>{edHL.parentElement.scrollTop=edTA.scrollTop;edHL.parentElement.scrollLeft=edTA.scrollLeft;});
new ResizeObserver(()=>{edHL.parentElement.style.height=edTA.offsetHeight+'px';}).observe(edTA);
// Prism loads with defer-like timing on slow networks: re-highlight once it's there.
addEventListener('load',()=>{edSync();LV.forEach(([id])=>highlightIn($('#'+id)));});
