import fs from 'node:fs'
const assets={}
for(const name of fs.readdirSync('public')){
 const mime={ttf:'font/ttf',png:'image/png',html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg',txt:'text/plain; charset=utf-8'}[name.split('.').pop()]
 if(!mime)throw Error(name)
 assets['/'+name]=[mime,fs.readFileSync('public/'+name).toString('base64')]
}
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('public/hosts.js','utf8')+fs.readFileSync('worker.mjs','utf8'))
