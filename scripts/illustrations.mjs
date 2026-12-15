import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join,dirname,basename} from 'node:path'
const root=join(dirname(fileURLToPath(import.meta.url)),'../assets/icons/local')
const [out,...keys]=process.argv.slice(2)
const ids=fs.readdirSync(root).filter(n=>n.startsWith('illustration.')).sort()
if(!out){console.log(ids.join('\n'));process.exit()}
const items=[]
for(const key of new Set(keys.length?keys:ids.map(id=>id+':all'))){
 const [id,color]=key.split(':')
 if(!ids.includes(id))throw Error(key)
 const dir=join(root,id),e=JSON.parse(fs.readFileSync(join(dir,'index.json')))
 if(e.id!==id||e.rights!=='project-reuse')throw Error(id)
 for(const variant of color==='all'?Object.keys(e.variants):[color||e.defaultVariant]){
 const v=e.variants[variant]
 if(!v||!/^[-a-z]+$/.test(variant))throw Error(key)
 const data=fs.readFileSync(join(dir,basename(v.file)))
 if(createHash('sha256').update(data).digest('hex')!==v.sha256)throw Error('SHA-256 '+key)
 const file=id+'-'+variant+'.svg'
 if(!items.some(t=>t.file===file))items.push({id,variant,file,sha256:v.sha256,origin:'leego-design-ui-3.4.0',data})
 }}
fs.mkdirSync(out,{recursive:true})
for(const t of items)fs.writeFileSync(join(out,t.file),t.data,{flag:'wx'})
fs.writeFileSync(join(out,'illustrations.json'),JSON.stringify(items.map(({data,...t})=>t),null,2),{flag:'wx'})
console.log(items.length)
