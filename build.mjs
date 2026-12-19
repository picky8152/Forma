import fs from 'node:fs'
const source = ['hosts.js', 'worker.mjs'].map(file => fs.readFileSync(file, 'utf8')).join('\n')
fs.mkdirSync('dist/server', {recursive: true})
fs.writeFileSync('dist/server/index.js', source)
