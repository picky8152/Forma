function decodePage(bytes,header){
 const prefix=new TextDecoder('latin1').decode(bytes.subarray(0,4096))
 const charset=header||prefix.match(/<meta\b[^>]*?charset\s*=\s*["']?([\w.-]+)/i)?.[1]||'utf-8'
 try{return new TextDecoder(charset).decode(bytes)}catch{return dec(bytes)}
}
function staticDocument(result,url){
 const page=new DOMParser().parseFromString(decodePage(result.bytes,result.charset),'text/html')
 if(page.querySelector('meta[http-equiv="refresh" i]'))throw Error('redirect')
 if(!sitesHost(url)){
  page.querySelectorAll('script,object,embed,iframe,link:not([rel="stylesheet"]),template').forEach(n=>n.remove())
  for(const node of page.querySelectorAll('*')){
   for(const a of [...node.attributes]){
    if(/^on|^srcdoc$|^ping$|^formaction$|^action$|^srcset$|^nonce$|^integrity$/i.test(a.name)||/^\s*(javascript|vbscript):/i.test(a.value))node.removeAttribute(a.name)
   }
  }
 }
 page.querySelectorAll('meta[charset],meta[http-equiv="Content-Type" i]').forEach(n=>n.remove())
 const meta=page.createElement('meta');meta.setAttribute('charset','utf-8');page.head.prepend(meta)
 const base=new URL(page.querySelector('base[href]')?.getAttribute('href')||url.href,url)
 if(!sitesHost(url)){
  page.querySelectorAll('base').forEach(n=>n.remove())
  for(const [selector,key] of [['a[href]','href'],['img[src],source[src]','src'],['link[href]','href'],['video[poster]','poster']]){
   for(const n of page.querySelectorAll(selector)){
    const v=n.getAttribute(key)
    if(!v||v.startsWith('#'))continue
    try{
     const u=new URL(v,base)
     if(!['http:','https:','mailto:','tel:'].includes(u.protocol)&&!(key==='src'&&/^data:image\//i.test(v)))n.removeAttribute(key)
     else n.setAttribute(key,u.href)
    }catch{n.removeAttribute(key)}
   }
  }
  for(const n of page.querySelectorAll('[background]')){
   const u=new URL(n.getAttribute('background'),base)
   if(u.origin===url.origin)n.style.backgroundImage='url("'+u.href+'")'
   n.removeAttribute('background')
  }
 }
 return page
}
async function flattenFrames(page,url,get,local=false){
 const frameset=page.querySelector('frameset')
 if(!frameset)return page
 const frames=[...frameset.querySelectorAll('frame[src]')]
 if(!frames.length||frames.length>12)throw Error('frames')
 const result=new DOMParser().parseFromString('<!doctype html><html><head><meta charset="utf-8"></head><body><main></main></body></html>','text/html')
 result.title=page.title
 const grid=result.querySelector('main'),cols=frameset.hasAttribute('cols')
 result.body.style.margin='0'
 grid.style.display='grid'
 grid.style.minHeight='100vh'
 const widths=(frameset.getAttribute(cols?'cols':'rows')||'').split(',')
 grid.style[cols?'gridTemplateColumns':'gridTemplateRows']=frames.map((_,i)=>'minmax(0,'+(parseFloat(widths[i])||1)+'fr)').join(' ')
 for(const f of frames){
  const src=new URL(f.getAttribute('src'),url)
  if(src.origin!==url.origin||(!local&&!isSite(src)))throw Error('external frame')
  const response=await get(src)
  if(response.type!=='text/html')throw Error('frame content')
  const part=staticDocument(response,src)
  if(part.querySelector('frameset'))throw Error('nested frame')
  const section=result.createElement('section')
  section.dataset.name=f.getAttribute('name')||src.pathname
  section.style.cssText=part.body.style.cssText
  section.style.padding='8px';section.style.overflow='auto'
  const bg=part.body.getAttribute('bgcolor')
  if(bg)section.style.backgroundColor=bg
  for(const s of part.head.querySelectorAll('style,link[rel="stylesheet"]'))result.head.append(s.cloneNode(true))
  section.append(...Array.from(part.body.childNodes))
  grid.append(section)
 }
 return result
}

// Resolve a browser's "Webpage, Complete" folder entirely in memory.
async function fromSavedPages(files){
 const names=Object.keys(files).filter(p=>/\.html?$/i.test(p)).sort((a,b)=>a.split('/').length-b.split('/').length)
 if(!names.length)throw Error('HTML ファイルが見つかりません。')
 const main=names.find(n=>/^index\.html?$/i.test(n))||names[0]
 const base='https://saved.invalid/'
 const resource=u=>{
  let path=decodeURIComponent(u.pathname.slice(1)).normalize('NFC')
  if(!valid(path)||!Object.hasOwn(files,path))throw Error('不足ファイル '+path)
  return {bytes:files[path],type:'text/html'}
 }
 const url=new URL(main,base)
 const page=await flattenFrames(staticDocument(resource(url),url),url,resource,true)
 const result=Object.create(null)
 const local=value=>{
  try{
   const u=new URL(value,url)
   if(u.origin!==url.origin)return value
   const key=decodeURIComponent(u.pathname.slice(1)).normalize('NFC')
   if(valid(key)&&Object.hasOwn(files,key)){
    result[key]=files[key]
    return './'+key.split('/').map(encodeURIComponent).join('/')+u.hash
   }
  }catch{}
  return value
 }
 for(const n of page.querySelectorAll('[src],[href],[poster]')){
  for(const a of ['src','href','poster'])if(n.hasAttribute(a)){
   const value=n.getAttribute(a)
   if(n.matches('a')){
    if(value.startsWith(base))n.removeAttribute(a)
   }else n.setAttribute(a,local(value))
  }
 }
 const css=s=>s.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/gi,(_,v)=>'url("'+local(v).replaceAll('"','%22')+'")')
 for(const n of page.querySelectorAll('[style]'))n.setAttribute('style',css(n.getAttribute('style')))
 for(const n of page.querySelectorAll('style'))n.textContent=css(n.textContent)
 for(const [name,bytes] of Object.entries(files)){
  if(valid(name)&&/\.(png|jpe?g|gif|webp|avif|svg|woff2?|otf|ttf|css|ico)$/i.test(name))result[name]=bytes
 }
 result['index.html']=enc('<!doctype html>\n'+page.documentElement.outerHTML)
 return {name:page.title||main,files:result}
}
function chooseSavedFolder(){
 const picker=document.createElement('input')
 picker.type='file';picker.webkitdirectory=true;picker.multiple=true
 const status=el('siteStatus')
 picker.onchange=async()=>{
  const files=Object.create(null)
  try{
   let size=0
   for(const f of picker.files){
    const path=f.webkitRelativePath.split('/').slice(1).join('/').normalize('NFC')
    if(!valid(path)||path.split('/').some(p=>p.startsWith('.'))||!(/\.(html?|png|jpe?g|gif|webp|avif|svg|woff2?|otf|ttf|css|ico)$/i.test(path)))continue
    size+=f.size
    if(size>80000000)throw Error('フォルダは合計 80 MB までです。')
    files[path]=new Uint8Array(await f.arrayBuffer())
   }
   const output=await fromSavedPages(files)
   if(status.isConnected)create(output.name,output.files)
  }catch(e){status.textContent='保存フォルダを確認してください。'+e.message}
 }
 picker.click()
}
