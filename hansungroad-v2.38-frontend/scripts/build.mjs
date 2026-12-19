import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
let html=readFileSync(resolve(root,'index.html'),'utf8');
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>'<style>\n'+readFileSync(resolve(root,p),'utf8')+'\n</style>');
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>\n'+readFileSync(resolve(root,p),'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>');
mkdirSync(resolve(root,'dist'),{recursive:true});writeFileSync(resolve(root,'dist/index.html'),html);console.log('Built dist/index.html (offline standalone)');
cpSync(resolve(root,'login.html'),resolve(root,'dist/login.html'));
