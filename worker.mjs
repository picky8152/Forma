async function inspect(request){
 const headers={'Cache-Control':'private, no-store','Content-Type':'application/octet-stream','X-Content-Type-Options':'nosniff'}
 let stage='request'
 try{
  const origin=request.headers.get('Origin')
  const direct=origin==='https://xn--m8jta9d5c.com'
  if(direct){
   headers['Access-Control-Allow-Origin']=origin
   headers['Access-Control-Expose-Headers']='X-Forma-Type, X-Forma-Charset, X-Forma-Location, X-Forma-Error'
   headers.Vary='Origin'
  }
  if(request.method!=='POST'||(!direct&&origin!==new URL(request.url).origin))throw Error()
  const contentType=request.headers.get('content-type')?.split(';')[0]
  if(contentType!=='application/json'&&!(direct&&contentType==='text/plain'))throw Error()
  const body=await request.text()
  if(body.length>3000)throw Error()
  const url=new URL(JSON.parse(body).url)
  if(!isSite(url)||url.host===new URL(request.url).host)throw Error()
  stage='network'
  const response=await fetch(url.href,{
   redirect:'manual',signal:AbortSignal.timeout(14000),
   headers:{'User-Agent':'Forma/1.0 (+https://xn--m8jta9d5c.com/forma/)','Accept':'text/html,text/css,image/*,*/*;q=0.8','Accept-Language':'ja,en;q=0.7','Accept-Encoding':'identity'}
  })
  if([301,302,303,307,308].includes(response.status)&&response.headers.has('location')){
   const next=new URL(response.headers.get('location'),url)
   if(!isSite(next)||next.host===new URL(request.url).host)throw Error()
   return new Response(null,{status:204,headers:{...headers,'X-Forma-Location':next.href}})
  }
  stage='upstream-'+response.status
  if(!response.ok||!response.body)throw Error()
  stage='format'
  const mime=(response.headers.get('content-type')||'').split(';')[0].toLowerCase()
  if(!/^(text\/(html|css|javascript)|application\/(javascript|octet-stream|font-woff)|font\/[a-z0-9.-]+|image\/[a-z0-9.+-]+)$/.test(mime))throw Error()
  if(!sitesHost(url)&&!(/^(text\/(html|css)|font\/|image\/)/.test(mime)))throw Error()
  const charset=response.headers.get('content-type')?.match(/charset\s*=\s*["']?([\w.-]+)/i)?.[1]
  if(charset)headers['X-Forma-Charset']=charset
  stage='download'
  let size=0,parts=[]
  const reader=response.body.getReader()
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.length
   if(size>10000000){stage="size";await reader.cancel();throw Error()}
   parts.push(value)
  }
  return new Response(new Blob(parts),{headers:{...headers,'X-Forma-Type':mime}})
 }catch(error){
  if(error.name==='TimeoutError')stage='timeout'
  return new Response(null,{status:422,headers:{...headers,'X-Forma-Error':stage}})
 }
}
export default {async fetch(request){
 const path=new URL(request.url).pathname
 if(path==='/api/inspect')return inspect(request)
 const file=assets[path==='/'?'/index.html':path]
 if(!file)return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':file[0],'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff'}})
}}
