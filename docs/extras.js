function installTheme(){
 const theme=el('theme')
 function set(dark){
  document.body.classList.toggle('dark',dark)
  theme.innerHTML=icon(dark?'sun':'moon')
  theme.title=dark?'ライトモードに切り替え':'ダークモードに切り替え'
  theme.setAttribute('aria-label',theme.title);theme.setAttribute('aria-pressed',dark);icons()
 }
 let pref
 try{pref=localStorage.getItem('forma-theme')}catch{}
 set(pref?pref==='dark':matchMedia('(prefers-color-scheme: dark)').matches)
 theme.onclick=()=>{
  const dark=!document.body.classList.contains('dark')
  set(dark)
  try{localStorage.setItem('forma-theme',dark?'dark':'light')}catch{}
 }
}
const fontTypes={woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',otf:'font/otf'}
const fontType=p=>fontTypes[p.split('.').pop().toLowerCase()]
const importedFonts=()=>[...doc.head.querySelectorAll('style[data-forma-font]')].map(s=>s.dataset.formaFont)
function fontsDialog(){
 show('フォントを追加','<p class="muted">WOFF2・WOFF・TTF・OTF に対応（1ファイル 20 MB まで）。Web での使用が許可されたフォントを選んでください。</p><input id="fontPick" type="file" accept=".woff2,.woff,.otf,.ttf"><label for="family">フォント名</label><input id="family" placeholder="ファイル名から自動入力"><label for="fontWeightImport">太さ</label>'+options('fontWeightImport',Array.from({length:9},(_,i)=>[(i+1)*100,((i+1)*100)+(i===3?' Regular':i===6?' Bold':'')]),400)+'<div id="specimen">見本のテキスト Aa 123</div><div id="fontMsg" class="muted">使用するページに追加し、選択中の要素に適用します。書き出す際は ZIP を選んでください。</div><button class="primary" id="applyFont" disabled>追加して適用</button>')
 let data,ext,face
 const sample=el('specimen'),apply=el('applyFont'),msg=el('fontMsg'),picker=el('fontPick')
 dialog.addEventListener('close',()=>{if(face)document.fonts.delete(face)},{once:true})
 picker.onchange=async()=>{
  let f=picker.files[0];apply.disabled=true
  if(!f)return
  if(!fontType(f.name)||f.size>20000000){msg.textContent='形式とサイズを確認してください';return}
  picker.disabled=true
  try{
   data=await f.arrayBuffer()
   if(face)document.fonts.delete(face)
   face=new FontFace('FormaPreview',data.slice(0))
   await face.load()
   document.fonts.add(face);sample.style.fontFamily='FormaPreview'
   ext=f.name.split('.').pop().toLowerCase()
   el('family').value=f.name.replace(/\.[^.]+$/,'').replace(/[^\p{L}\p{N} _-]/gu,' ').trim()||'My Font'
   msg.textContent='選択中の要素に適用します。フォントを含めるには ZIP で書き出してください。'
   apply.disabled=false
  }catch{msg.textContent='フォントを解析できません。別のファイルを選択してください。'}
  finally{picker.disabled=false}
 }
 apply.onclick=()=>{
  const family=el('family').value.trim(),weight=el('fontWeightImport').value
  if(!/^[\p{L}\p{N} _-]{1,90}$/u.test(family)){msg.textContent='名前は文字・数字・空白・ハイフン・下線で指定してください';return}
  checkpoint()
  const name='forma-fonts/'+crypto.randomUUID()+'.'+ext
  project.files[name]=new Uint8Array(data)
  const rel='../'.repeat(file().split('/').length-1)+name
  const style=doc.createElement('style')
  style.dataset.formaFont=family
  style.textContent='@font-face{font-family:"'+family+'";font-weight:'+weight+';font-display:swap;src:url("'+rel+'")}'
  doc.head.append(style)
  selected.style.fontFamily='"'+family+'"';selected.style.fontWeight=weight
  dialog.close();changed();toast('フォントを適用しました')
 }
}
function sitesDialog(){
 show('サイトを読み込む',`
 <div class="row seg" id="loadModes"><button>URL</button><button>ファイル・フォルダ</button><button>HTML 貼り付け</button></div>
 <div class="loadPane">
 <label for="siteURL">公開ページの URL</label>
 <input type="text" inputmode="url" id="siteURL" placeholder="example.com/">
 <label><input type="checkbox" id="followPages" checked style="width:auto;height:auto"> 静的サイトの内部リンクも読み込む（最大30ページ）</label>
 <button class="primary" id="fetchSite">${icon('cloud-download')}公開ページを取り込む</button>
 <button id="repair" class="site-action">現在のページの不足画像だけを取得</button>
 <div class="muted">静的サイトや ChatGPT Sites のページと、同じサイトの画像・CSS を取り込みます。外部サイトのスクリプトは取り除きます。</div>
 </div>
 <div class="loadPane" hidden>
 <button class="primary" id="upload">${icon('upload')}ZIP・HTML を開く</button>
 <button id="savedFolder" class="site-action">${icon('folder-open')}保存したページのフォルダを開く</button>
 <div class="muted">複数ページは画像や CSS を含む ZIP を選んでください。URL で取得できない場合は、ブラウザの「ウェブページ、完全」で空のフォルダに保存し、そのフォルダを選択してください。</div>
 </div>
 <div class="loadPane" hidden>
 <textarea id="paste" rows="8" spellcheck="false" placeholder="HTML を貼り付け"></textarea>
 <button id="loadText" class="primary">${icon('code')}HTML から作成</button>
 </div>
 <div id="siteStatus" class="muted" role="status"></div>`)
 const modes=[...el('loadModes').children],panes=dialog.querySelectorAll('.loadPane')
 function display(index){
  modes.forEach((b,i)=>{
   b.classList.toggle('on',i===index)
   b.setAttribute('aria-pressed',String(i===index))
   panes[i].hidden=i!==index
  })
  el('siteStatus').textContent=''
  panes[index].querySelector('input,textarea,button').focus()
 }
 modes.forEach((b,i)=>b.onclick=()=>display(i))
 display(0)
 on('savedFolder',chooseSavedFolder)
 el('siteURL').onkeydown=e=>{if(e.key==='Enter')el('fetchSite').click()}
 on('repair',()=>importPage(true))
 on('fetchSite',()=>importPage(false))
 async function importPage(repair){
  let url
  const status=el('siteStatus'),buttons=dialog.querySelectorAll('#content button')
  try{const input=el('siteURL').value.trim()
   if(!input||/^(?!https?:)[a-z][a-z0-9+.-]*:\/\//i.test(input))throw Error()
   url=new URL('https://'+input.replace(/^(?:https?:)?\/\//i,''))
   if(url.hostname==='parcel-note-mint-jp.primweaver8.chatgpt.site'||(url.hostname==='xn--m8jta9d5c.com'&&['/parcelnote','/parcelnote/','/percelnote'].includes(url.pathname)))url=new URL('https://picky8152.github.io/percelnote/');if(!isSite(url))throw Error()}
  catch{status.textContent='公開サイトのドメインまたは URL を入力してください。';return}
  buttons.forEach(b=>b.disabled=true)
  const controller=new AbortController()
  dialog.addEventListener('close',()=>controller.abort(),{once:true})
  try{
   status.textContent='公開ページを取得中…'
   const files=Object.create(null),seen=new Set(),queue=[]
   let total=0,failed=0
   async function get(u,hops=0){
    const r=await fetch('https://forma-studio-jp-7kd9.primweaver8.chatgpt.site/api/inspect',{credentials:'omit',method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({url:u.href}),signal:controller.signal})
    if(r.headers.has('X-Forma-Location')){
     const target=new URL(r.headers.get('X-Forma-Location'))
     if(hops>=4||!isSite(target))throw Error()
     return get(target,hops+1)
    }
    if(!r.ok||!r.headers.has('X-Forma-Type')){
     const reason=r.headers.get('X-Forma-Error')||''
     const code=reason.match(/^upstream-(\d{3})$/)
     const detail=code?'取得先との通信で HTTP '+code[1]+' が返されました。':({format:'この形式は取り込めません。',size:'ファイルが 10 MB を超えています。',timeout:'取得がタイムアウトしました。'})[reason]
     throw Error(detail||'公開ページとの通信に失敗しました。')
    }
    const bytes=new Uint8Array(await r.arrayBuffer());total+=bytes.length
    if(total>35000000)throw Error()
    return {bytes,url:u,charset:r.headers.get('X-Forma-Charset'),type:r.headers.get('X-Forma-Type')}
   }
   const result=repair?{bytes:enc(html()),type:"text/html"}:await get(url)
   if(!repair)url=result.url
   if(!result.type.includes('text/html'))throw Error()
   const page=repair?doc.cloneNode(true):await flattenFrames(staticDocument(result,url),url,get)
   if(page.querySelector('meta[http-equiv="refresh" i]')||(!page.body.children.length&&!page.body.textContent.trim()))throw Error()
   const pagePath=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname
   const main=/\.html?$/i.test(pagePath)?pagePath.slice(1):pagePath.slice(1).split('/').slice(0,-1).concat('index.html').join('/')
   if(!valid(main))throw Error()
   const baseURL=new URL(page.querySelector('base[href]')?.getAttribute('href')||url.href,url)
   function collect(value,base){
    if(!value||value.startsWith('#')||value.startsWith('data:'))return value
    try{
     const u=new URL(value,base)
     if(u.origin!==url.origin)return value
     const k=decodeURIComponent(u.pathname.slice(1))
     if(!valid(k)||k===main||!isSite(u))return value
     if(!seen.has(k)){seen.add(k);if(!repair||!Object.hasOwn(project.files,k))queue.push([u,k])}
     return u.pathname+u.search+u.hash
    }catch{return value}
   }
   const css=(s,base)=>s.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/gi,(m,v)=>'url("'+collect(v,base).replaceAll('"','%22')+'")')
   function assetsFor(page,baseURL){
   for(const n of page.querySelectorAll(repair?'img[src]':'img[src],script[src],source[src],video[poster],link[rel="stylesheet"],link[rel="preload"],link[rel="icon"]')){
    const a=n.matches('link')?'href':n.matches('video')?'poster':'src',v=n.getAttribute(a)
    if(v)n.setAttribute(a,collect(v,baseURL))
   }
   if(!repair)for(const n of page.querySelectorAll('style'))n.textContent=css(n.textContent,baseURL)
   if(!repair)for(const n of page.querySelectorAll('[style]'))n.setAttribute('style',css(n.getAttribute('style'),baseURL))
   }
   assetsFor(page,baseURL)
   const docs=new Map([[main,page]])
   if(!repair&&sitesHost(url))prepareParcel(page)
   if(!repair&&!sitesHost(url)&&el('followPages').checked){
    const paths=new Map(),pendingPages=[],links=[]
    function key(u){
     const path=decodeURIComponent(u.pathname.slice(1))
     if(/\.[^/]+$/.test(path)&&! /\.html?$/i.test(path))return
     return /\.html?$/i.test(path)?path:(path?path.replace(/\/$/,'')+'/':'')+'index.html'
    }
    paths.set(key(url),main)
    function discover(document){
     for(const a of document.querySelectorAll('a[href]')){
      try{
       const u=new URL(a.getAttribute('href'))
       if(u.origin!==url.origin||u.search||!isSite(u)||a.hasAttribute('download'))continue
       const k=key(u)
       if(!k||!valid(k))continue
       links.push([a,k,u.hash])
       if(paths.has(k))continue
       if(paths.size>=30){failed++;continue}
       paths.set(k,k)
       u.hash=''
       pendingPages.push([u,k])
      }catch{}
     }
    }
    discover(page)
    for(const [u,k] of pendingPages){
     if(controller.signal.aborted||total>35000000)break
     status.textContent='ページを取得中 '+(docs.size+1)+' / '+paths.size
     try{
      const res=await get(u)
      if(res.url.origin!==url.origin||res.type!=='text/html')throw Error()
      const child=await flattenFrames(staticDocument(res,res.url),res.url,get)
      assetsFor(child,res.url)
      docs.set(k,child)
      discover(child)
     }catch{failed++}
    }
    for(const [a,k,hash] of links){
     const dest=paths.get(k)
     if(docs.has(dest))a.setAttribute('href','/'+dest.split('/').map(encodeURIComponent).join('/')+hash)
    }
   }
   if(!repair)for(const [k,d] of docs)files[k]=enc('<!doctype html>\n'+d.documentElement.outerHTML)
   let next=0,done=0
   async function worker(){
    while(next<queue.length&&!controller.signal.aborted&&total<=35000000){
     const [u,k]=queue[next++]
     for(let attempt=0;attempt<3;attempt++){
      try{
       const res=await get(u)
       if(docs.has(k)||res.type.includes('text/html')||repair&&!res.type.startsWith('image/'))throw Error()
       files[k]=res.type.includes('text/css')?enc(css(decodePage(res.bytes,res.charset),u)):res.bytes
       break
      }catch{
       if(controller.signal.aborted||total>35000000)return
       if(attempt===2)failed++
       else await new Promise(resolve=>setTimeout(resolve,400*(attempt+1)))
      }
     }
     status.textContent='素材を取得中 '+(++done)+' / '+queue.length
    }
   }
   await Promise.all(Array.from({length:6},worker))
   if(controller.signal.aborted)return
   if(total>35000000){status.textContent='素材が合計 35 MB を超えました。ZIP を利用してください。';return}
   if(repair){
    Object.assign(project.files,files);pending();render();dialog.close()
    toast('画像を '+Object.keys(files).length+' 件追加しました。未取得 '+failed+' 件')
    return
   }
   create(page.title||url.hostname,files)
   toast(failed?'取り込み完了。未取得のページ・素材 '+failed+' 件':'公開ページを取り込みました')
   }catch(e){
   if(controller.signal.aborted)return
   const detail=/^(取得先|この形式|ファイルが|取得が|公開ページとの)/.test(e.message)?e.message:'公開ページを取得できません。'
   status.textContent=detail+' 「ファイル・フォルダ」から保存済みのページを開けます。'
  }
  finally{buttons.forEach(b=>b.disabled=false)}
 }
}
