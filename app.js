'use strict'
const $=s=>document.querySelector(s), el=id=>$('#'+id), frame=$('iframe'), paper=el('paper'), outline=el('outline'), scrollBox=el('scroll'), dialog=$('dialog')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=n=>'<i data-lucide="'+n+'"></i>', icons=()=>{lucide.createIcons();document.querySelectorAll('svg[data-lucide]').forEach(s=>s.removeAttribute('data-lucide'))}
const btn=(id,n,t,cls='')=>'<button id="'+id+'" title="'+t+'" aria-label="'+t+'" class="'+cls+'">'+icon(n)+'</button>'
const on=(id,fn)=>el(id).onclick=fn
const enc=s=>fflate.strToU8(s), dec=b=>fflate.strFromU8(b)
let db,project,doc,selected,past=[],future=[],device=0,zoom=0,scale=1,mode='layers',tab='design',preview=false,folded=new Set(),timer,saveTimer,drag,urls={},lastKey,lastTime=0
const widths=[1200,768,390], devices=['monitor','tablet','smartphone'], labels=['デスクトップ','タブレット','スマートフォン']
function toast(t){el('toast').textContent=t;el('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>el('toast').hidden=true,3000)}
function show(t,html){$('strong').textContent=t;el('content').innerHTML=html;icons();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;el('content').scrollTop=0}
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
function request(r){return new Promise((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)})}
const table=()=>db.transaction('sites','readwrite').objectStore('sites')
function status(n,t){el('save').innerHTML=icon(n);el('save').title=t;icons()}
const removed=new Set()
const projectChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('forma-project-removal'):null
function markRemoved(id){
 removed.add(id)
 for(const key of drafts.keys())if(key.startsWith(id+':'))drafts.delete(key)
 if(project?.id===id){clearTimeout(saveTimer);status('cloud-off','削除済み');toast('保存データは削除されました')}
}
if(projectChannel)projectChannel.onmessage=e=>markRemoved(e.data)
function save(){
 clearTimeout(saveTimer)
 if(!project||removed.has(project.id)||project.temporary)return
 project.updated=Date.now()
 if(!db)return status('cloud-off','保存できません。書き出してください')
 const store=table()
 store.transaction.oncomplete=()=>status('circle-check','このブラウザに保存済み')
 store.transaction.onabort=()=>{status('cloud-off','保存失敗');toast('保存できません。書き出してください')}
 store.put(project)
}
function pending(){clearTimeout(saveTimer);saveTimer=setTimeout(save,450);status('cloud','保存中')}
window.addEventListener('pagehide',()=>{if(project)save()})
const drafts=new Map()
const html=()=>'<!doctype html>\n'+doc.documentElement.outerHTML
const pages=()=>Object.keys(project.files).filter(p=>/\.html?$/i.test(p))
const file=()=>project.page
const path=(v,base=file())=>{
 try{let u=new URL(v,new URL(base,'https://local.invalid/'));return u.origin==='https://local.invalid'?decodeURIComponent(u.pathname.slice(1)):null}catch{return null}
}
const mime=p=>({jpg:'jpeg',jpeg:'jpeg',png:'png',gif:'gif',webp:'webp',svg:'svg+xml',avif:'avif'}[p.split('.').pop().toLowerCase()])
function asset(v,base){
 const p=path(v,base)
 if(!p||!Object.hasOwn(project.files,p))return v
 if(!urls[p])urls[p]=URL.createObjectURL(new Blob([project.files[p]],{type:mime(p)?'image/'+mime(p):fontType(p)||'application/octet-stream'}))
 return urls[p]
}
const cssUrls=(s,base)=>s.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/gi,(m,v)=>'url("'+asset(v,base).replaceAll('"','%22')+'")')
function resetUrls(){Object.values(urls).forEach(u=>URL.revokeObjectURL(u));urls={}}
const lastProjectKey='forma-last-project'
function rememberProject(id){
 try{localStorage.setItem(lastProjectKey,id)}catch{}
}
function goHome(){
 if(preview)el('preview').click()
 save()
 startScreen()
}
function startScreen(){
 rememberProject('')
 document.body.classList.remove('wide','wide-left')
 closePanels()
 clearTimeout(saveTimer)
 observer?.disconnect()
 project=null
 resetUrls()
 document.body.classList.add('empty')
 el('name').textContent='プロジェクト'
 icons()
}
function openProject(p){
 rememberProject(p.id)
 document.body.classList.remove('empty')
 panelState()
 if(project)save()
 project=p;resetUrls();el('name').textContent=p.name;dialog.close();openPage(p.page);save()
}
function openPage(p){
 project.page=p;past=[];future=[];folded.clear();tab='design';mode='layers'
 parse(dec(project.files[p]))
 selected=doc.querySelector('main#app header b')||doc.querySelector('body h1')||doc.body.firstElementChild||doc.body
 for(const e of doc.querySelectorAll('header,footer,section,nav,article,details,#list'))if(!e.contains(selected))folded.add(e);for(const e of doc.querySelectorAll('a,button'))folded.add(e)
 scrollBox.scrollTop=0;frame.style.height='800px';render();pending()
}
function parse(s){
 doc=new DOMParser().parseFromString(s,'text/html')
 prepareParcel(doc)
 // The site's custom element skips initialization when a link already exists.
 const source=project.files['site-header.js']
 if(!source||!doc.querySelector('pikki-site-header'))return
 const script=dec(source)
 if(!script.includes('pikki-site-header')||!script.includes('pikki-title'))return
 const name=script.match(/title\.textContent\s*=\s*["']([^"']+)["']/)?.[1]
 if(!name)return
 for(const header of doc.querySelectorAll('pikki-site-header')){
  if(header.childElementCount||header.textContent.trim())continue
  const link=doc.createElement('a')
  link.className='pikki-title';link.setAttribute('href','/')
  link.textContent=name;header.append(link)
 }
}
function snapshot(){return {s:html(),index:[...doc.querySelectorAll('body,body *')].indexOf(selected)}}
function checkpoint(key){
 if(!key||key!==lastKey||Date.now()-lastTime>850){past.push(snapshot());if(past.length>70)past.shift()}
 lastTime=Date.now();lastKey=key;future=[]
}
function restore(from,to){
 if(!from.length)return
 to.push(snapshot());let state=from.pop();parse(state.s);selected=doc.querySelectorAll('body,body *')[state.index]||doc.body;folded.clear();for(const e of doc.querySelectorAll('details,#list'))folded.add(e);lastKey=null;changed()
}
function changed(full=true){
 if(project.temporary)delete project.temporary
 syncParcel(doc);project.files[file()]=enc(html());pending();render(full)
}
const ignored='script,style,link,meta,template,noscript,br,base'
const children=e=>[...e.children].filter(c=>!c.matches(ignored))
function kind(e){
 if(e===doc.body)return ['house',file()==='index.html'?'ホーム':file()]
 if(e.matches('h1,h2,h3,h4,h5,h6'))return ['type','見出し '+e.tagName]
 if(e.matches('img,svg,picture'))return ['image','画像']
 if(e.matches('a,button'))return ['rectangle-horizontal',e.matches('a')&&!e.className?'リンク':'ボタン']
 if(e.matches('header,footer,section,main,article,nav,div'))return ['panels-top-left',({HEADER:'ヘッダー',FOOTER:'フッター',NAV:'ナビゲーション',SECTION:'セクション',ARTICLE:'カード'})[e.tagName]||'コンテナ']
 return ['type','テキスト']
}
const title=e=>e.dataset.name||kind(e)[1]
function select(e,move=false){
 if(!e)return
 selected=e;lastKey=null;mode='layers'
 for(let a=e.parentElement;a;a=a.parentElement)folded.delete(a)
 tree();props();mark(move);icons()
}
function revealLayer(box){
 const row=box.querySelector('.node.on')
 if(!row||!box.clientHeight)return
 const panel=box.getBoundingClientRect(),item=row.getBoundingClientRect()
 if(item.top<panel.top+4||item.bottom>panel.bottom-4){
  box.scrollTop+=item.top-panel.top-(panel.height-item.height)/2
 }
}
function layerName(e){
 if(e.matches('pikki-site-header'))return '共通ヘッダー'
 if(e.matches('a.pikki-title'))return e.textContent
 if(e.dataset.name)return e.dataset.name
 if(e.matches('details'))return e.querySelector('summary b')?.firstChild?.nextSibling?.textContent?.trim()||'詳細'
 if(e.matches('img'))return e.getAttribute('alt')||e.getAttribute('src')?.split('/').pop()?.slice(0,60)||'画像'
 if(e.matches('h1,h2,h3,h4,h5,h6,span,p,small,b,summary'))return e.textContent.trim().slice(0,80)||title(e)
 return title(e)
}
function tree(follow=true){
 for(const id of ['pages','layers'])el(id).classList.toggle('on',mode===id)
 const box=el('tree');box.replaceChildren()
 if(mode==='pages'){
 for(let p of pages()){let b=document.createElement('button');b.className=p===file()?'on':'';b.innerHTML=icon('file')+'<span>'+esc(p)+'</span>';b.onclick=()=>{openPage(p);closePanels()};box.append(b)}
 box.insertAdjacentHTML('beforeend','<button id="newpage">'+icon('plus')+'ページを追加</button>')
 on('newpage',()=>{let p=prompt('ページ名','page.html');if(!p)return;if(!/\.html?$/i.test(p))p+='.html';if(!valid(p)||project.files[p])return toast('別のページ名を指定してください');project.files[p]=enc('<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><h1>新しいページ</h1></body></html>');openPage(p)})
 return
 }
 if(follow)for(let p=selected.parentElement;p;p=p.parentElement)folded.delete(p)
 function draw(e,level){
 let row=document.createElement('div'),kids=e.matches('svg')?[]:children(e),hidden=e.style.display==='none'||e.hidden
 row.className='node'+(selected===e?' on':'')+(hidden?' off':'');row.style.paddingLeft=Math.min(level,5)*12+5+'px'
 row.title=layerName(e)
 if(selected===e)row.setAttribute('aria-current','true')
 else if(e.contains(selected))row.classList.add('ancestor')
 row.innerHTML='<button title="展開">'+(kids.length?icon(folded.has(e)?'chevron-right':'chevron-down'):'')+'</button>'+icon(kind(e)[0])+'<span>'+esc(row.title)+'</span><button title="表示切替" class="vis '+(hidden?'off':'')+'">'+icon(hidden?'eye-off':'eye')+'</button>'
 row.onclick=()=>{select(e,true);closePanels()}
 row.firstChild.onclick=ev=>{ev.stopPropagation();folded.has(e)?folded.delete(e):folded.add(e);tree(false);icons()}
 row.lastChild.onclick=ev=>{ev.stopPropagation();checkpoint();if(hidden){e.hidden=false;e.style.display=e.dataset.formaDisplay||'';delete e.dataset.formaDisplay}else{e.dataset.formaDisplay=e.style.display;e.style.display='none'}changed()}
 row.draggable=e!==doc.body;row.ondragstart=()=>drag=e;row.ondragover=ev=>{ev.preventDefault();row.classList.toggle('nest',ev.shiftKey);row.classList.toggle('drop',!ev.shiftKey)};row.ondragleave=()=>row.classList.remove('drop','nest')
 row.ondrop=ev=>{row.ondragleave();ev.preventDefault();if(!drag||drag.contains(e))return;checkpoint();if(e===doc.body||ev.shiftKey&&e.matches('div,section,article,main,nav,header,footer'))e.append(drag);else e.before(drag);selected=drag;drag=null;changed()}
 row.ondragend=()=>drag=null
 box.append(row);if(!folded.has(e))kids.forEach(k=>draw(k,level+1))
 }
 draw(doc.body,0)
 if(follow)requestAnimationFrame(()=>revealLayer(box))
}
let mapped=new Map(),reverse=new Map(),observer
function viewportCss(css){
 return css.replace(/(\d*\.?\d+)(?:s|d|l)?vh\b/gi,(_,n)=>'calc('+n+' * var(--forma-vh))')
}
let markFrame=0,lastDocument
const internalScroll=new Map()
function syncOutline(event){
 const node=reverse.get(event.target)
 if(node){
  if(event.target.scrollLeft||event.target.scrollTop)internalScroll.set(node,[event.target.scrollLeft,event.target.scrollTop])
  else internalScroll.delete(node)
 }
 if(!markFrame)markFrame=requestAnimationFrame(()=>{markFrame=0;mark()})
}
function paint(full=true){
 const same=lastDocument===doc
 const win=frame.contentWindow
 if(!same)internalScroll.clear()
 lastDocument=doc
 const copy=doc.cloneNode(true)
 mapped.clear();reverse.clear()
 const originals=doc.querySelectorAll('body,body *')
 copy.querySelectorAll('body,body *').forEach((c,i)=>{mapped.set(originals[i],c);reverse.set(c,originals[i])})
 copy.querySelectorAll('script,iframe,object,embed,base,meta[http-equiv],noscript').forEach(e=>e.remove())
 for(const e of copy.querySelectorAll('*')){
 for(const a of [...e.attributes])if(/^on|^srcset$|^autofocus$/i.test(a.name))e.removeAttribute(a.name)
 if(e.matches('link')){
 let p=path(e.getAttribute('href'));if(e.rel==='stylesheet'&&project.files[p]){let s=copy.createElement('style');s.textContent=viewportCss(cssUrls(dec(project.files[p]),p));e.replaceWith(s)}else e.remove()
 }
 if(e.matches('style')&&e.isConnected)e.textContent=cssUrls(e.textContent,file())
 if(e.hasAttribute('style'))e.setAttribute('style',cssUrls(e.getAttribute('style'),file()))
 if(e.matches('style'))e.textContent=viewportCss(e.textContent)
 if(e.hasAttribute('style'))e.setAttribute('style',viewportCss(e.getAttribute('style')))
 if(e.matches('img'))e.loading='eager'
 if(e.hasAttribute('src'))e.setAttribute('src',asset(e.getAttribute('src')))
 }
 const view=frame.contentDocument
 observer?.disconnect()
 view.documentElement.replaceChildren(copy.head,copy.body)
 for(const a of [...view.documentElement.attributes])view.documentElement.removeAttribute(a.name)
 for(const a of copy.documentElement.attributes)if(!a.name.startsWith('on'))view.documentElement.setAttribute(a.name,a.value)
 view.onclick=ev=>{
 ev.preventDefault();let target=ev.target.closest('svg')||ev.target
 if(!preview){select(reverse.get(target));return}
 const link=target.closest('a');if(!link)return
 const href=link.getAttribute('href')||'',p=path(href)
 if(p!==file()&&pages().includes(p))openPage(p)
 if(href.includes('#')){let id=href.split('#')[1];if(!id)scrollBox.scrollTop=0;else mapped.get(doc.getElementById(id))?.scrollIntoView()}
 else if(!pages().includes(p))toast('外部リンクは書き出し後に利用できます')
 }
 view.onsubmit=e=>e.preventDefault()
 view.ondblclick=()=>{if(!preview){togglePanel('right',true);el('text')?.focus();el('text')?.select()}}
 view.onkeydown=keys
 view.documentElement.style.setProperty('overflow','clip','important')
 view.body.style.setProperty('overflow','visible','important')
 view.body.style.setProperty('max-height','none','important')
 if(!same)frame.style.height='400px'
 view.querySelectorAll('img').forEach(img=>{if(!img.complete)img.addEventListener('load',()=>requestAnimationFrame(resize),{once:true})})
 observer=new ResizeObserver(()=>resize());observer.observe(view.body);view.fonts.ready.then(()=>{if(view.body)mark()})
 resize()
 win.scrollTo({left:0,top:0,behavior:'instant'})
 for(const [node,[left,top]] of internalScroll){
  const copy=mapped.get(node)
  if(copy)copy.scrollTo({left,top,behavior:'instant'})
  else internalScroll.delete(node)
 }
 mark()
 if(full)props()
}
function resize(){
 if(!project)return
 let w=widths[device],avail=scrollBox.clientWidth*(preview?1:.92)
 scale=zoom||Math.min(avail/w,preview&&device===0?2:1)
 frame.contentDocument.documentElement.style.setProperty('--forma-vh',([8,10.24,8.44][device])+'px')
 frame.style.width=w+'px';frame.style.transform='scale('+scale+')'
 const body=frame.contentDocument.body
 // Absolute children can extend far beyond the body box.
 const root=body.ownerDocument.documentElement
 const content=Math.max(body.offsetHeight+body.offsetTop,body.scrollHeight)
 const extent=root.scrollHeight
 const h=Math.min(60000,Math.ceil(Math.max(400,content,extent)))
 if(parseInt(frame.style.height)!==h)frame.style.height=h+'px'
 paper.style.width=w*scale+'px';paper.style.height=h*scale+'px'
 el('zoom').textContent=Math.round(scale*100)+'%'
 el('caption').innerHTML=icon('file')+'<span>'+esc(file()==='index.html'?'ホーム':file())+'</span><small>'+w+' px</small>'
 icons();mark()
}
function mark(move=false){
 const target=mapped.get(selected)
 if(move)target?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
 let r=target?.getBoundingClientRect()
 outline.hidden=!r||!r.width||!r.height
 if(outline.hidden)return
 let top=0,left=0,bottom=frame.clientHeight,right=frame.clientWidth
 for(let parent=target.parentElement;parent&&parent!==frame.contentDocument.documentElement;parent=parent.parentElement){
  const style=frame.contentWindow.getComputedStyle(parent)
  if(style.overflowX==='visible'&&style.overflowY==='visible')continue
  const box=parent.getBoundingClientRect()
  if(style.overflowY!=='visible'){top=Math.max(top,box.top);bottom=Math.min(bottom,box.bottom)}
  if(style.overflowX!=='visible'){left=Math.max(left,box.left);right=Math.min(right,box.right)}
 }
 if(r.bottom<=top||r.top>=bottom||r.right<=left||r.left>=right){outline.hidden=true;return}
 const clips=[top-r.top,r.right-right,r.bottom-bottom,left-r.left]
 outline.style.clipPath=clips.some(v=>v>0)?'inset('+clips.map(v=>v>0?v*scale+'px':'-32px').join(' ')+')':''
 Object.assign(outline.style,{left:r.left*scale+'px',top:r.top*scale+'px',width:r.width*scale+'px',height:r.height*scale+'px'})
 outline.firstChild.textContent=selected.localName.toUpperCase()
 if(move)outline.scrollIntoView({block:'nearest',inline:'nearest'})
}
function render(full=true){
 el('undo').disabled=!past.length;el('redo').disabled=!future.length
 if(full)tree()
 else{
  const row=el('tree').querySelector('.node.on')
  if(row)row.querySelector('span').textContent=row.title=layerName(selected)
 }
 paint(full);icons()
}
const group=(t,s)=>'<div class="group"><div class="head">'+t+'</div>'+s+'</div>'
const row=s=>'<div class="row">'+s+'</div>'
const input=(id,v,extra='')=>'<input id="'+id+'" value="'+esc(v)+'" '+extra+'>'
const field=(id,t,v,end='')=>'<label class="field">'+t+input(id,v)+' '+end+'</label>'
const options=(id,list,v)=>'<select id="'+id+'">'+list.map(([a,b])=>'<option value="'+esc(a)+'" '+(a==v?'selected':'')+'>'+esc(b||a)+'</option>').join('')+'</select>'
const hex=c=>'#'+(c.match(/\d+/g)||[0,0,0]).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('')
const color=(id,c)=>'<div class="field">'+input(id,hex(c),'type="color"')+input(id+'Hex',c==='rgba(0, 0, 0, 0)'?'transparent':hex(c))+'</div>'
const px=n=>Math.round(parseFloat(n)*10)/10||0
const unit=v=>v.trim()!==''&&isFinite(v)?v+'px':v
function textParts(element){
 const parts=[]
 const heading=element.matches('h1,h2,h3,h4,h5,h6')
 function visit(parent){
  for(const node of parent.childNodes){
   if(node.nodeType===3&&node.data.trim()){
    const [,before,value,after]=node.data.match(/^(\s*)([\s\S]*?)(\s*)$/)
    const id=parts.length?'fragment'+parts.length:'text'
    const label=heading?(parts.length?'見出し内のテキスト '+(parts.length+1):'見出し'):'テキスト '+(parts.length+1)
    parts.push({id,label,value,set(v){node.data=before+v+after}})
   }else if(heading&&node.nodeType===1&&!node.matches('script,style,svg,template'))visit(node)
  }
 }
 visit(element)
 return parts
}
function props(){
 let wide=tab==='source'
 document.body.classList.toggle('wide',wide)
 if(!wide)document.body.classList.remove('wide-left')
 panelState();requestAnimationFrame(resize)
 for(let id of ['design','source'])el(id).classList.toggle('on',tab===id)
 let box=el('props'),e=selected,target=mapped.get(e)
 if(tab==='source'){
 let files=Object.keys(project.files).filter(p=>/\.(html?|css|js|json|svg|txt|mjs)$/i.test(p))
 box.innerHTML=group('ソース編集',options('files',files.map(p=>[p]),file())+'<div class="head"><span id="focusInfo" class="muted"></span><button id="refocus" title="選択要素のコードへ移動">'+icon('locate-fixed')+'</button></div><textarea id="code" wrap="off" class="code" spellcheck="false"></textarea><button class="primary" id="apply">変更を適用</button><span class="muted">JavaScript は編集・プレビュー中は停止します。適用前の変更は保存されません。</span>')
 let load=()=>{let k=project.id+':'+el('files').value;el('code').value=drafts.get(k)??dec(project.files[el('files').value]);el('code').oninput=()=>drafts.set(k,el('code').value)
 if(el('files').value===file())focusSource(el('code'),selected)
 else el('focusInfo').textContent='HTML の選択位置へ戻る'
 }
 load();el('files').onchange=load
 on('refocus',()=>{el('files').value=file();load()})
 on('apply',()=>{let p=el('files').value,s=el('code').value
 drafts.delete(project.id+':'+p);if(p===file()){const index=[...doc.body.querySelectorAll('*')].indexOf(selected),id=selected.id,tag=selected.localName
 checkpoint();parse(s)
 const next=(id&&doc.getElementById(id))||doc.body.querySelectorAll('*')[index]
 selected=next?.localName===tag?next:doc.body;changed()}else{project.files[p]=enc(s);resetUrls();pending();paint()}
 toast('変更を適用しました')});return
 }
 if(!target)return
 const mixed=children(e).length>0
 const parts=mixed?textParts(e):[]
 let c=frame.contentWindow.getComputedStyle(target),textable=parts.length>0||!e.matches('svg,img,video,hr,input,textarea')&&!mixed
 let txt=[...e.childNodes].map(n=>n.nodeType===3?n.data:n.nodeName==='BR'?'\n':'').join('')
 let font=c.fontFamily.split(',')[0].replace(/["']/g,''),weight=c.fontWeight
 let s=group('<span>'+icon(kind(e)[0])+'　'+esc(title(e))+'</span>'+btn('rename','pencil','レイヤー名を変更')+btn('duplicate','copy','複製')+btn('delete','trash-2','削除'),
 (mixed?parts.map((part,i)=>'<label>'+part.label+'<textarea id="'+part.id+'" rows="2">'+esc(part.value)+'</textarea></label>').join(''):textable?'<textarea id="text" rows="2" aria-label="テキスト">'+esc(txt)+'</textarea>':'')+
 (e.matches('a')?field('href','リンク',e.getAttribute('href')):'')+
 (e.matches('img')?field('src','画像',e.getAttribute('src'))+field('alt','説明',e.alt)+'<button id="replace">画像を変更</button>':''))
 if(textable){
 s+=group('タイポグラフィ',options('fontFamily',[...new Set([font,...importedFonts(),'Georgia','Times New Roman','Arial','Helvetica Neue','Verdana','Hiragino Sans','Hiragino Mincho ProN','Yu Gothic','Yu Mincho','sans-serif','serif','monospace'])].map(f=>[f]),font)+'<button id="fontAdd">'+icon('plus')+'フォントを追加</button>'+
 row(options('fontWeight',[[100,'Thin'],[200,'Extra Light'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'Semibold'],[700,'Bold'],[800,'Extra Bold'],[900,'Black']],weight)+field('fontSize','',px(c.fontSize),'px'))+
 row(field('lineHeight',icon('move-vertical'),c.lineHeight==='normal'?'normal':px(c.lineHeight))+field('letterSpacing',icon('move-horizontal'),px(c.letterSpacing)))+
 '<div class="seg row">'+['left','center','right','justify'].map((a,i)=>btn('align-'+a,'align-'+a,['左揃え','中央揃え','右揃え','両端揃え'][i],c.textAlign===a||(!i&&c.textAlign==='start')?'on':'')).join('')+'</div>'+
 row(btn('bold','bold','太字',weight>=600?'on':'')+btn('italic','italic','斜体',c.fontStyle==='italic'?'on':'')+btn('underline','underline','下線',c.textDecorationLine.includes('underline')?'on':'')))
 }
 s+=group('カラー','<label>文字色</label>'+color('color',c.color)+'<label>背景色</label>'+color('backgroundColor',c.backgroundColor)+(c.backgroundImage!=='none'?'<button id="background">背景画像を変更</button>':''))
 s+=group('レイアウト',row(field('width','W',e.style.width||'auto')+field('height','H',e.style.height||'auto'))+'<label>内側の余白</label>'+row(['Top','Right','Bottom','Left'].map(n=>field('padding'+n,'',px(c['padding'+n]))).join(''))+'<label>外側の余白</label>'+row(['Top','Right','Bottom','Left'].map(n=>field('margin'+n,'',px(c['margin'+n]))).join(''))+field('borderRadius','角丸',px(c.borderRadius),'px')+field('opacity','不透明度',c.opacity*100,'%')+options('display',[...new Set([c.display,'block','inline','inline-block','grid','flex','none'])].map(f=>[f]),c.display)+'<button id="clearStyle">インラインスタイルを解除</button>')
 box.innerHTML=s
 const edit=(id,fn)=>{if(el(id))el(id).oninput=ev=>{checkpoint(id);fn(ev.target.value);changed(false)}}
 if(mixed)parts.forEach(part=>edit(part.id,v=>part.set(v)))
 else edit('text',v=>{let svg=e.querySelector('svg');e.replaceChildren();v.split('\n').forEach((line,i)=>{if(i)e.append(doc.createElement('br'));e.append(line)});if(svg)e.append(svg)})
 for(let p of ['href','src','alt'])edit(p,v=>e.setAttribute(p,v))
 if(textable)on('fontAdd',fontsDialog)
 edit('fontFamily',v=>e.style.fontFamily=importedFonts().includes(v)?JSON.stringify(v):v)
 for(let p of ['fontWeight','display'])edit(p,v=>e.style[p]=v)
 for(let p of ['fontSize','lineHeight','letterSpacing','width','height','borderRadius',...['padding','margin'].flatMap(k=>['Top','Bottom','Left','Right'].map(n=>k+n))])edit(p,v=>e.style[p]=unit(v))
 edit('opacity',v=>e.style.opacity=Math.max(0,Math.min(1,v/100)))
 for(let p of ['color','backgroundColor']){
 edit(p,v=>{e.style[p]=v;el(p+'Hex').value=v})
 edit(p+'Hex',v=>{if(CSS.supports('color',v)){e.style[p]=v;if(/^#[\da-f]{6}$/i.test(v))el(p).value=v}})
 }
 function style(p,v){checkpoint();e.style[p]=v;changed()}
 if(textable){
 for(let a of ['left','center','right','justify'])on('align-'+a,()=>style('textAlign',a))
 on('bold',()=>style('fontWeight',weight>=600?'400':'700'))
 on('italic',()=>style('fontStyle',c.fontStyle==='italic'?'normal':'italic'))
 on('underline',()=>style('textDecoration',c.textDecorationLine.includes('underline')?'none':'underline'))
 }
 on('clearStyle',()=>{checkpoint();e.removeAttribute('style');changed()})
 on('rename',()=>{let n=prompt('レイヤー名',title(e));if(n){checkpoint();e.dataset.name=n;changed()}})
 on('duplicate',duplicate);on('delete',removeElement)
 el('duplicate').disabled=el('delete').disabled=e===doc.body
 if(el('replace'))on('replace',()=>picture(v=>e.setAttribute('src',v)))
 if(el('background'))on('background',()=>picture(v=>{e.style.backgroundImage=c.backgroundImage.replace(/url\(.*?\)/g,'url("'+v+'")')}))
 icons()
}
function duplicate(){if(selected===doc.body)return;checkpoint();let n=selected.cloneNode(true);n.removeAttribute('id');selected.after(n);selected=n;changed();mark(true)}
function removeElement(){if(selected===doc.body)return;checkpoint();let p=selected.parentElement;selected.remove();selected=p;changed()}
function choose(accept,fn){
 let i=el('pick');i.accept=accept;i.value='';i.onchange=async()=>{if(!i.files[0])return;try{await fn(i.files[0])}catch(err){console.error(err);toast('読み込めませんでした。形式を確認してください')}};i.click()
}
function picture(fn){
 choose('image/jpeg,image/png,image/webp,image/gif',async f=>{
 let p='image-'+Date.now()+'.'+f.name.split('.').pop().replace(/\W/g,'')
 project.files[path(p)]=new Uint8Array(await f.arrayBuffer());checkpoint();fn(p);changed()
 })
}
function insert(t){
 let e=doc.createElement(t)
 if(t==='img'){picture(v=>{e.setAttribute('src',v);e.style.maxWidth='100%';place(e)});return}
 checkpoint()
 if(t==='a'){e.setAttribute('href','#');e.style.cssText='display:inline-block;background:#7252ed;color:white;padding:12px 22px;border-radius:8px;text-decoration:none';e.textContent='ボタン'}
 else if(t==='section')e.innerHTML='<h2>新しいセクション</h2><p>テキストを入力</p>'
 else if(t!=='hr')e.textContent=t==='h2'?'新しい見出し':'テキストを入力'
 place(e);changed();mark(true)
}
function place(e){
 if(selected.matches('body,div,section,header,footer,main,article,nav')){selected.append(e);folded.delete(selected)}else selected.after(e)
 selected=e;mode='layers';tab='design';dialog.close();closePanels()
}
function add(){
 show('要素を追加','<span class="muted">選択したコンテナの中、または選択要素の直後に追加します。</span>'+[['h2','heading','見出し'],['p','type','テキスト'],['img','image','画像'],['a','rectangle-horizontal','ボタン'],['section','panels-top-left','セクション'],['hr','minus','区切り線']].map(([t,i,l])=>'<button data-add="'+t+'">'+icon(i)+l+'</button>').join(''))
 for(let b of document.querySelectorAll('[data-add]'))b.onclick=()=>insert(b.dataset.add)
}
function valid(p){return p&&!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').some(a=>['..','.','__proto__','constructor','prototype',''].includes(a))}
function create(name,files){
 let list=Object.keys(files).filter(p=>/\.html?$/i.test(p))
 if(!list.length){dialog.close();return toast('HTML ファイルが見つかりません')}
 let page=list.find(p=>p==='index.html')||list.find(p=>p.endsWith('/index.html'))||list[0]
 openProject({name,id:crypto.randomUUID(),files,page})
}
function importSite(){
 sitesDialog()
 on('loadText',()=>{if(el('paste').value.trim())create('読み込んだサイト',{'index.html':enc(el('paste').value)})})
 on('upload',()=>choose('.zip,.html,.htm',async f=>{
 dialog.close();let bytes=new Uint8Array(await f.arrayBuffer()),files={},size=0
 if(/\.zip$/i.test(f.name)){
 let zip=fflate.unzipSync(bytes,{filter:x=>{if(!valid(x.name)||/(^|\/)(\.git|\.openai|__MACOSX|\.env[^/]*)(\/|$)/.test(x.name))return false;size+=x.originalSize;if(size>80000000)throw Error('Too large');return true}})
 let keys=Object.keys(zip),root=keys.find(p=>/(^|\/)index\.html$/i.test(p))?.replace(/index\.html$/i,'')
 if(root&&keys.every(p=>p.startsWith(root)))zip=Object.fromEntries(Object.entries(zip).map(([p,b])=>[p.slice(root.length),b]))
 files=Object.fromEntries(Object.entries(zip).filter(([p])=>valid(p)))
 }else files['index.html']=bytes
 create(f.name.replace(/\.[^.]+$/,''),files)
 }))
}
async function sample(){
 let files={}
 await Promise.all(['sample.html','ridge.jpg','valley.jpg','lake.jpg','peak.jpg'].map(async p=>{let r=await fetch(p);if(!r.ok)throw Error(p);files[p==='sample.html'?'index.html':p]=new Uint8Array(await r.arrayBuffer())}))
 create('Aether Travel',files)
}
async function projects(){
 save();let list=db?await request(table().getAll()):[]
 const rows=list.map((p,i)=>'<div class="savedProject"><button id="p'+i+'" title="'+esc(p.name)+'">'+icon(p.id===project?.id?'check':'file')+'<span>'+esc(p.name)+'<small>'+new Date(p.updated).toLocaleString('ja-JP')+'</small></span></button>'+btn('removeProject'+i,'trash-2',esc(p.name)+' を削除','removeProject')+'</div>').join('')+(list.length?'':'<div class="muted">保存したサイトはありません</div>')
 show('プロジェクト',`
  <div class="startActions">
   <button id="new">${icon('plus')}新規作成</button>
   <button id="load" class="primary">${icon('folder-open')}サイトを読み込む</button>
  </div>
  <button id="changeName">${icon('pencil')}現在の名前を変更</button>
  <div class="savedHeader">
   <span class="muted" id="savedTitle">保存したサイト</span>
   <button id="template" title="サンプルを新規プロジェクトとして開く">${icon('mountain')}サンプルページ</button>
  </div>
  <div id="savedList" role="region" aria-labelledby="savedTitle" tabindex="0">${rows}</div>`)
 list.forEach((p,i)=>{
  on('p'+i,()=>openProject(p))
  on('removeProject'+i,()=>{
   show('保存したサイトを削除', '<p>「'+esc(p.name)+'」をこのブラウザから削除します。保存した画像やフォントも削除され、元に戻せません。公開サイトには影響しません。</p><div class="row"><button id="cancelRemove">キャンセル</button><button id="confirmRemove">削除する</button></div>')
   on('cancelRemove',projects)
   on('confirmRemove',async()=>{
    const button=el('confirmRemove');button.disabled=true
    try{
     const store=table()
     await new Promise((ok,fail)=>{
      store.transaction.oncomplete=ok;store.transaction.onabort=fail
      store.delete(p.id)
     })
     markRemoved(p.id);projectChannel?.postMessage(p.id)
     if(project?.id===p.id){
      const next=list.filter(x=>!removed.has(x.id)).sort((a,b)=>b.updated-a.updated)[0]
      if(next)openProject(next)
      else startScreen()
     }
     await projects();el('content').insertAdjacentHTML('afterbegin','<div role="status">削除しました</div>')
    }catch{button.disabled=false;button.textContent='再試行'}
   })
  })
 })
 on('load',importSite);on('template',sample)
 if(!project)el('changeName').remove()
 else on('changeName',()=>projectNameDialog(true))
 on('new',newProject)
}
function newProject(){projectNameDialog(false)}
function projectNameDialog(rename){
 const modal=document.createElement('dialog')
 modal.id='projectNameDialog'
 modal.setAttribute('aria-labelledby','nameHeading')
 modal.innerHTML=`<form>
  <strong id="nameHeading">${rename?'プロジェクト名を変更':'新規作成'}</strong>
  <label for="projectNameInput">プロジェクト名</label>
  <input id="projectNameInput" autocomplete="off" autofocus>
  <div><button type="button" id="cancelName">キャンセル</button>
  <button class="primary" type="submit">${rename?'変更する':'作成する'}</button></div>
 </form>`
 document.body.append(modal)
 const input=modal.querySelector('input'),submit=modal.querySelector('[type=submit]')
 input.value=rename?project.name:'無題のサイト'
 input.oninput=()=>{submit.disabled=!input.value.trim()}
 input.oninput()
 modal.querySelector('#cancelName').onclick=()=>modal.close()
 modal.onclose=()=>modal.remove()
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const n=input.value.trim()
  if(!n)return
  modal.close()
  if(rename){
   delete project.temporary
   project.name=n
   el('name').textContent=n
   save()
   dialog.close()
  }else create(n,{'index.html':enc('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(n)+'</title></head><body><section style="padding:6%"><h1>新しいサイト</h1><p>テキストを入力</p></section></body></html>')})
 }
 modal.showModal()
 input.select()
}
function download(bytes,name){
 let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([bytes]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);dialog.close()
}
function exportSite(){
 show('書き出し','<button id="githubPublish">'+icon('github')+'GitHub にコミットして公開</button><button id="zip" class="primary">'+icon('folder-archive')+'サイト全体を ZIP で保存</button><button id="single">'+icon('file-code')+'現在の HTML のみ保存</button><button id="copy">'+icon('copy')+'HTML をコピー</button><div class="muted">画像・CSS を含める場合は ZIP を選択してください。既存の ChatGPT Sites に反映するには、編集版を ChatGPT に添付し、対象サイトと変更内容を指定してください。書き出しには元のスクリプトが含まれます。</div>')
 on('githubPublish',githubPublish)
 on('zip',()=>download(fflate.zipSync(project.files,{level:3}),project.name+'.zip'))
 on('single',()=>download(project.files[file()],file().split('/').pop()))
 on('copy',async()=>{try{await navigator.clipboard.writeText(dec(project.files[file()]));dialog.close();toast('コピーしました')}catch{el('content').innerHTML='<textarea rows="10">'+esc(dec(project.files[file()]))+'</textarea>';$('dialog textarea').select()}})
}
const largeScreen=matchMedia('(min-width:951px)')
function panelState(){
 for(const [id,key] of [['left','toggleL'],['right','toggleR']]){
  const button=el(key)
  if(!button)continue
  const shown=getComputedStyle(el(id)).display!=='none'
  const label=(id==='left'?'左':'右')+'パネルを'+(shown?'隠す':'表示')
  button.title=label;button.setAttribute('aria-label',label)
  button.setAttribute('aria-expanded',String(shown));button.setAttribute('aria-controls',id)
  button.classList.toggle('collapsed',!shown)
 }
}
function togglePanel(id,show){
 const body=document.body
 const open=show??(getComputedStyle(el(id)).display==='none')
 if(largeScreen.matches){
  body.classList.toggle('hide-'+id,!open)
  if(id==='left'&&body.classList.contains('wide'))body.classList.toggle('wide-left',open)
  try{localStorage.setItem('forma-hide-'+id,String(!open))}catch{}
 }else{
  el(id==='left'?'right':'left').classList.remove('open')
  el(id).classList.toggle('open',open)
 }
 panelState()
 if(project)resize()
 if(open&&id==='left')revealLayer(el('tree'))
}
function closePanels(){
 for(let id of ['left','right'])el(id).classList.remove('open')
 panelState()
}
function keys(e){
 if(!project)return
 if(document.querySelector('dialog[open]'))return
 if(e.target.id==='code'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();el('apply').click();return}
 if(e.target.matches?.('.field input')&&['ArrowUp','ArrowDown'].includes(e.key)&&isFinite(e.target.value)){
 e.preventDefault();e.target.value=+(+e.target.value+(e.shiftKey?10:1)*(e.key==='ArrowUp'?1:-1)).toFixed(2);e.target.dispatchEvent(new Event('input'));return
 }
 if(e.target.closest?.('input,textarea,select,[contenteditable]'))return
 let mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase()
 if(k==='escape'){closePanels();if(preview)el('preview').click();return}
 if(preview)return
 if(e.altKey&&['arrowup','arrowdown'].includes(k)&&selected!==doc.body){
 let up=k==='arrowup',next=up?selected.previousElementSibling:selected.nextElementSibling
 if(next){checkpoint();if(up)next.before(selected);else next.after(selected);changed();mark(true)}
 }else if(mod&&k==='z')el(e.shiftKey?'redo':'undo').click()
 else if(mod&&k==='d')duplicate()
 else if(mod&&k==='s'){save();toast('ブラウザに保存しました')}
 else if(k==='delete'||k==='backspace')removeElement()
 else return
 e.preventDefault()
}
function setup(){
 frame.contentWindow.addEventListener('scroll',syncOutline,{capture:true,passive:true})
 frame.contentDocument.addEventListener('scroll',syncOutline,{capture:true,passive:true})
 scrollBox.addEventListener('scroll',syncOutline,{passive:true})
 installTheme()
 el('devices').innerHTML=devices.map((n,i)=>btn('device'+i,n,labels[i],i?'':'on')).join('')+'<b></b><button id="zoom" title="ズーム"></button>'
 el('history').innerHTML=btn('undo','undo-2','元に戻す ⌘Z')+btn('redo','redo-2','やり直す ⇧⌘Z')
 el('palette').innerHTML=btn('toggleL','panel-left','左パネル')+'<b class="divider"></b>'+btn('insert','plus','要素を追加')+btn('type','type','テキスト')+btn('pic','image','画像')+btn('block','square','セクション')+'<b></b>'+btn('codeView','code-xml','コード編集')+'<b class="divider"></b>'+btn('toggleR','panel-right','右パネル')
 devices.forEach((_,i)=>on('device'+i,()=>{el('device'+device).classList.remove('on');device=i;el('device'+i).classList.add('on');zoom=0;resize()}))
 on('zoom',()=>{let z=[0,.25,.5,.75,1,1.25,1.5,2];show('ズーム',z.map((v,i)=>'<button id="z'+i+'">'+(v?v*100+'%':'画面に合わせる')+'</button>').join(''));z.forEach((v,i)=>on('z'+i,()=>{zoom=v;resize();dialog.close()}))})
 for(const id of ['left','right']){
  try{document.body.classList.toggle('hide-'+id,localStorage.getItem('forma-hide-'+id)==='true')}catch{}
 }
 const toolsButton=el('togglePalette')
 function showTools(visible){
  document.body.classList.toggle('hide-tools',!visible)
  toolsButton.setAttribute('aria-expanded',String(visible))
  toolsButton.title=visible?'操作パネルを非表示':'操作パネルを表示'
  toolsButton.classList.toggle('on',visible)
 }
 let toolsVisible=true
 try{toolsVisible=localStorage.getItem('forma-hide-tools')!=='true'}catch{}
 showTools(toolsVisible)
 toolsButton.onclick=()=>{
  const visible=document.body.classList.contains('hide-tools')
  showTools(visible)
  try{localStorage.setItem('forma-hide-tools',String(!visible))}catch{}
  if(project)requestAnimationFrame(resize)
 }
 on('toggleL',()=>togglePanel('left'))
 on('toggleR',()=>togglePanel('right'))
 panelState()
 on('undo',()=>restore(past,future));on('redo',()=>restore(future,past))
 on('project',projects);on('brand',goHome);on('startNew',newProject);on('export',exportSite);on('startImport',importSite);on('startProjects',projects)
 for(let id of ['layers','pages'])on(id,()=>{mode=id;tree();icons()})
 for(let id of ['design','source'])on(id,()=>{tab=id;props();icons()})
 on('codeView',()=>{togglePanel('right',true);el(tab==='source'?'design':'source').click()})
 on('preview',()=>{
 preview=!preview;document.body.classList.toggle('preview',preview);closePanels()
 el('preview').innerHTML=icon(preview?'x':'play')+'<span>'+(preview?'編集に戻る':'プレビュー')+'</span>';zoom=0;resize()
 })
 on('insert',add);on('add',add);on('type',()=>insert('p'));on('pic',()=>insert('img'));on('block',()=>insert('section'))
 document.onkeydown=keys
 window.onresize=()=>{panelState();if(project)resize()}
}
async function init(){
 setup()
 try{
  const r=indexedDB.open('forma',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('sites',{keyPath:'id'})
  db=await request(r)
  const previous=await previousProject()
  if(previous&&previous.files?.[previous.page])openProject(previous)
  else startScreen()
 }catch{
  startScreen()
  toast('保存したプロジェクトを復元できませんでした')
 }finally{document.body.classList.remove('starting')}
}
async function previousProject(){
 let id
 try{id=localStorage.getItem(lastProjectKey)}catch{return null}
 if(id==='')return null
 if(id)return request(table().get(id))
 // Older versions did not track which project was open.
 const saved=await request(table().getAll())
 return saved.sort((a,b)=>b.updated-a.updated)[0]
}
frame.onload=()=>{frame.onload=null;init()}
frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob: data: https:; style-src 'unsafe-inline'; font-src blob: data:; form-action 'none'; base-uri 'none'"><body></body>`
function desktop(){
 for(let id of ['left','right']){
  let grip=document.createElement('div')
  grip.className='grip';grip.title='ドラッグで幅を調整・ダブルクリックでリセット'
  el(id).append(grip)
  grip.onpointerdown=e=>{
   e.preventDefault();grip.setPointerCapture(e.pointerId);grip.classList.add('dragging')
   grip.onpointermove=m=>{
    let w=id==='left'?m.clientX:innerWidth-m.clientX
    document.body.style.setProperty('--'+id,Math.min(innerWidth*.35,Math.max(id==='left'?205:265,w))+'px');resize()
   }
  }
  grip.onlostpointercapture=()=>{grip.classList.remove('dragging');grip.onpointermove=null}
  grip.ondblclick=()=>{document.body.style.removeProperty('--'+id);resize()}
 }
 el('left').insertAdjacentHTML('beforeend','<button id="help">'+icon('keyboard')+'ショートカット</button>')
 on('help',()=>show('PC での操作',[
 ['保存','⌘ / Ctrl + S'],['元に戻す','⌘ / Ctrl + Z'],['やり直す','⇧ + ⌘ / Ctrl + Z'],['複製','⌘ / Ctrl + D'],['削除','Delete'],['前後に移動','Alt + ↑ / ↓'],['数値を増減','↑ / ↓ ・ Shift で 10 刻み'],['テキストを編集','ダブルクリック'],['要素を並べ替え','レイヤーをドラッグ'],['コンテナに入れる','Shift + ドロップ'],['幅を調整','左右の境界をドラッグ'],['プレビュー終了','Esc']].map(([k,v])=>'<div class="head">'+k+'<span class="muted">'+v+'</span></div>').join('')))
 ;[...outline.querySelectorAll('u')].forEach((h,i)=>{
 h.onpointerdown=e=>{
  e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId)
  const r=mapped.get(selected).getBoundingClientRect()
  let started=false
  h.onpointermove=m=>{
   if(!started){checkpoint();started=true}
   let w=Math.max(8,r.width+(m.clientX-e.clientX)/scale*(i%2?1:-1)),height=Math.max(8,r.height+(m.clientY-e.clientY)/scale*(i>=2?1:-1))
   Object.assign(selected.style,{width:Math.round(w)+'px',height:Math.round(height)+'px',boxSizing:'border-box'})
   if(frame.contentWindow.getComputedStyle(mapped.get(selected)).display==='inline')selected.style.display='inline-block'
   mapped.get(selected).style.cssText=cssUrls(selected.style.cssText,file());mark()
  }
  h.onlostpointercapture=()=>{h.onpointermove=null;if(started)changed()}
 }
 })
}
desktop()
