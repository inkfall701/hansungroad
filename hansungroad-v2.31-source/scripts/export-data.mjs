import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {runInNewContext} from 'node:vm';import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),data=runInNewContext(readFileSync(new URL('src/datasets.js',root),'utf8')+'\nDATASETS');mkdirSync(new URL('data/',root),{recursive:true});for(const [key,value] of Object.entries(data))writeFileSync(new URL(`data/${key}.json`,root),JSON.stringify(value,null,2)+'\n');console.log('Exported 3 isolated demonstration datasets');

const programs=runInNewContext(readFileSync(new URL("src/program-data.js",root),"utf8")+"\nPROGRAMS");writeFileSync(new URL("data/programs.json",root),JSON.stringify(programs,null,2)+"\n");console.log("Exported program snapshot and synthetic fixtures");
