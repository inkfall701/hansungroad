import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const catalog=vm.runInNewContext(fs.readFileSync('src/datasets.js','utf8')+';JSON.stringify(dataset)')
assert.equal(catalog,JSON.stringify(JSON.parse(fs.readFileSync('data/catalog.json'))))
const d=JSON.parse(catalog)
assert(!d.initial)
assert.equal(new Set(d.courses.map(c=>c.id)).size,d.courses.length)
console.log('PASS catalog without personal history')
