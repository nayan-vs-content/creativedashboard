const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function app(saved = {}) {
  const nodes = new Map(), storage = new Map(Object.entries(saved));
  const node = () => ({style:{},classList:{add(){},remove(){}},addEventListener(){},prepend(){},showModal(){},close(){}});
  const context = vm.createContext({document:{querySelector(s){if(!nodes.has(s))nodes.set(s,node());return nodes.get(s);},querySelectorAll(){return [];},createElement:node},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{scrollTo(){}},location:{hash:''},setTimeout(){},FormData:class {constructor(form){this.fields=form.fields;}get(k){return this.fields[k]??null;}getAll(k){return this.fields[k]||[];}}});
  for(const file of ['app.js','reporting.js','meta-metrics.js','metric-builder.js','features.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context,{filename:file});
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

test('custom dates use inclusive bounds and an equal immediately preceding window',()=>{
  const a=app();a.run(`Object.assign(state,dateFilters({dateMode:'custom',startDate:'2026-11-01',endDate:'2026-11-10'}));`);
  assert.equal(a.run('reportRange().days'),10);
  assert.equal(a.run('reportRange(true).start'),'2026-10-22');
  assert.equal(a.run('reportRange(true).end'),'2026-10-31');
  assert.equal(a.run('windowFacts().every(r=>r.d>=20&&r.d<=29)'),true);
  a.run(`Object.assign(state,dateFilters({dateMode:'custom',startDate:'2026-12-06',endDate:'2026-12-06'}));`);
  assert.equal(a.run('windowFacts().length'),12);
  assert.equal(a.run('reportRange().days'),1);
  assert.match(a.run(`dateError('2026-02-30','2026-03-01')`),/valid/);
  assert.match(a.run(`dateError('2026-12-06','2026-11-30')`),/before/);
  assert.match(a.run(`dateError('2099-01-01','2099-01-02')`),/future/);
  a.run(`Object.assign(state,dateFilters({dateMode:'custom',startDate:'2026-10-12',endDate:'2026-10-20'}));`);
  assert.equal(a.run('sum(windowFacts(true)).spend'),null);
  a.run(`state.view='custom'`);
  assert.equal(a.run('exportData()[1].slice(-2).join()'),'2026-10-12,2026-10-20');
});

test('unlimited metric selections and custom ranges survive save/reload',()=>{
  const a=app();a.run(`preferences.draft.metrics=Object.keys(metricMap).slice(0,25);preferences.saved=[{...preferences.draft,id:'many',filters:{dateMode:'custom',startDate:'2026-11-02',endDate:'2026-11-20'}}];persistPreferences();`);
  const b=app(Object.fromEntries(a.storage));b.run(`loadDashboard('many');`);
  assert.equal(b.run('preferences.draft.metrics.length'),25);
  assert.equal(b.run('reportRange().start'),'2026-11-02');
  assert.equal(b.run('reportRange().end'),'2026-11-20');
});

test('formula parser respects precedence, missing data and zero denominators without code execution',()=>{
  const a=app();
  assert.equal(a.run(`evaluateFormula(parseFormula('(spend + 100) / regs * 2').root,k=>({spend:900,regs:10})[k])`),200);
  assert.equal(a.run(`evaluateFormula(parseFormula('spend / regs').root,k=>({spend:900,regs:0})[k])`),null);
  assert.equal(a.run(`evaluateFormula(parseFormula('spend / reach').root,k=>({spend:900,reach:null})[k])`),null);
  for(const expression of ['spend.constructor','alert(1)','spend;1','spend +','unknown / regs','spend ** 2'])assert.throws(()=>a.run(`parseFormula(${JSON.stringify(expression)})`));
  assert.throws(()=>a.run(`formulaGraph([{key:'calc_a',formula:'calc_b+1'},{key:'calc_b',formula:'calc_a+1'}])`),/Circular/);
  assert.throws(()=>a.run(`formulaGraph([{key:'calc_a',formula:'calc_a+1'}])`),/Circular/);
});

test('calculated metrics use filtered totals, persist definitions, and do not invent missing Meta values',()=>{
  const defs=[{key:'calc_cpl',name:'My CPL',formula:'spend / regs',format:'money'},{key:'calc_double',name:'Double CPL',formula:'calc_cpl * 2',format:'money'}];
  const a=app({'growthos-formulas-v1':JSON.stringify(defs)});a.run(`state.market='AE';`);
  assert.equal(a.run('sum(windowFacts()).calc_cpl'),a.run('sum(windowFacts()).cpl'));
  assert.equal(a.run('sum(windowFacts()).calc_double'),2*a.run('sum(windowFacts()).cpl'));
  assert.equal(a.run('sum(windowFacts()).reach'),null);
  assert.equal(a.run('sum(windowFacts()).metaLeads'),null);
  assert.equal(a.run(`metricAvailability(dictionary.find(r=>r[4]==='reach'))`),'sync');
  assert.equal(a.run(`fmtMetric('reach',null)`),'—');
  assert.equal(a.run(`fmtMetric('v15',123)`),'123');
  assert.equal(a.run(`new Set(metaDefinitions.map(r=>r.key)).size===metaDefinitions.length`),true);
  assert.equal(a.run(`metaDefinitions.length`),66);
});

test('campaign and ad set filters partition spend and keep Meta/DB totals in the selected hierarchy',()=>{
  const a=app();
  assert.equal(a.run(`var baselineSpend=sum(windowFacts()).spend;var campaignIds=[...new Set(creatives.map(c=>c.campaignId))];campaignIds.reduce((total,campaign)=>{state.campaign=campaign;return total+sum(windowFacts()).spend;},0)===baselineSpend`),true);
  a.run(`Object.assign(state,{campaign:creatives.find(c=>c.id==='OS-005').campaignId,adset:'all',view:'creatives'});`);
  assert.equal(a.run(`hierarchyOptions('adset').length`),2);
  assert.equal(a.run(`var campaignSpend=sum(windowFacts()).spend;hierarchyOptions('adset').reduce((total,option)=>{state.adset=option.id;return total+sum(windowFacts()).spend;},0)===campaignSpend`),true);
  assert.equal(a.run(`creativeRows().every(c=>c.campaignId===state.campaign&&c.adsetId===state.adset)`),true);
  assert.equal(a.run(`sum(windowFacts()).regs===creativeRows().reduce((n,c)=>n+c.regs,0)`),true);
  assert.equal(a.run(`var exported=exportData();exported.slice(1).every(r=>r[exported[0].indexOf('Ad set ID')]===state.adset)`),true);
  assert.equal(a.run(`exported[0].indexOf('Meta · Meta ROAS')<exported[0].indexOf('DB · Registrations')`),true);
});

test('hierarchy selection persists in dashboards, resets incompatible children, and combines with country/date filters',()=>{
  const a=app();
  a.run(`var sample=creatives.find(c=>c.id==='OS-003');Object.assign(state,{brand:'Outskill',campaign:sample.campaignId,adset:sample.adsetId,market:facts.find(r=>r.id===sample.id&&r.d===20).country,dateMode:'custom',startDate:'2026-11-01',endDate:'2026-11-10',period:10});preferences.saved=[{...defaultDraft(),id:'hierarchy',filters:validFilters(state)}];persistPreferences();`);
  assert.equal(a.run(`windowFacts().length>0&&windowFacts().every(r=>r.country===state.market&&r.d>=20&&r.d<=29&&filteredCreatives().some(c=>c.id===r.id&&c.adsetId===state.adset))`),true);
  const b=app(Object.fromEntries(a.storage));b.run(`loadDashboard('hierarchy')`);
  assert.equal(b.run('state.campaign'),a.run('state.campaign'));
  assert.equal(b.run('state.adset'),a.run('state.adset'));
  b.nodes.get('#brand').onchange({target:{value:'GrowthSchool'}});
  assert.equal(b.run(`state.campaign==='all'&&state.adset==='all'`),true);
  b.run(`Object.assign(state,{brand:'Outskill',campaign:creatives[0].campaignId,adset:creatives[0].adsetId});`);
  b.nodes.get('#campaign').onchange({target:{value:b.run(`creatives.find(c=>c.id==='OS-005').campaignId`)}});
  assert.equal(b.run(`state.adset`),'all');
  b.nodes.get('#reset').onclick();assert.equal(b.run(`state.campaign==='all'&&state.adset==='all'`),true);
});
