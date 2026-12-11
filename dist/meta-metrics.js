// Meta definitions and field mappings. Provider values are never fabricated.
const metaDefinitions = [
  {
    "key": "spend",
    "label": "Ad spend",
    "group": "Delivery",
    "format": "money",
    "definition": "Media spend in reporting currency. Keep currencies separate until a dated FX conversion is applied.",
    "field": "spend"
  },
  {
    "key": "impressions",
    "label": "Impressions",
    "group": "Delivery",
    "format": "number",
    "definition": "Times ads were displayed. Add only disjoint fact rows.",
    "field": "impressions"
  },
  {
    "key": "reach",
    "label": "Reach",
    "group": "Delivery",
    "format": "number",
    "definition": "Unique people reached at the requested reporting scope. Never sum across ads, dates, countries, or accounts.",
    "field": "reach"
  },
  {
    "key": "frequency",
    "label": "Frequency",
    "group": "Delivery",
    "format": "multiple",
    "definition": "Impressions / deduplicated reach at the same scope. Do not average row frequencies.",
    "field": "frequency"
  },
  {
    "key": "cpm",
    "label": "CPM",
    "group": "Delivery",
    "format": "money",
    "definition": "Spend / impressions × 1,000.",
    "field": "cpm"
  },
  {
    "key": "costReach",
    "label": "Cost per 1,000 people reached",
    "group": "Delivery",
    "format": "money",
    "definition": "Spend / deduplicated reach × 1,000. Requires scope-specific reach.",
    "field": "cpp"
  },
  {
    "key": "allClicks",
    "label": "Clicks (all)",
    "group": "Traffic",
    "format": "number",
    "definition": "All ad clicks, distinct from link clicks and outbound clicks.",
    "field": "clicks"
  },
  {
    "key": "allCTR",
    "label": "CTR (all)",
    "group": "Traffic",
    "format": "percent",
    "definition": "All clicks / impressions.",
    "field": "ctr"
  },
  {
    "key": "allCPC",
    "label": "CPC (all)",
    "group": "Traffic",
    "format": "money",
    "definition": "Spend / all clicks.",
    "field": "cpc"
  },
  {
    "key": "uniqueClicks",
    "label": "Unique clicks",
    "group": "Traffic",
    "format": "number",
    "definition": "People who clicked; request at the exact scope, do not sum.",
    "field": "unique_clicks"
  },
  {
    "key": "uniqueCTR",
    "label": "Unique CTR",
    "group": "Traffic",
    "format": "percent",
    "definition": "Unique clicks / reach at the same scope.",
    "field": "unique_ctr"
  },
  {
    "key": "linkClicks",
    "label": "Link clicks",
    "group": "Traffic",
    "format": "number",
    "definition": "Clicks on links within or outside Meta.",
    "field": "inline_link_clicks"
  },
  {
    "key": "linkCTR",
    "label": "Link CTR",
    "group": "Traffic",
    "format": "percent",
    "definition": "Link clicks / impressions.",
    "field": "inline_link_click_ctr"
  },
  {
    "key": "linkCPC",
    "label": "Cost per link click",
    "group": "Traffic",
    "format": "money",
    "definition": "Spend / link clicks.",
    "field": "cost_per_inline_link_click"
  },
  {
    "key": "uniqueLinkClicks",
    "label": "Unique link clicks",
    "group": "Traffic",
    "format": "number",
    "definition": "Unique link clickers; non-additive across scopes.",
    "field": "unique_inline_link_clicks"
  },
  {
    "key": "clicks",
    "label": "Outbound clicks",
    "group": "Traffic",
    "format": "number",
    "definition": "Clicks that take people away from Meta properties.",
    "field": "outbound_clicks"
  },
  {
    "key": "ctr",
    "label": "Outbound CTR",
    "group": "Traffic",
    "format": "percent",
    "definition": "Outbound clicks / impressions.",
    "field": "outbound_clicks_ctr"
  },
  {
    "key": "cpc",
    "label": "Outbound CPC",
    "group": "Traffic",
    "format": "money",
    "definition": "Spend / outbound clicks.",
    "field": "cost_per_outbound_click"
  },
  {
    "key": "uniqueOutbound",
    "label": "Unique outbound clicks",
    "group": "Traffic",
    "format": "number",
    "definition": "Unique people clicking away from Meta; non-additive.",
    "field": "unique_outbound_clicks"
  },
  {
    "key": "lpv",
    "label": "Landing page views",
    "group": "Traffic",
    "format": "number",
    "definition": "Loaded destination pages reported by Meta; depends on event tracking.",
    "field": "actions:landing_page_view"
  },
  {
    "key": "costLPV",
    "label": "Cost per landing page view",
    "group": "Traffic",
    "format": "money",
    "definition": "Spend / landing page views.",
    "field": "spend / actions:landing_page_view"
  },
  {
    "key": "clickToLPV",
    "label": "Click to landing page",
    "group": "Traffic",
    "format": "percent",
    "definition": "Landing page views / outbound clicks; not all clicks.",
    "field": "actions:landing_page_view / outbound_clicks"
  },
  {
    "key": "videoStarts",
    "label": "Video starts",
    "group": "Video",
    "format": "number",
    "definition": "Platform-reported video plays; exclude static creatives.",
    "field": "video_play_actions"
  },
  {
    "key": "v3",
    "label": "3-second video views",
    "group": "Video",
    "format": "number",
    "definition": "Platform video-view actions; retain short-video semantics.",
    "field": "actions:video_view"
  },
  {
    "key": "costV3",
    "label": "Cost per 3-second view",
    "group": "Video",
    "format": "money",
    "definition": "Video-only spend / 3-second views. Excludes static spend.",
    "field": "video-only spend / actions:video_view"
  },
  {
    "key": "hook",
    "label": "Hook rate",
    "group": "Video",
    "format": "percent",
    "definition": "3-second views / video impressions. Static impressions excluded.",
    "field": "actions:video_view / video impressions"
  },
  {
    "key": "v15",
    "label": "15-second video views",
    "group": "Video",
    "format": "number",
    "definition": "15-second plays for eligible videos; do not substitute short completions.",
    "field": "video_15_sec_watched_actions"
  },
  {
    "key": "hold",
    "label": "15-second hold rate",
    "group": "Video",
    "format": "percent",
    "definition": "15-second views / 3-second views for videos at least 15 seconds long.",
    "field": "eligible video_15_sec_watched_actions / 3-second views"
  },
  {
    "key": "v30",
    "label": "30-second video views",
    "group": "Video",
    "format": "number",
    "definition": "30-second views; preserve provider short-video semantics.",
    "field": "video_30_sec_watched_actions"
  },
  {
    "key": "thruplays",
    "label": "ThruPlays",
    "group": "Video",
    "format": "number",
    "definition": "Plays to completion or at least 15 seconds, according to video duration.",
    "field": "video_thruplay_watched_actions"
  },
  {
    "key": "costThruplay",
    "label": "Cost per ThruPlay",
    "group": "Video",
    "format": "money",
    "definition": "Eligible video spend / ThruPlays; do not include static spend.",
    "field": "cost_per_thruplay"
  },
  {
    "key": "v25",
    "label": "Video views at 25%",
    "group": "Video",
    "format": "number",
    "definition": "Plays reaching 25% of video duration.",
    "field": "video_p25_watched_actions"
  },
  {
    "key": "v50",
    "label": "Video views at 50%",
    "group": "Video",
    "format": "number",
    "definition": "Plays reaching 50% of video duration.",
    "field": "video_p50_watched_actions"
  },
  {
    "key": "v75",
    "label": "Video views at 75%",
    "group": "Video",
    "format": "number",
    "definition": "Plays reaching 75% of video duration.",
    "field": "video_p75_watched_actions"
  },
  {
    "key": "v95",
    "label": "Video views at 95%",
    "group": "Video",
    "format": "number",
    "definition": "Plays reaching 95% of video duration.",
    "field": "video_p95_watched_actions"
  },
  {
    "key": "v100",
    "label": "Video views at 100%",
    "group": "Video",
    "format": "number",
    "definition": "Plays reaching the end of a video.",
    "field": "video_p100_watched_actions"
  },
  {
    "key": "videoCompletion",
    "label": "Video completion rate",
    "group": "Video",
    "format": "percent",
    "definition": "100% plays / video starts for matching eligible assets.",
    "field": "video_p100_watched_actions / video_play_actions"
  },
  {
    "key": "avgWatchTime",
    "label": "Average watch time",
    "group": "Video",
    "format": "seconds",
    "definition": "Provider average at the requested scope; never average row averages.",
    "field": "video_avg_time_watched_actions"
  },
  {
    "key": "metaLeads",
    "label": "Meta leads",
    "group": "Conversions",
    "format": "number",
    "definition": "Meta-attributed lead events. Choose one canonical event per reporting objective; never add overlapping lead types.",
    "field": "actions:lead"
  },
  {
    "key": "websiteLeads",
    "label": "Website leads",
    "group": "Conversions",
    "format": "number",
    "definition": "Website lead events attributed by Meta; separate from DB registrations.",
    "field": "actions:offsite_conversion.fb_pixel_lead"
  },
  {
    "key": "instantLeads",
    "label": "Instant form leads",
    "group": "Conversions",
    "format": "number",
    "definition": "On-Meta form leads; event availability depends on the campaign.",
    "field": "actions:onsite_conversion.lead_grouped"
  },
  {
    "key": "metaCPL",
    "label": "Cost per Meta lead",
    "group": "Conversions",
    "format": "money",
    "definition": "Spend / Meta lead events under the displayed attribution window.",
    "field": "spend / actions:lead"
  },
  {
    "key": "metaRegistrations",
    "label": "Meta complete registrations",
    "group": "Conversions",
    "format": "number",
    "definition": "Meta-attributed registration events, not deduplicated DB learner records.",
    "field": "actions:complete_registration"
  },
  {
    "key": "metaCostRegistration",
    "label": "Cost per Meta registration",
    "group": "Conversions",
    "format": "money",
    "definition": "Spend / Meta complete-registration events.",
    "field": "spend / actions:complete_registration"
  },
  {
    "key": "metaContentViews",
    "label": "Content views",
    "group": "Conversions",
    "format": "number",
    "definition": "Meta-attributed view-content events.",
    "field": "actions:view_content"
  },
  {
    "key": "metaATC",
    "label": "Adds to cart",
    "group": "Conversions",
    "format": "number",
    "definition": "Attributed add-to-cart events; may not apply to workshop funnels.",
    "field": "actions:add_to_cart"
  },
  {
    "key": "metaCheckout",
    "label": "Checkouts initiated",
    "group": "Conversions",
    "format": "number",
    "definition": "Attributed initiate-checkout events.",
    "field": "actions:initiate_checkout"
  },
  {
    "key": "metaPurchases",
    "label": "Meta purchases",
    "group": "Conversions",
    "format": "number",
    "definition": "Meta-attributed purchase events. Not the same as DB enrolments or cash collections.",
    "field": "actions:purchase"
  },
  {
    "key": "websitePurchases",
    "label": "Website purchases",
    "group": "Conversions",
    "format": "number",
    "definition": "Website purchase events under the stated attribution setting.",
    "field": "actions:offsite_conversion.fb_pixel_purchase"
  },
  {
    "key": "metaPurchaseValue",
    "label": "Meta purchase value",
    "group": "Conversions",
    "format": "money",
    "definition": "Meta-attributed purchase value; do not add to database collections.",
    "field": "action_values:purchase"
  },
  {
    "key": "websitePurchaseValue",
    "label": "Website purchase value",
    "group": "Conversions",
    "format": "money",
    "definition": "Website purchase value reported by Meta.",
    "field": "action_values:offsite_conversion.fb_pixel_purchase"
  },
  {
    "key": "metaCPA",
    "label": "Cost per Meta purchase",
    "group": "Conversions",
    "format": "money",
    "definition": "Spend / Meta purchases, same scope and attribution.",
    "field": "spend / actions:purchase"
  },
  {
    "key": "metaRoas",
    "label": "Meta purchase ROAS",
    "group": "Conversions",
    "format": "multiple",
    "definition": "Meta-attributed purchase value / spend, kept separate from DB collection ROAS.",
    "field": "purchase_roas"
  },
  {
    "key": "websiteROAS",
    "label": "Website purchase ROAS",
    "group": "Conversions",
    "format": "multiple",
    "definition": "Website purchase value / spend, same attribution setting.",
    "field": "website_purchase_roas"
  },
  {
    "key": "metaPurchaseCVR",
    "label": "Landing page to Meta purchase",
    "group": "Conversions",
    "format": "percent",
    "definition": "Website purchase events / landing-page views. Event attribution may differ from session conversion.",
    "field": "website purchases / landing-page views"
  },
  {
    "key": "postEngagement",
    "label": "Post engagements",
    "group": "Engagement",
    "format": "number",
    "definition": "Platform-reported post engagement; do not add component events to this total.",
    "field": "actions:post_engagement"
  },
  {
    "key": "engagementRate",
    "label": "Post engagement rate",
    "group": "Engagement",
    "format": "percent",
    "definition": "Post engagements / impressions; interactions may exceed unique people.",
    "field": "post engagements / impressions"
  },
  {
    "key": "costEngagement",
    "label": "Cost per post engagement",
    "group": "Engagement",
    "format": "money",
    "definition": "Spend / post engagements.",
    "field": "spend / post engagements"
  },
  {
    "key": "reactions",
    "label": "Post reactions",
    "group": "Engagement",
    "format": "number",
    "definition": "Reactions reported for the selected scope.",
    "field": "actions:post_reaction"
  },
  {
    "key": "comments",
    "label": "Post comments",
    "group": "Engagement",
    "format": "number",
    "definition": "Comment events reported for the selected scope.",
    "field": "actions:comment"
  },
  {
    "key": "shares",
    "label": "Post shares",
    "group": "Engagement",
    "format": "number",
    "definition": "Share events reported for the selected scope.",
    "field": "actions:post"
  },
  {
    "key": "saves",
    "label": "Post saves",
    "group": "Engagement",
    "format": "number",
    "definition": "Saved-post events when returned by Meta.",
    "field": "actions:onsite_conversion.post_save"
  },
  {
    "key": "pageLikes",
    "label": "Page likes",
    "group": "Engagement",
    "format": "number",
    "definition": "Page-like actions attributed to advertising where supported.",
    "field": "actions:like"
  },
  {
    "key": "qualityRank",
    "label": "Quality ranking",
    "group": "Diagnostics",
    "format": "text",
    "definition": "Ad-level categorical diagnostic. Do not sum or average. Missing or insufficient delivery is unavailable, not poor performance.",
    "field": "quality_ranking"
  },
  {
    "key": "engagementRank",
    "label": "Engagement rate ranking",
    "group": "Diagnostics",
    "format": "text",
    "definition": "Ad-level categorical diagnostic. Do not sum or average. Missing or insufficient delivery is unavailable, not poor performance.",
    "field": "engagement_rate_ranking"
  },
  {
    "key": "conversionRank",
    "label": "Conversion rate ranking",
    "group": "Diagnostics",
    "format": "text",
    "definition": "Ad-level categorical diagnostic. Do not sum or average. Missing or insufficient delivery is unavailable, not poor performance.",
    "field": "conversion_rate_ranking"
  }
];
const metaByKey=Object.fromEntries(metaDefinitions.map(r=>[r.key,r]));
const demoMetaKeys=new Set(['spend','impressions','cpm','clicks','ctr','cpc','lpv','costLPV','clickToLPV','v3','costV3','hook','v15','hold','v100','metaRoas']);
for(let i=dictionary.length-1;i>=0;i--)if(dictionary[i][3].startsWith('Meta Ads'))dictionary.splice(i,1);
for(const r of metaDefinitions)dictionary.push(['Meta · '+r.group,r.label,r.definition,'Meta Ads',r.key]);
const beforeMetaSum=sum;
sum=function(rows){const a=beforeMetaSum(rows);for(const key of Object.keys(metaByKey))if(!(key in a))a[key]=null;a.costLPV=div(a.spend,a.lpv);a.clickToLPV=div(a.lpv,a.clicks);a.costV3=rows.incompleteComparison?null:div(rows.filter(r=>r.vimp>0).reduce((s,r)=>s+r.spend,0),a.v3);return a;};
const baseFormat=fmtMetric;
function formatTyped(type,value){if(value==null||typeof value==='number'&&!Number.isFinite(value))return '—';return type==='money'?money(value):type==='percent'?pct(value):type==='multiple'?mult(value):type==='seconds'?Number(value).toFixed(1)+' s':type==='text'?esc(value):Number(value).toLocaleString('en-IN',{maximumFractionDigits:2});}
fmtMetric=function(key,value){return metaByKey[key]?formatTyped(metaByKey[key].format,value):baseFormat(key,value);};
function metricAvailability(row){return row[4]==='Planned'?'planned':metaByKey[row[4]]&&!demoMetaKeys.has(row[4])?'sync':'available';}
function metricValue(row,a){const status=metricAvailability(row);return status==='planned'?'<span class="pill">Planned</span>':status==='sync'?'<span class="pill warn">Needs dashboard sync</span>':fmtMetric(row[4],a[row[4]]);}
function metricField(row){const field=metaByKey[row[4]]?.field;return field?'<small class="field-mapping">Meta field: '+esc(field)+'</small>':'';}
function metaView(){const a=sum(windowFacts());return `<div class="notice"><b>Meta MCP access verified · 11 Dec 2026.</b> Reporting scope: all GrowthSchool and Outskill accounts. This website still displays sample metrics; automatic dashboard sync and real ad media are not configured. Missing metrics are shown as unavailable, never zero.</div><div class="section-row"><div><h2>${metaDefinitions.length} Meta reporting metrics</h2><p>Delivery, traffic, video, conversions, engagement, and diagnostics</p></div><button class="btn" data-nav="metrics">Open metric library</button></div>${[...new Set(metaDefinitions.map(r=>r.group))].map(group=>`<section class="meta-section"><h2>${group}</h2><div class="meta-grid">${metaDefinitions.filter(r=>r.group===group).map(r=>`<article class="kpi"><div class="kpi-label">${r.label}</div><div class="kpi-value">${fmtMetric(r.key,a[r.key])}</div><small>${demoMetaKeys.has(r.key)?'Sample value':'Needs dashboard sync'}</small><p>${r.definition}</p><button class="btn" data-toggle-metric="${r.key}">${preferences.draft.metrics.includes(r.key)?'Remove from dashboard':'Add to dashboard'}</button></article>`).join('')}</div></section>`).join('')}<p class="metric-note">Reach and unique metrics are non-additive. All, link, and outbound clicks remain distinct. Meta conversion events stay separate from DB attendance, enrolments, and collections. <a href="https://developers.secure.facebook.com/docs/graph-api/reference/adaccount/insights" target="_blank" rel="noopener">Meta field reference</a></p>`;}
pages.meta=['Meta metrics','The metrics behind your ads.','Explore delivery, attention, traffic, and Meta-attributed outcomes.'];paths.meta=paths.compare;
const previousSources=sources;sources=function(){return previousSources().replace('NOT CONNECTED','MCP VERIFIED · SITE SYNC PENDING').replace('Ad delivery, spend, assets, outbound clicks, video retention, and Meta-attributed conversions.','Meta reporting access was verified in this chat on 11 Dec 2026. All GrowthSchool and Outskill accounts are in scope. The hosted website is still using sample data; live sync requires a supported server connector.').replace('Proposed sync','Website sync').replace('Hourly + daily reconciliation','Not configured');};
