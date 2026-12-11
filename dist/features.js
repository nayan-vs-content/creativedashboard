// Dashboard customization, sorting, metric discovery, and transparent performance signals.
// All analytics continue to use the synthetic cohort facts in app.js.
const metricMap = Object.fromEntries(dictionary.filter(r => r[4] !== 'Planned').map(r => [r[4], r]));
const lowerIsBetter = new Set(['cpl','cpa','cps','cpc','cpm','refundRate','refunds']);
const neutralMetrics = new Set(['spend','impressions','v3','gross','certificate','programCash','net','afterMedia']);
const widgetNames = {trend:'Spend & collections trend',funnel:'Workshop funnel',comparison:'Format comparison',creatives:'Creative performance table'};
const defaultDraft = () => ({name:'My growth dashboard',metrics:['spend','regs','net','roas'],widgets:['trend','funnel','creatives']});
function sanitizeDraft(value) {
  const draft = value && typeof value === 'object' ? value : defaultDraft();
  const metrics = [...new Set(Array.isArray(draft.metrics) ? draft.metrics : [])].filter(k=>metricMap[k]);
  const widgets = [...new Set(Array.isArray(draft.widgets) ? draft.widgets : [])].filter(k=>widgetNames[k]);
  return {name:String(draft.name || 'My growth dashboard').slice(0,80),metrics,widgets};
}
function validFilters(value={}) {
  return {brand:['all',...creatives.map(c=>c.brand)].includes(value.brand)?value.brand:'all',program:['all',...creatives.map(c=>c.program)].includes(value.program)?value.program:'all',market:normalizeMarket(value.market),...dateFilters(value)};
}
let preferences = {draft:defaultDraft(),saved:[],favorites:[],activeId:null};
try {
  const stored=JSON.parse(localStorage.getItem('growthos-dashboard-v2'));
  if(stored && stored.version===2) preferences={
    draft:sanitizeDraft(stored.draft),
    saved:(Array.isArray(stored.saved)?stored.saved:[]).slice(0,30).filter(x=>x&&typeof x.id==='string').map(x=>({...sanitizeDraft(x),id:x.id.slice(0,80),filters:validFilters(x.filters)})),
    favorites:(Array.isArray(stored.favorites)?stored.favorites:[]).filter(x=>dictionary.some(r=>r[1]===x)),
    activeId:typeof stored.activeId==='string'?stored.activeId:null
  };
} catch {}
let storageAvailable=true;
function persistPreferences() {
  try {localStorage.setItem('growthos-dashboard-v2',JSON.stringify({version:2,...preferences}));storageAvailable=true;return true;}
  catch {storageAvailable=false;return false;}
}
Object.assign(state,{sortOrder:'desc',compareOrder:'desc',tableSort:{},metricsCategory:'all',metricsSource:'all',metricsAvailability:'all',metricsFavorites:false,signalFilter:'all',signalSort:'roas',signalOrder:'desc'});
const defaultRules={minSpend:10000,minRegs:100,roas:2,show:.45,refund:.08};
let rules={...defaultRules};
try {const r=JSON.parse(localStorage.getItem('growthos-signal-rules'));if(r&&Object.keys(defaultRules).every(k=>Number.isFinite(r[k]))&&r.minSpend>=0&&r.minRegs>=1&&r.roas>0&&r.show>=0&&r.show<=1&&r.refund>=0&&r.refund<=1)rules=r;}catch{}

function sortRows(rows,key,order='desc') {
  return [...rows].sort((a,b)=>{
    const av=a[key],bv=b[key],am=av==null||(typeof av==='number'&&!Number.isFinite(av)),bm=bv==null||(typeof bv==='number'&&!Number.isFinite(bv));
    if(am||bm)return am===bm?String(a.id||a.name||'').localeCompare(String(b.id||b.name||'')):am?1:-1;
    const cmp=typeof av==='string'?av.localeCompare(String(bv),undefined,{sensitivity:'base'}):av-bv;
    return cmp===0?String(a.id||a.name||'').localeCompare(String(b.id||b.name||'')):cmp*(order==='asc'?1:-1);
  });
}
function currentTableSort() {
  if(state.view==='creatives')return {key:state.sort,order:state.sortOrder};
  return state.tableSort[state.view] || (state.view==='compare'?{key:state.metric,order:state.compareOrder}:{key:'spend',order:'desc'});
}
function directionControl(id,value){return `<select id="${id}" aria-label="Sort direction"><option value="desc" ${value==='desc'?'selected':''}>Descending</option><option value="asc" ${value==='asc'?'selected':''}>Ascending</option></select>`;}
const baseTable=table;
table=function(rows,mode='creative') {
  const sort=currentTableSort();if(state.view==='creatives'&&mode==='creative')return creativeLibraryTable(sortRows(rows,sort.key,sort.order));let html=baseTable(sortRows(rows,sort.key,sort.order),mode);
  const labels=[[mode==='creative'?'Creative / concept':'Group','name'],['Spend','spend'],['Registrations','regs'],['CPL','cpl'],['Show-up','showRate'],['Enrolments','enrolled'],['Net collections','net'],['Collection ROAS','roas']];
  for(const [label,key] of labels)html=html.replace(`<th>${label}</th>`,`<th aria-sort="${sort.key===key?(sort.order==='asc'?'ascending':'descending'):'none'}"><button class="sort-heading" data-table-sort="${key}" title="Sort ${label}">${label}<span>${sort.key===key?(sort.order==='asc'?'Asc':'Desc'):'Sort'}</span></button></th>`);
  return html;
};
function matchingCreatives(){return creativeRows().filter(c=>(state.format==='all'||c.format===state.format)&&`${c.name} ${c.id} ${c.angle} ${c.creator}`.toLowerCase().includes(state.query.toLowerCase()));}
creativeView=function(){
  const rows=sortRows(matchingCreatives(),state.sort,state.sortOrder);
  const choices=[['Meta Ads',creativeMetaMetrics],['DB outcomes',creativeDbMetrics],['Creative',[['name','Name']]]];
  return `<div class="toolbar"><input type="search" id="creativeSearch" aria-label="Search creatives" placeholder="Search creative, ID, angle, creator…" value="${esc(state.query)}"><select id="format" aria-label="Creative format">${['all','Demo','UGC','Screen recording','Static'].map(v=>`<option value="${v}" ${state.format===v?'selected':''}>${v==='all'?'All formats':v}</option>`).join('')}</select><span class="spacer"></span><select id="sort" aria-label="Sort creatives">${choices.map(([group,metrics])=>`<optgroup label="${group}">${metrics.map(([k,v])=>`<option value="${k}" ${state.sort===k?'selected':''}>Sort: ${v}</option>`).join('')}</optgroup>`).join('')}</select>${directionControl('sortOrder',state.sortOrder)}<div class="segmented"><button data-layout="cards" class="${state.layout==='cards'?'selected':''}">Cards</button><button data-layout="table" class="${state.layout==='table'?'selected':''}">Table</button></div></div><p class="metric-note">${rows.length} concepts · Meta Ads performance first; DB outcomes below or to the right. Sort controls apply to cards, tables, and CSV exports. Missing metrics always appear last.</p>${rows.length?(state.layout==='cards'?cards(rows):table(rows)):'<div class="panel empty">No creatives match these filters. Reset filters or try a different search.</div>'}<p class="metric-note">Signals use the editable targets in What’s working. All sample cohort outcomes remain provisional.</p>`;
};
const baseCompare=compare;
compare=function(){
  const html=baseCompare();
  const rows=sortRows(groups(state.group),state.metric,state.compareOrder);
  const format=state.metric==='roas'?mult:['showRate','hook'].includes(state.metric)?pct:money;
  const max=Math.max(1,...rows.map(r=>r[state.metric]||0));
  return html.replace('</select></div><div class="panel">',`</select>${directionControl('compareOrder',state.compareOrder)}</div><div class="panel">`).replace(/<div class="compare-bars">.*?<\/div><p class="comparison-note">/s,`<div class="compare-bars">${rows.map(r=>`<div class="compare-bar"><span>${r.name}</span><div class="compare-track"><i style="width:${Math.max(0,(r[state.metric]||0)/max*100)}%"></i></div><b>${format(r[state.metric])}</b></div>`).join('')}</div><p class="comparison-note">`);
};

function classifyPerformance(row,targets=rules) {
  if(!row||row.spend<targets.minSpend||row.regs<targets.minRegs||![row.roas,row.showRate,row.refundRate].every(Number.isFinite))return {key:'learning',label:'Insufficient data',tone:'',reason:`Needs at least ${money(targets.minSpend)} spend and ${num(targets.minRegs)} registrations with valid outcome metrics.`,action:'Continue observing or repair missing tracking before judging the creative.'};
  const failed=[];
  if(row.roas<targets.roas)failed.push(`Collection ROAS ${mult(row.roas)} is below ${mult(targets.roas)}`);
  if(row.showRate<targets.show)failed.push(`Show-up ${pct(row.showRate)} is below ${pct(targets.show)}`);
  if(row.refundRate>targets.refund)failed.push(`Refund value ${pct(row.refundRate)} exceeds ${pct(targets.refund)}`);
  if(!failed.length)return {key:'working',label:'Working',tone:'good',reason:`Meets all targets: ${mult(row.roas)} collection ROAS, ${pct(row.showRate)} show-up, ${pct(row.refundRate)} refund value.`,action:'Review a mature cohort, then test another variation of this concept.'};
  if(row.roas<targets.roas||row.refundRate>targets.refund)return {key:'not-working',label:'Not working',tone:'bad',reason:failed.join('. ')+'.',action:row.refundRate>targets.refund?'Inspect offer expectations and refund reasons before scaling.':'Review the landing page, offer, and sales conversion before adding spend.'};
  return {key:'mixed',label:'Mixed signals',tone:'warn',reason:failed.join('. ')+'. Commercial targets pass, but attendance needs work.',action:'Test a clearer workshop promise and reminder sequence.'};
}
status=function(row){const s=classifyPerformance(row);return [s.label,s.tone];};
function signalRows(){return sortRows(creativeRows().map(c=>({...c,assessment:classifyPerformance(c)})).filter(c=>state.signalFilter==='all'||c.assessment.key===state.signalFilter),state.signalSort,state.signalOrder);}
function signalsView(){
  const all=creativeRows().map(c=>({...c,assessment:classifyPerformance(c)})),rows=signalRows();
  return `<div class="notice"><b>Transparent rules, provisional outcomes.</b> These labels describe performance against your chosen targets, not proven creative quality. Recent cohorts may still convert. All numbers remain sample data.</div><div class="signal-summary">${[['all','All concepts'],['working','Working'],['not-working','Not working'],['mixed','Mixed signals'],['learning','Insufficient data']].map(([key,label])=>`<button class="signal-stat ${state.signalFilter===key?'selected':''}" data-signal-filter="${key}" aria-pressed="${state.signalFilter===key}"><span>${label}</span><strong>${key==='all'?all.length:all.filter(c=>c.assessment.key===key).length}</strong></button>`).join('')}</div><div class="rule-strip"><span>Minimum ${money(rules.minSpend)} spend · ${num(rules.minRegs)} registrations</span><span>ROAS ≥ ${mult(rules.roas)} · Show-up ≥ ${pct(rules.show)} · Refunds ≤ ${pct(rules.refund)}</span><button class="btn" id="editRules">Edit targets</button></div><div class="toolbar"><h2>${rows.length} creative${rows.length===1?'':'s'} in this view</h2><span class="spacer"></span><select id="signalSort" aria-label="Sort performance signals">${[['roas','Collection ROAS'],['spend','Spend'],['showRate','Show-up'],['cpl','CPL'],['name','Name']].map(([k,l])=>`<option value="${k}" ${state.signalSort===k?'selected':''}>${l}</option>`).join('')}</select>${directionControl('signalOrder',state.signalOrder)}</div><div class="signal-list">${rows.map(c=>`<article class="panel signal-card"><div class="signal-identity"><div class="mini" style="background:${c.bg};color:${c.fg}">${c.duration?'▷':'▧'}</div><div><h3>${c.name}</h3><small>${c.brand} · ${c.program} · ${c.format}</small></div><span class="pill ${c.assessment.tone}">${c.assessment.label}</span></div><div class="signal-values">${[['Spend',money(c.spend)],['Registrations',num(c.regs)],['Collection ROAS',mult(c.roas)],['Show-up',pct(c.showRate)],['Refund value',pct(c.refundRate)]].map(([l,v])=>`<div><small>${l}</small><strong>${v}</strong></div>`).join('')}</div><p class="signal-reason">${c.assessment.reason}</p><div class="signal-action"><p>${c.assessment.action}</p><button class="btn" data-detail="${c.id}">Inspect creative</button></div></article>`).join('')||'<div class="panel empty">No creatives in this category for your current filters.</div>'}</div>`;
}
function rulesDialog(){
  $('#detailBody').innerHTML=`<h2 class="detail-title">Performance targets</h2><p>Set the targets used by every creative signal. Low evidence always stays “Insufficient data,” even when returns look high.</p><form id="rulesForm" class="settings-form">${[['minSpend','Minimum spend (INR)',rules.minSpend,0,100000000,100],['minRegs','Minimum registrations',rules.minRegs,1,1000000,1],['roas','Target collection ROAS',rules.roas,.01,1000,.01],['show','Minimum show-up (%)',rules.show*100,0,100,.1],['refund','Maximum refund value (%)',rules.refund*100,0,100,.1]].map(([key,label,value,min,max,step])=>`<label>${label}<input type="number" name="${key}" required min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}<div class="form-actions"><button class="btn dark" type="submit">Apply targets</button><button class="btn" type="button" id="defaultTargets">Use defaults</button></div></form><p class="metric-note">Working: every target passes. Not working: ROAS or refund target fails. Mixed: only attendance fails. Changes save in this browser.</p>`;
  $('#detail').showModal();
  $('#defaultTargets').onclick=()=>{for(const k of Object.keys(defaultRules))$('#rulesForm').elements[k].value=defaultRules[k]*(['show','refund'].includes(k)?100:1);};
  $('#rulesForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);rules=Object.fromEntries(Object.keys(defaultRules).map(k=>[k,Number(f.get(k))/(['show','refund'].includes(k)?100:1)]));let persisted=true;try{localStorage.setItem('growthos-signal-rules',JSON.stringify(rules));}catch{persisted=false;}$('#detail').close();render();showToast(persisted?'Targets applied and saved in this browser.':'Targets applied for this session; browser storage unavailable.');};
}

function sourceFamily(source){if(source==='Meta Ads')return 'Meta Ads';if(source==='Internal DB')return 'Internal DB';if(source.includes('+'))return 'Combined sources';return 'Other sources';}
function metricRows(){return dictionary.filter(r=>(r.join(' ')+' '+(metaByKey[r[4]]?.field||'')).toLowerCase().includes(state.metricsQuery.toLowerCase())&&(state.metricsCategory==='all'||r[0]===state.metricsCategory)&&(state.metricsSource==='all'||sourceFamily(r[3])===state.metricsSource)&&(state.metricsAvailability==='all'||metricAvailability(r)===state.metricsAvailability)&&(!state.metricsFavorites||preferences.favorites.includes(r[1])));}
metricsView=function(){
  const a=sum(windowFacts()),rows=metricRows();
  const select=(id,label,value,options)=>`<select id="${id}" aria-label="${label}"><option value="all">${label}</option>${options.map(([k,l])=>`<option value="${k}" ${value===k?'selected':''}>${l}</option>`).join('')}</select>`;
  return `<div class="toolbar metric-toolbar"><input id="metricSearch" type="search" aria-label="Search metric definitions" placeholder="Search ${dictionary.length} metric definitions…" value="${esc(state.metricsQuery)}">${select('metricsCategory','All categories',state.metricsCategory,[...new Set(dictionary.map(r=>r[0]))].map(v=>[v,v]))}${select('metricsSource','All sources',state.metricsSource,['Meta Ads','Internal DB','Combined sources','Other sources'].map(v=>[v,v]))}${select('metricsAvailability','All availability',state.metricsAvailability,[['available','Available in demo'],['sync','Needs dashboard sync'],['planned','Planned']])}<button class="btn ${state.metricsFavorites?'active-control':''}" id="favoritesOnly" aria-pressed="${state.metricsFavorites}">Favourites ${preferences.favorites.length}</button></div><div class="section-row"><p>${rows.length} of ${dictionary.length} metrics · ${preferences.draft.metrics.length} on your custom dashboard</p><div class="toolbar"><button class="btn dark" id="buildMetric">Build a metric</button><button class="btn" id="downloadMetrics">Export filtered metrics</button><button class="btn dark" data-nav="custom">Open custom dashboard</button></div></div><div class="notice">Add any selectable metric to your dashboard. Meta-only fields awaiting website sync show —; sample values are labelled separately. Planned DB metrics remain specifications. Favourites and dashboard selections save in this browser.</div><div class="dict-grid">${[...new Set(rows.map(r=>r[0]))].map(g=>`<div class="panel dict-group"><h2>${g}</h2><div class="table-wrap"><table><thead><tr><th>Metric</th><th>Definition</th><th>Source</th><th>Sample value</th><th>My dashboard</th></tr></thead><tbody>${rows.filter(r=>r[0]===g).map(r=>{const favorite=preferences.favorites.includes(r[1]),selected=preferences.draft.metrics.includes(r[4]);return `<tr><td><button class="favorite" data-favorite="${esc(r[1])}" aria-label="${favorite?'Unfavourite':'Favourite'} ${esc(r[1])}" aria-pressed="${favorite}">${favorite?'★':'☆'}</button><b>${r[1]}</b></td><td>${r[2]}${metricField(r)}</td><td>${r[3]}</td><td>${metricValue(r,a)}</td><td>${r[4]==='Planned'?'<span class="pill">Needs data source</span>':`<button class="btn ${selected?'active-control':''}" data-toggle-metric="${r[4]}" aria-pressed="${selected}" aria-label="${selected?'Remove':'Add'} ${esc(r[1])} ${selected?'from':'to'} dashboard">${selected?'Added':'Add metric'}</button>`}</td></tr>`;}).join('')}</tbody></table></div></div>`).join('')||'<div class="panel empty">No matching metrics. Change the category, source, availability, or favourites filter.</div>'}</div>`;
};
function addOrRemoveMetric(key){
  if(!metricMap[key])return;
  const selected=preferences.draft.metrics.includes(key);
  preferences.draft.metrics=selected?preferences.draft.metrics.filter(k=>k!==key):[...preferences.draft.metrics,key];
  const ok=persistPreferences();render();showToast(ok?(selected?'Metric removed from your dashboard.':'Metric added to your dashboard.'):'Updated for this session; browser storage unavailable.');
}
function customMetricCard(key,a,b,index){
  const definition=metricMap[key],value=a[key],prior=b[key];
  const delta=change(value,prior),rate=calculatedMetrics.find(m=>m.key===key)?.format==='percent'||metaByKey[key]?.format==='percent'||['hook','hold','ctr','lpRate','showRate','saleRate','regSale','refundRate','match','day2Rate','pitchRate'].includes(key);
  const changeText=prior==null||value==null?'No comparable prior value':rate?`${value-prior>=0?'+':''}${((value-prior)*100).toFixed(1)} pp`:delta==null?'No comparable prior value':`${delta>=0?'+':''}${(delta*100).toFixed(1)}%`;
  const tone=key.startsWith('calc_')||neutralMetrics.has(key)||value==null||prior==null||value===prior?'':(lowerIsBetter.has(key)?value<prior:value>prior)?'up':'down';
  return `<article class="kpi custom-kpi"><div class="kpi-label">${definition[1]}<button class="remove-widget" data-toggle-metric="${key}" aria-label="Remove ${esc(definition[1])} from dashboard">×</button></div><div class="kpi-value">${fmtMetric(key,value)}</div><div class="kpi-foot"><span class="delta ${tone}">${changeText}</span> vs prior ${state.period} days</div><small>${metaByKey[key]&&!demoMetaKeys.has(key)?'Needs dashboard sync · ':''}${definition[3]}</small><div class="metric-reorder"><button class="btn" data-metric-move="${key}" data-step="-1" ${index===0?'disabled':''} aria-label="Move ${esc(definition[1])} earlier">Earlier</button><button class="btn" data-metric-move="${key}" data-step="1" ${index===preferences.draft.metrics.length-1?'disabled':''} aria-label="Move ${esc(definition[1])} later">Later</button><button class="btn text-btn" data-definition="${key}">Definition</button></div></article>`;
}
function dashboardWidget(key,a){
  if(key==='trend')return `<div class="panel"><div class="panel-head"><div><h2>Spend & collections trend</h2><p>Acquisition cohorts · same INR axis</p></div><div class="legend"><span><i style="background:#c6df9e"></i>Spend</span><span><i style="background:#304e37"></i>Net collections</span></div></div><div class="chart">${trend()}</div></div>`;
  if(key==='funnel')return `<div class="panel"><div class="panel-head"><h2>Workshop funnel</h2><button class="btn" data-nav="funnel">Full funnel</button></div><div class="panel-body custom-funnel">${[['Registrations',a.regs,1],['Day 1 attendees',a.show,div(a.show,a.regs)],['Pitch attendees',a.pitch,div(a.pitch,a.show)],['Paid enrolments',a.enrolled,div(a.enrolled,a.pitch)]].map(([l,v,r])=>`<div><span>${l}</span><b>${num(v)}</b><small>${pct(r)} ${l==='Registrations'?'baseline':'of previous stage'}</small><i style="width:${Math.max(2,(v/(a.regs||1))*100)}%"></i></div>`).join('')}</div></div>`;
  if(key==='comparison'){const rows=sortRows(groups('format'),'roas','desc'),max=Math.max(...rows.map(r=>r.roas||0),1);return `<div class="panel"><div class="panel-head"><h2>Collection ROAS by format</h2><button class="btn" data-nav="compare">Compare more</button></div><div class="panel-body compare-bars">${rows.map(r=>`<div class="compare-bar"><span>${r.name}</span><div class="compare-track"><i style="width:${(r.roas||0)/max*100}%"></i></div><b>${mult(r.roas)}</b></div>`).join('')||'<p>No matching data.</p>'}</div></div>`;}
  return `<div class="section-row"><h2>Creative performance</h2><button class="btn" data-nav="creatives">Open library</button></div>${table(creativeRows())}`;
}
function customDashboard(){const a=sum(windowFacts()),b=sum(windowFacts(true)),d=preferences.draft;
  return `<div class="custom-top"><div><span class="eyebrow">YOUR WORKSPACE</span><h2>${esc(d.name)}</h2><p>${d.metrics.length} metrics · ${d.widgets.length} sections · Draft autosaves in this browser</p></div><div class="toolbar"><select id="savedDashboard" aria-label="Load saved dashboard"><option value="">Load a saved dashboard</option>${preferences.saved.map(v=>`<option value="${esc(v.id)}">${esc(v.name)}</option>`).join('')}</select><button class="btn" id="newDashboard">New dashboard</button><button class="btn" id="buildMetric">Build a metric</button><button class="btn dark" id="customizeDashboard">Customize</button></div></div>${preferences.activeId?'<p class="metric-note">Editing a saved dashboard. Choose Save dashboard to update its saved layout and filters. <button class="btn text-btn" id="deleteDashboard">Delete saved dashboard</button></p>':''}<div class="kpis custom-kpis">${d.metrics.map((key,i)=>customMetricCard(key,a,b,i)).join('')||'<div class="panel empty">Choose metrics in Customize or add them from the Metric library.</div>'}</div><div class="custom-widgets">${d.widgets.map((key,index)=>`<section><div class="widget-order"><span>${widgetNames[key]}</span><button class="btn text-btn" data-widget-move="${key}" data-step="-1" ${index===0?'disabled':''}>Earlier</button><button class="btn text-btn" data-widget-move="${key}" data-step="1" ${index===d.widgets.length-1?'disabled':''}>Later</button></div>${dashboardWidget(key,a)}</section>`).join('')}</div><p class="metric-note">Saved dashboards include the brand, program, market, and acquisition window. They are browser-local configurations; sharing a URL does not share the configuration.</p>`;
}
function customizeDialog(){const d=preferences.draft;
  $('#detailBody').innerHTML=`<h2 class="detail-title">Customize your dashboard</h2><p>Choose the KPI cards you need, then select the sections below. Reorder them on the dashboard.</p><form id="customizeForm" class="settings-form"><fieldset><legend>KPI cards</legend><div class="metric-picker">${Object.entries(metricMap).map(([key,r])=>`<label><input type="checkbox" name="metric" value="${key}" ${d.metrics.includes(key)?'checked':''}><span>${r[1]}<small>${r[0]}</small></span></label>`).join('')}</div></fieldset><fieldset><legend>Dashboard sections</legend><div class="widget-picker">${Object.entries(widgetNames).map(([key,label])=>`<label><input type="checkbox" name="widget" value="${key}" ${d.widgets.includes(key)?'checked':''}>${label}</label>`).join('')}</div></fieldset><p id="customizeError" class="form-error" role="alert"></p><button class="btn dark" type="submit">Apply dashboard</button></form>`;
  $('#detail').showModal();$('#customizeForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),metrics=f.getAll('metric'),widgets=f.getAll('widget');if(!metrics.length){$('#customizeError').textContent='Select at least one KPI card.';return;}const preserve=(old,selected)=>[...old.filter(k=>selected.includes(k)),...selected.filter(k=>!old.includes(k))];d.metrics=preserve(d.metrics,metrics);d.widgets=preserve(d.widgets,widgets);const ok=persistPreferences();$('#detail').close();render();showToast(ok?'Dashboard layout updated.':'Updated for this session; browser storage unavailable.');};
}
function saveDashboardDialog(){
  $('#detailBody').innerHTML=`<h2 class="detail-title">Save dashboard</h2><p>Save this layout and its current filters in this browser.</p><form id="saveDashboardForm" class="settings-form"><label>Dashboard name<input name="name" required maxlength="80" value="${esc(preferences.draft.name)}"></label>${preferences.activeId?'<label class="inline-check"><input type="checkbox" name="copy">Save as a new dashboard</label>':''}<button class="btn dark" type="submit">Save dashboard</button><p id="saveError" class="form-error" role="alert"></p></form>`;
  $('#detail').showModal();$('#saveDashboardForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),name=String(f.get('name')).trim();if(!name){$('#saveError').textContent='Enter a dashboard name.';return;}const existing=preferences.saved.find(d=>d.id===preferences.activeId),id=existing&&!f.get('copy')?existing.id:'dashboard-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);if((!existing||f.get('copy'))&&preferences.saved.length>=30){$('#saveError').textContent='You have 30 saved dashboards. Delete one before creating another.';return;}preferences.draft.name=name;const snapshot={...sanitizeDraft(preferences.draft),id,filters:validFilters(state)};preferences.saved=[...preferences.saved.filter(d=>d.id!==id),snapshot];preferences.activeId=id;const ok=persistPreferences();$('#detail').close();render();showToast(ok?'Dashboard saved in this browser.':'Dashboard kept for this session; browser storage unavailable.');};
}
function moveItem(list,key,step){const i=list.indexOf(key),j=i+step;if(i<0||j<0||j>=list.length)return list;const result=[...list];[result[i],result[j]]=[result[j],result[i]];return result;}
function loadDashboard(id){const selected=preferences.saved.find(d=>d.id===id);if(!selected)return;preferences.draft=sanitizeDraft(selected);preferences.activeId=id;Object.assign(state,validFilters(selected.filters));for(const k of ['brand','program','market','period'])$('#'+k).value=state[k];persistPreferences();render();showToast('Dashboard and saved filters loaded.');}

const baseBind=bind;
bind=function(){baseBind();bindMetricBuilder();
  for(const [id,key] of [['sortOrder','sortOrder'],['compareOrder','compareOrder'],['metricsCategory','metricsCategory'],['metricsSource','metricsSource'],['metricsAvailability','metricsAvailability'],['signalSort','signalSort'],['signalOrder','signalOrder']])if($('#'+id))$('#'+id).onchange=e=>{state[key]=e.target.value;if(id==='compareOrder')delete state.tableSort.compare;render();};
  if($('#compareMetric'))$('#compareMetric').onchange=e=>{state.metric=e.target.value;delete state.tableSort.compare;render();};
  document.querySelectorAll('[data-table-sort]').forEach(el=>el.onclick=()=>{const old=currentTableSort(),key=el.dataset.tableSort,order=old.key===key&&old.order==='desc'?'asc':'desc';if(state.view==='creatives'){state.sort=key;state.sortOrder=order;}else state.tableSort[state.view]={key,order};render();});
  document.querySelectorAll('[data-signal-filter]').forEach(el=>el.onclick=()=>{state.signalFilter=el.dataset.signalFilter;render();});
  document.querySelectorAll('[data-favorite]').forEach(el=>el.onclick=()=>{const name=el.dataset.favorite;preferences.favorites=preferences.favorites.includes(name)?preferences.favorites.filter(n=>n!==name):[...preferences.favorites,name];const ok=persistPreferences();render();if(!ok)showToast('Favourites updated for this session only.');});
  document.querySelectorAll('[data-toggle-metric]').forEach(el=>el.onclick=()=>addOrRemoveMetric(el.dataset.toggleMetric));
  for(const type of ['metric','widget'])document.querySelectorAll(`[data-${type}-move]`).forEach(el=>el.onclick=()=>{const list=type==='metric'?'metrics':'widgets';preferences.draft[list]=moveItem(preferences.draft[list],el.dataset[type+'Move'],+el.dataset.step);persistPreferences();render();});
  document.querySelectorAll('[data-definition]').forEach(el=>el.onclick=()=>{const r=metricMap[el.dataset.definition];$('#detailBody').innerHTML=`<h2 class="detail-title">${r[1]}</h2><p>${r[2]}</p><p class="metric-note">Source: ${r[3]} · Sample data only</p>`;$('#detail').showModal();});
  if($('#favoritesOnly'))$('#favoritesOnly').onclick=()=>{state.metricsFavorites=!state.metricsFavorites;render();};
  if($('#downloadMetrics'))$('#downloadMetrics').onclick=()=>download('growthos-filtered-metrics.csv',csv([['Category','Metric','Definition','Source','Prototype field'],...metricRows()]),'text/csv');
  if($('#editRules'))$('#editRules').onclick=rulesDialog;
  if($('#customizeDashboard'))$('#customizeDashboard').onclick=customizeDialog;
  if($('#newDashboard'))$('#newDashboard').onclick=()=>{preferences.draft=defaultDraft();preferences.activeId=null;persistPreferences();render();showToast('New dashboard draft created. Saved dashboards are still available.');};
  if($('#savedDashboard'))$('#savedDashboard').onchange=e=>loadDashboard(e.target.value);
  if($('#deleteDashboard'))$('#deleteDashboard').onclick=()=>{const id=preferences.activeId,name=preferences.saved.find(x=>x.id===id)?.name;$('#detailBody').innerHTML=`<h2 class="detail-title">Delete saved dashboard?</h2><p>${esc(name||'This dashboard')} will be removed from this browser. The current draft remains available.</p><div class="form-actions"><button class="btn" id="cancelDelete">Cancel</button><button class="btn dark" id="confirmDelete">Delete saved dashboard</button></div>`;$('#detail').showModal();$('#cancelDelete').onclick=()=>$('#detail').close();$('#confirmDelete').onclick=()=>{preferences.saved=preferences.saved.filter(x=>x.id!==id);preferences.activeId=null;persistPreferences();$('#detail').close();render();showToast('Saved dashboard deleted.');};};
};
const saveView=$('#save').onclick;
$('#save').onclick=()=>state.view==='custom'?saveDashboardDialog():saveView();
const baseRender=render;
render=function(){baseRender();syncDateControls();bindDateControls();$('#countryContext').textContent=marketLabel(state.market)+' · Country data is illustrative';$('#save').textContent=state.view==='custom'?'Save dashboard':'Save this view';$('#export').style.display=['overview','custom','signals','creatives','funnel','compare'].includes(state.view)?'block':'none';};
function exportData(){
  if(state.view==='custom'){const a=sum(windowFacts()),b=sum(windowFacts(true));return [['SAMPLE DATA','Value','Previous value','Source','Brand','Program','Market','Window days','Start date','End date'],...preferences.draft.metrics.map(key=>[metricMap[key][1],a[key],b[key],metricMap[key][3],state.brand,state.program,marketLabel(state.market),state.period,reportRange().start,reportRange().end])];}
  const rows=state.view==='signals'?signalRows():state.view==='creatives'?sortRows(matchingCreatives(),state.sort,state.sortOrder):sortRows(state.view==='compare'?groups(state.group):state.view==='funnel'?groups('program'):state.view==='overview'?sortRows(creativeRows(),'spend','desc').slice(0,5):creativeRows(),currentTableSort().key,currentTableSort().order);
  if(state.view==='creatives'){const columns=[...creativeMetaMetrics,...creativeDbMetrics];return [['SAMPLE DATA','Brand','Program','Market',...creativeMetaMetrics.map(([,label])=>'Meta · '+label),...creativeDbMetrics.map(([,label])=>'DB · '+label),'DB outcome signal','Evidence','Window days','Outcomes through','Start date','End date'],...rows.map(r=>{const a=classifyPerformance(r);return [r.name,r.brand,r.program,r.market,...columns.map(([key])=>r[key]),a.label,a.reason,state.period,'2026-12-06',reportRange().start,reportRange().end];})];}
  return [['SAMPLE DATA','Brand / group','Program','Market','Spend INR','Registrations','Day1 attendees','Paid enrolments','Net collections INR','Collection ROAS','Assessment','Evidence','Window days','Outcomes through','Start date','End date'],...rows.map(r=>{const a=classifyPerformance(r);return [r.name,r.brand||(state.view==='compare'?state.group:'Program'),r.program||state.program,r.market||marketLabel(state.market),r.spend,r.regs,r.show,r.enrolled,r.net,r.roas,a.label,a.reason,state.period,'2026-12-06',reportRange().start,reportRange().end];})];
}
$('#export').onclick=()=>{download('growthos-'+state.view+'-sample.csv',csv(exportData()),'text/csv');showToast('Exported the current filtered and sorted view.');};
// Keep the familiar entry point first, with customization and signals alongside it.
const pageOrder=['overview','custom','meta','creatives','signals','funnel','compare','experiments','metrics','sources'];
const pageEntries=Object.fromEntries(pageOrder.map(k=>[k,pages[k]]));for(const key of Object.keys(pages))delete pages[key];Object.assign(pages,pageEntries);
window.onhashchange=()=>{const key=location.hash.slice(1);state.view=pages[key]?key:'overview';render();window.scrollTo(0,0);};
state.view=pages[location.hash.slice(1)]?location.hash.slice(1):'overview';render();
