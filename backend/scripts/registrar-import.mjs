import {readFile} from 'node:fs/promises'
import {material} from '../school.mjs'
import {DbService} from '../dist/db.service.js'
import {buildEvidence} from '../academic-evidence.mjs'
import {enqueue} from '../registrar-source.mjs'

const [file,option,...rest]=process.argv.slice(2)
if(!file||rest.length||(option&&option!=='--queue'))throw Error('node scripts/registrar-import.mjs <file.json> [--queue]')
const data=JSON.parse((await readFile(file,'utf8')).replace(/^\uFEFF/,''))
const db=new DbService()
try{
 console.log(JSON.stringify(await enqueue(db,buildEvidence(material()),data,option==='--queue')))
}catch(e){
 console.error(e.message?.startsWith('registrar:')?e.message:e.code||'Import failed')
 process.exitCode=1
}finally{
 await db.$disconnect()
}
