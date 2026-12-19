// Mark start tags in a detached copy only. Offsets refer to the original textarea.
function indexSource(source){
 const token=/<(?:!--[\s\S]*?-->|![^>]*|\?[^>]*|\/[^>]*|([a-zA-Z][^\s/>]*)(?:[^"'>]|"[^"]*"|'[^']*')*>)/g
 let match,last=0,marked=''
 const attr='data-forma-offset-'+crypto.randomUUID()
 while((match=token.exec(source))){
  const tag=match[1]
  if(!tag)continue
  const position=match.index+1+tag.length
  marked+=source.slice(last,position)+' '+attr+'="'+match.index+':'+token.lastIndex+'"'
  last=position
  if(/^(script|style|textarea|title|xmp|iframe|noembed|noframes)$/i.test(tag)){
   const close=new RegExp('</'+tag+'(?=[\\s/>])','ig')
   close.lastIndex=token.lastIndex
   if(!close.exec(source))break
   token.lastIndex=close.lastIndex
  }
 }
 return {tree:new DOMParser().parseFromString(marked+source.slice(last),'text/html'),attr}
}
function locateSource(source,element){
 const {tree,attr}=indexSource(source)
 const path=[]
 for(let n=element;n&&n!==n.ownerDocument.body;n=n.parentElement){
  if(!n.parentElement)return null
  path.unshift([Array.prototype.indexOf.call(n.parentElement.children,n),n])
 }
 let cursor=tree.body
 for(const [i,n] of path){
  const next=n.id&&tree.getElementById(n.id)||cursor.children[i]
  if(!next||next.localName!==n.localName)return null
  cursor=next
 }
 const range=cursor.getAttribute(attr)
 return range?range.split(':').map(Number):null
}
function focusSource(editor,element){
 const info=el('focusInfo')
 const range=locateSource(editor.value,element)
 if(!range){info.textContent='対応する開始タグが見つかりません';return}
 const [start,end]=range
 const prefix=editor.value.slice(0,start),line=prefix.split('\n').length
 const before=prefix.slice(prefix.lastIndexOf('\n')+1)
 info.textContent='<'+element.localName+'>　'+line+' 行 '+(before.length+1)+' 列'
 requestAnimationFrame(()=>{
  if(!editor.isConnected||editor!==el('code')||el('files').value!==file())return
  const style=getComputedStyle(editor)
  const measure=document.createElement('span')
  Object.assign(measure.style,{position:'fixed',visibility:'hidden',whiteSpace:'pre',font:style.font,tabSize:style.tabSize,letterSpacing:style.letterSpacing})
  measure.textContent=before
  document.body.append(measure)
  const x=measure.getBoundingClientRect().width
  measure.remove()
  editor.focus({preventScroll:true})
  editor.setSelectionRange(start,end)
  editor.scrollTop=Math.max(0,(line-1)*parseFloat(style.lineHeight)-editor.clientHeight*.4)
  editor.scrollLeft=Math.max(0,x-editor.clientWidth*.2)
 })
}
