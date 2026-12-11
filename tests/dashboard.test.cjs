const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function app(saved = {}) {
  const nodes = new Map(), storage = new Map(Object.entries(saved));
  const node = () => ({style:{},classList:{add(){},remove(){}},addEventListener(){},prepend(){},showModal(){},close(){}});
  const context = vm.createContext({document:{querySelector(s){if(!nodes.has(s))nodes.set(s,node());return nodes.get(s);},querySelectorAll(){return [];},createElement:node},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{scrollTo(){}},location:{hash:''},setTimeout(){},FormData:class {constructor(form){this.fields=form.fields;}get(k){return this.fields[k]??null;}getAll(k){return this.fields[k]||[];}}});
  for(const file of ['app.js','features.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context,{filename:file});
  return {run:code=>vm.runInContext(code,context),nodes,storage};
}

test('numeric and text sorts preserve missing values at the end in either direction',()=>{
  const a=app();
  assert.equal(a.run(`JSON.stringify(['asc','desc'].map(order=>sortRows([{id:'b',n:2},{id:'none',n:null},{id:'a',n:1},{id:'nan',n:NaN}],'n',order).map(r=>r.id)))`),'[["a","b","nan","none"],["b","a","nan","none"]]');
  assert.equal(a.run(`sortRows([{name:'Zulu'},{name:'alpha'}],'name','asc')[0].name`),'alpha');
  assert.equal(a.run(`const input=[{n:2},{n:1}];sortRows(input,'n','asc');input[0].n`),2);
});

test('evidence gating, target boundaries, zero sales, and missing outcomes produce honest labels',()=>{
  const a=app();a.run(`var baseline={spend:10000,regs:100,roas:2,showRate:.45,refundRate:.08};`);
  for(const [patch,expected] of [['{}','working'],['{spend:9999,roas:20}','learning'],['{regs:99}','learning'],['{showRate:.449}','mixed'],['{roas:1.99}','not-working'],['{refundRate:.081}','not-working'],['{roas:0,enrolled:0,refundRate:0}','not-working'],['{roas:null}','learning']])assert.equal(a.run(`classifyPerformance({...baseline,...${patch}}).key`),expected);
  assert.equal(a.run(`classifyPerformance(baseline,{...defaultRules,roas:3}).key`),'not-working');
});

test('saved layouts restore independently, retain filters, and reject unavailable fields',()=>{
  const a=app();
  assert.equal(a.run(`JSON.stringify(sanitizeDraft({name:'Demo',metrics:['spend','Planned','spend','roas','unknown'],widgets:['trend','unknown','trend']}))`),' {"name":"Demo","metrics":["spend","roas"],"widgets":["trend"]}'.trim());
  a.run(`preferences.saved=[{id:'one',name:'Team review',metrics:['spend','roas'],widgets:['funnel'],filters:{brand:'Outskill',program:'all',market:'India',period:28}}];loadDashboard('one');preferences.draft.metrics.pop();persistPreferences();`);
  assert.equal(a.run('preferences.saved[0].metrics.length'),2);
  assert.equal(a.run('state.period'),28);
  const reloaded=app(Object.fromEntries(a.storage));
  assert.equal(reloaded.run('preferences.draft.metrics.length'),1);
  reloaded.run(`loadDashboard('one')`);
  assert.equal(reloaded.run('preferences.draft.metrics.length'),2);
  assert.equal(reloaded.run('state.brand'),'Outskill');
  assert.equal(a.run(`JSON.stringify(moveItem(['spend','roas'],'roas',-1))`),'["roas","spend"]');
});

test('30-dashboard limit applies to save-as-new as well as new drafts',()=>{
  const a=app();a.run(`preferences.saved=Array.from({length:30},(_,i)=>({...defaultDraft(),id:'saved-'+i}));preferences.activeId='saved-0';saveDashboardDialog();$('#saveDashboardForm').onsubmit({preventDefault(){},target:{fields:{name:'Copy',copy:'on'}}});`);
  assert.equal(a.run('preferences.saved.length'),30);
  assert.match(a.nodes.get('#saveError').textContent,/30 saved dashboards/);
});

test('creative exports match current filters and ascending/descending UI order',()=>{
  const a=app();a.run(`Object.assign(state,{view:'creatives',format:'UGC',sort:'spend',sortOrder:'asc'});`);
  assert.equal(a.run(`JSON.stringify(exportData().slice(1).map(r=>r[0]))===JSON.stringify(sortRows(matchingCreatives(),'spend','asc').map(r=>r.name))`),true);
  assert.equal(a.run(`exportData().length`),a.run(`matchingCreatives().length+1`));
  assert.equal(a.run(`creativeView().includes('aria-sort="ascending"')`),false);
  a.run(`state.layout='table'`);
  assert.equal(a.run(`creativeView().includes('aria-sort="ascending"')`),true);
  a.run(`state.query='no-such-creative'`);
  assert.equal(a.run(`exportData().length`),1);
});

test('comparison direction sorts both the chart and export; signal exports honor category',()=>{
  const a=app();a.run(`Object.assign(state,{view:'compare',compareOrder:'asc',metric:'roas'});`);
  assert.equal(a.run(`compare().includes('id="compareOrder"')`),true);
  assert.equal(a.run(`const names=sortRows(groups(state.group),'roas','asc').map(r=>r.name);const chart=compare().split('<div class="compare-bars">')[1].split('<p class="comparison-note">')[0];names.every((n,i)=>i===0||chart.indexOf(names[i-1])<chart.indexOf(n))`),true);
  assert.equal(a.run(`JSON.stringify(exportData().slice(1).map(r=>r[0]))===JSON.stringify(sortRows(groups(state.group),'roas','asc').map(r=>r.name))`),true);
  a.run(`Object.assign(state,{view:'signals',signalFilter:'not-working'})`);
  assert.equal(a.run(`exportData().slice(1).every(r=>r[10]==='Not working')`),true);
});

test('metric source, availability, favourites, and empty views combine correctly',()=>{
  const a=app();a.run(`Object.assign(state,{metricsSource:'Meta Ads',metricsAvailability:'available'});`);
  assert.equal(a.run(`metricRows().length>0&&metricRows().every(r=>r[3]==='Meta Ads'&&r[4]!=='Planned')`),true);
  a.run(`preferences.favorites=[metricRows()[0][1]];state.metricsFavorites=true;`);
  assert.equal(a.run('metricRows().length'),1);
  a.run(`state.metricsQuery='no-metric-matches'`);
  assert.equal(a.run('metricRows().length'),0);
  for(const view of ['overview','custom','creatives','signals','funnel','compare','metrics','sources','experiments']){
    a.run(`Object.assign(state,{view:'${view}',brand:'GrowthSchool',program:'Gen AI Mastermind'});render();`);
    assert.ok(a.nodes.get('#content').innerHTML.length>0);
  }
});

test('country totals partition the full dataset without duplicate spend or outcomes',()=>{
  const a=app();
  assert.equal(a.run('countries.length'),27);
  for(const period of [7,28])for(const previous of [false,true]){
    a.run(`Object.assign(state,{market:'all',period:${period}});var total=sum(windowFacts(${previous}));var parts=countries.map(c=>{state.market=c.code;return sum(windowFacts(${previous}));});`);
    assert.equal(a.run(`fields.every(k=>parts.reduce((s,r)=>s+r[k],0)===total[k])`),true);
    a.run(`state.market='International';var international=sum(windowFacts(${previous}));state.market='IN';var india=sum(windowFacts(${previous}));`);
    assert.equal(a.run('fields.every(k=>international[k]+india[k]===total[k])'),true);
  }
  assert.equal(a.run(`countries.every(c=>{state.market=c.code;return windowFacts().length>0&&windowFacts().every(r=>r.country===c.code)&&windowFacts(true).every(r=>r.country===c.code);})`),true);
  assert.equal(a.run(`matchesMarket(null,'International')||matchesMarket('ZZ','International')||matchesMarket('IN','International')`),false);
});

test('country comparisons and creative exports reconcile to the selected country',()=>{
  const a=app();a.run(`Object.assign(state,{market:'all',view:'compare',group:'country'});var byCountry=groups('country');var globalTotal=sum(windowFacts());`);
  assert.equal(a.run('byCountry.length'),27);
  assert.equal(a.run('fields.every(k=>byCountry.reduce((s,r)=>s+r[k],0)===globalTotal[k])'),true);
  a.run(`Object.assign(state,{market:'AE',view:'creatives'});`);
  assert.equal(a.run(`creativeRows().every(c=>c.market==='United Arab Emirates')`),true);
  assert.equal(a.run(`fields.every(k=>creativeRows().reduce((s,r)=>s+r[k],0)===sum(windowFacts())[k])`),true);
  assert.equal(a.run(`exportData().length>1&&exportData().slice(1).every(r=>r[3]==='United Arab Emirates')`),true);
  assert.equal(a.run(`groups('country').length===1&&groups('country')[0].name==='United Arab Emirates'`),true);
});

test('country selection survives dashboard reload and legacy India filters migrate',()=>{
  const a=app();
  assert.equal(a.run(`validFilters({market:'India'}).market`),'IN');
  assert.equal(a.run(`validFilters({market:'International'}).market`),'International');
  a.run(`preferences.saved=[{...defaultDraft(),id:'uae',filters:{market:'AE',period:28}}];persistPreferences();`);
  const b=app(Object.fromEntries(a.storage));b.run(`loadDashboard('uae');`);
  assert.equal(b.run('state.market'),'AE');
  assert.equal(b.nodes.get('#market').value,'AE');
  b.storage.set('growthos-view',JSON.stringify({view:'overview',market:'India'}));b.run('restore()');
  assert.equal(b.run('state.market'),'IN');
  b.run(`Object.assign(state,{market:'AE',brand:'Outskill',program:'Claude Workshop'});`);
  assert.equal(b.run('windowFacts().length'),0);
  for(const view of ['overview','custom','creatives','signals','funnel','compare','metrics'])b.run(`state.view='${view}';render();`);
});
