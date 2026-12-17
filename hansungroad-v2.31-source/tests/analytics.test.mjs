import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';import assert from 'node:assert/strict';
const src=readFileSync(new URL('../src/analytics.js',import.meta.url),'utf8');
const sandbox={};const evaluate=code=>runInNewContext(src+'\n'+code,sandbox);
const ratios=evaluate('[hexaPct(48,130),hexaPct(140,130),hexaPct(0,130),hexaPct(2,0),hexaPct(2,null),hexaPct(NaN,5),percentText(99.99)]');assert.ok(Math.abs(ratios[0]-48/130*100)<.001);assert.equal(ratios[1],100);assert.equal(ratios[2],0);assert.equal(ratios[3],null);assert.equal(ratios[4],null);assert.equal(ratios[5],null);assert.equal(ratios[6],'99%');console.log('PASS safe percentage, bounds, missing denominator and no premature 100%');
