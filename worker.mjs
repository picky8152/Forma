async function githubDevice(request) {
  const origin = request.headers.get('Origin')
  if (!['https://xn--m8jta9d5c.com', 'https://picky8152.github.io'].includes(origin)) {
    return new Response(null, {status: 403})
  }
  const headers = {'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store', Vary: 'Origin'}
  const reply = (value, status = 200) => Response.json(value, {headers, status})
  if (request.method !== 'POST' || !request.headers.get('Content-Type')?.startsWith('text/plain')) {
    return reply({error: 'invalid_request'}, 400)
  }
  try {
    const {client_id, device_code} = await request.json()
    if (typeof client_id !== 'string' || !/^Iv[A-Za-z0-9.]{12,32}$/.test(client_id)) {
      return reply({error: 'invalid_client'}, 400)
    }
    const body = new URLSearchParams({client_id})
    if (device_code !== undefined) {
      if (typeof device_code !== 'string' || !/^[a-zA-Z0-9_-]{30,128}$/.test(device_code)) {
        return reply({error: 'invalid_code'}, 400)
      }
      body.set('device_code', device_code)
      body.set('grant_type', 'urn:ietf:params:oauth:grant-type:device_code')
    }
    const endpoint = device_code ? 'oauth/access_token' : 'device/code'
    const result = await fetch('https://github.com/login/' + endpoint, {
      method: 'POST', body: body.toString(), redirect: 'manual', signal: AbortSignal.timeout(12000),
      headers: {Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Forma-editor'}
    })
    if (!result.headers.get('content-type')?.includes('application/json')) {
      return reply({error: 'unexpected_response', status: result.status}, 502)
    }
    const data = await result.json()
    if (data.error) return reply({error: data.error})
    if (!result.ok) return reply({error: 'unavailable'}, 502)
    if (device_code) return reply({access_token: data.access_token})
    return reply({device_code: data.device_code, user_code: data.user_code,
                  expires_in: data.expires_in, interval: data.interval})
  } catch (error) {
    return reply({error: error.name === 'TimeoutError' ? 'timeout' : 'network'}, 502)
  }
}
async function inspect(request){
 const headers={'Cache-Control':'private, no-store','Content-Type':'application/octet-stream','X-Content-Type-Options':'nosniff'}
 let stage='request'
 try{
  const origin=request.headers.get('Origin')
  const direct=origin==='https://xn--m8jta9d5c.com'||origin==='https://picky8152.github.io'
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
   headers:{'User-Agent':'Forma/1.0 (+https://picky8152.github.io/Forma/)','Accept':'text/html,text/css,image/*,*/*;q=0.8','Accept-Language':'ja,en;q=0.7','Accept-Encoding':'identity'}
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
 if(path==='/api/github/device')return githubDevice(request)
 if(path==='/api/inspect')return inspect(request)
 if(path==='/' || path==='/index.html')return Response.redirect('https://picky8152.github.io/Forma/',302)
 return new Response('Not found',{status:404})
}}
