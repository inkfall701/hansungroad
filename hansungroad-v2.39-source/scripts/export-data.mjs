import fs from 'node:fs';import vm from 'node:vm';fs.writeFileSync('data/catalog.json',vm.runInNewContext(fs.readFileSync('src/datasets.js','utf8')+';JSON.stringify(dataset,null,2)')+'\n')
