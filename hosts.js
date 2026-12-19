function sitesHost(u){
 return u.hostname==='xn--m8jta9d5c.com'||u.hostname.endsWith('.chatgpt.site')||u.hostname==='picky8152.github.io'
}
function isSite(u){
 const host=u.hostname
 return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&host.length<=253&&
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/.test(host)&&
  !/(^|\.)(localhost|local|internal|home|lan|test|invalid|example|onion|arpa|corp|private|intranet)$/.test(host)
}
