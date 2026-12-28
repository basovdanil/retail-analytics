// Exercise dashboard calculations with a minimal DOM stub. Run with Node 18+.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const elements = {};
const document = {querySelector: s => elements[s] ??= {
  value:s==='#metric'?'5':'',options:[],add(o){this.options.push(o.value)}
}};
const context = vm.createContext({document, Option:class {constructor(v){this.value=v}}});
for(const f of ['data','app']) vm.runInContext(fs.readFileSync('docs/'+f+'.js','utf8'),context);
const store=elements['#store'], cat=elements['#cat'], metric=elements['#metric'];
const cards=()=>elements['#cards'].innerHTML.replace(/\s/g,'');
assert(cards().includes('73752512'));
for(const s of ['',...store.options]) for(const c of ['',...cat.options]) {
  store.value=s;
  cat.value=c;
  for(const m of ['5','6']) {
    metric.value=m;
    metric.onchange();
    assert.equal(elements.svg.innerHTML.match(/<rect/g).length,24);
    assert(!/NaN|undefined|Infinity/.test(cards()+elements.svg.innerHTML+elements.tbody.innerHTML));
  }
}
store.value='Север';
cat.value='Кулинария';
cat.onchange();
assert(cards().includes('895539'));
elements['#reset'].onclick();
assert(cards().includes('30755942'));
