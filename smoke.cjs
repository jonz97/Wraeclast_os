const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict');
const store=new Map();const elements=new Map();
function elem(sel){if(!elements.has(sel))elements.set(sel,{innerHTML:'',textContent:'',style:{},classList:{toggle(){},remove(){}},addEventListener(){},dataset:{}});return elements.get(sel)}
const ctx=vm.createContext({console, Date, setTimeout,clearTimeout,URL,Blob,CompressionStream,Response,location:{hash:''},document:{title:'',querySelector:elem,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},addEventListener(){},window:{confirm:()=>true}});
const call=s=>vm.runInContext(s,ctx);
call(fs.readFileSync('data.js','utf8')+'\n'+['temple-guides.js','temple-layouts.js','game-icons.js','premium-crafts.js','weapon-data.js','weapon-lab.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\n'+fs.readFileSync('app.js','utf8'));
assert.equal((elem('#app').innerHTML.match(/role="gridcell"/g)||[]).length,81);
assert.equal(call('Object.values(state.board).filter(x=>x.type==="golem").length'),2);
assert.equal(call('state.offers.length'),6);
assert.equal(call('state.med.golem'),1);
call('selectOffer(0);setTile(14)');
assert.equal(call('state.board[14].type'),'jiquani');
assert.equal(call('state.offers.length'),5);
call('selectTool("dynamo");setTile(0)');
assert.equal(call('state.board[0].type'),'dynamo');
call('simulate()');
assert.equal(call('!!simulation'),true);
call('simulation=null;go("recipes")');
assert(elem('#app').innerHTML.includes('Shopping list'));
assert.equal(call('ev(currentRecipe()).missing'),true);
call('currentRecipe().items[0].price=2;currentRecipe().items[1].price=1;currentRecipe().sale=100;currentRecipe().hit=100;currentRecipe().quote={baseAt:Date.now(),saleAt:Date.now()}');
assert.equal(call('ev(currentRecipe()).profit'),97);
call('go("exchange")');
assert(elem('#app').innerHTML.includes('Route filters'));
console.log('Exchange scan',call('JSON.stringify({plans:exResults.plans.length,best:exResults.plans[0]?.net,error:exResults.error})'));
assert.equal(call('Boolean(exResults.error)'),false);
call('appendLedger("Test","test",3,100);go("profit")');
assert(elem('#app').innerHTML.includes('Transactions'));
assert.equal(call('state.ledger.length'),1);
assert.equal(JSON.parse(store.get('wraeclast-os-save-v1')).ledger[0].name,'test');
call('go("guide")');assert(elem('#app').innerHTML.includes('Build milestones'));
assert(elem('#app').innerHTML.includes('Atziri / unlock Atlas'));
call('state.strategy="snake";go("guide")');
assert(elem('#app').innerHTML.includes('Snake construction reserve'));
assert(elem('#app').innerHTML.includes('Example joining sequence'));
assert(elem('#app').innerHTML.includes('Sources &amp; version notes'));
call('state.secrets=true;state.researchOffered=2;state.restrictedBase=3;state.restrictedBonus=1;state.restrictedPlaced=1;render()');
assert(elem('#app').innerHTML.includes('5 / 6'));
assert.equal(call('R.terraform_forest.restricted'),true);
call('state.board={0:{type:"alchemy",tier:1},1:{type:"thaum",tier:1},9:{type:"thaum",tier:1}}');
assert.equal(call('tierSuggestions()[0].tier'),3);
call('state.board={0:{type:"commander",tier:1},1:{type:"garrison",tier:1},9:{type:"garrison",tier:1}}');
assert.equal(call('tierSuggestions()[0].tier'),2);
call('go("exchange")');assert(elem('#app').innerHTML.includes('Report window'));
call('go("settings")');assert(elem('#app').innerHTML.includes('Vault placement hints'));
console.log('PASS: 81 board cells, screenshot, card placement, medallion inventory, layout editing, loss simulation, crafting math, arbitrage scan, ledger and persisted save; all pages rendered.');

// v1.2 regression checks.
assert.equal(call('PremiumCrafts.list.length'),12);
assert.equal(call('PremiumCrafts.list.every(r=>r.hit===null && r.items.slice(1).every(i=>i.key))'),true);
assert.equal(call('mergePremium({...initial(),premiumCatalogVersion:0,recipes:clone(Recipes.starters)}).recipes.length'),call('Recipes.starters.length+12'));
assert.equal(call('mergePremium(initial()).recipes.length'),call('initial().recipes.length'));
assert.equal(call(`Object.entries(TempleLayouts.templates).every(([id,t])=>{
 const g=TempleLayouts.goals(id),seen=new Set([76]),queue=[76];while(queue.length){for(const n of neighbors(queue.shift()))if(g[n]&&!g[n].junk&&!seen.has(n)){seen.add(n);queue.push(n)}}
 return t.rows.length===9&&t.rows.every(r=>r.length===9)&&Object.entries(g).every(([i,v])=>v.junk||seen.has(+i))
})`),true);
call('state=initial();go("temple")');
const before=call('JSON.stringify(state.board)');
call('state.targetPlan="snake";render()');
assert.equal(call('JSON.stringify(state.board)'),before);
assert(elem('#app').innerHTML.includes('Permanent snake blueprint'));
assert(elem('#app').innerHTML.includes('Step-by-step placement'));
call('state.board={76:{type:"path",tier:1}};state.targetPlan="forge";state.strategy="snake";state.offers=["garrison","smithy"];state.offerSlots=[[77],[75]];state.med={};render()');
assert.equal(call('guidedMoves().every(v=>v.confirmed&&[75,77].includes(v.tile))'),true);
assert.equal(call('guidedMoves().length'),2);
call('selectOffer(0);setTile(77)');
assert.equal(call('state.board[77].type'),'garrison');
assert.equal(call('state.placementHistory[0].tile'),77);
assert.equal(call('state.offerSlots[0][0]'),75);
assert.equal(call('guidedMoves()[0].tile'),75);
assert.equal(call('roomIcon("garrison").includes("IconGarrison.webp")'),true);
call('go("recipes");state.craftTier="Premium 20–100 Div";state.recipeId=PremiumCrafts.list[0].id;render()');
assert(elem('#app').innerHTML.includes('Premium 20–100 Div'));
assert.equal(call('ev(currentRecipe()).missing'),true);
call('state=initial();go("exchange")');
assert(elem('#app').innerHTML.includes('currency-icon'));
console.log('PASS: all target schematics connected, board preserved, confirmed placement and history, premium migration and no assumed hit rate, room/currency icons.');

// v1.3: three-currency conversion, price provenance, live-lot validation.
call('state=initial();state.userRates[Market.DIV]=300;state.userRates[CHAOS_KEY]=10;go("recipes")');
assert.equal(call('convertUnit(1,"Div","Chaos")'),30);
assert.equal(call('convertUnit(7,"Chaos","Ex")'),70);
assert.equal(call('convertUnit(300,"Ex","Div")'),1);
assert(elem('#app').innerHTML.includes('Currency converter'));
call('state.recipeId="ruby-ring";currentRecipe().unit="Chaos";currentRecipe().items[0].price=3;currentRecipe().items[1].price=2;currentRecipe().sale=10;state.budget=1;state.unit="Div"');
assert.equal(call('ev(currentRecipe()).missing'),true);
call('currentRecipe().quote={baseAt:Date.now(),saleAt:Date.now()};currentRecipe().hit=100');
assert.equal(call('ev(currentRecipe()).cost'),50);
assert.equal(call('ev(currentRecipe()).profit'),50);
assert.equal(call('Trade.tradeQuery(currentRecipe(),false).filters.trade_filters'),undefined);
call('currentRecipe().quote.baseAt=Date.now()-GEAR_TTL-1000');
assert.equal(call('ev(currentRecipe()).missing'),true);
call('currentRecipe().quote={baseAt:Date.now(),saleAt:Date.now(),unavailable:true}');
assert.equal(call('ev(currentRecipe()).reached'),false);
call('state=initial();go("exchange")');
assert(elem('#app').innerHTML.includes('Market arbitrage desk'));
assert(elem('#app').innerHTML.includes('Actual give'));
assert.equal(call('liveEvaluation(exResults.plans[0]).all'),false);
call('let testPlan=exResults.plans[0];state.exchange.liveLots[planKey(testPlan)]={};testPlan.legs.forEach((l,i)=>state.exchange.liveLots[planKey(testPlan)][i]={pay:l.pay,take:l.take,stock:true,at:Date.now()})');
assert.equal(call('liveEvaluation(testPlan).all'),true);
assert.equal(call('liveEvaluation(testPlan).result.error'),'');
call('state.exchange.liveLots[planKey(testPlan)][0].at=Date.now()-LIVE_TTL-1000');
assert.equal(call('liveEvaluation(testPlan).all'),false);
console.log('PASS: Chaos conversion, actual quote freshness, no-match blocking, uncapped trade search, live lot verification and expiry.');

assert.equal(call('currencyIcon("14").includes("currency-sprite")'),true);
assert.equal(call('LocalCurrencyAtlas.ids.length'),90);

call('go("craft")');
assert(elem('#app').innerHTML.includes('Crafting Lab'));
assert(elem('#app').innerHTML.includes('Bankroll stress test'));
assert.equal(call('weaponPlan().bankroll'),8);
assert.equal(call('weaponPlan().markup'),25);
assert.equal(call('WeaponData.dagger.filter(g=>g.side==="prefix").flatMap(g=>g.tiers).reduce((n,t)=>n+t.weight,0)'),44655);
assert.equal(call('WeaponData.quarterstaff.filter(g=>g.side==="prefix").flatMap(g=>g.tiers).reduce((n,t)=>n+t.weight,0)'),44655);
assert.equal(call('Object.values(WeaponData).every(gs=>gs.every(g=>g.tiers.every((t,i)=>t.tier===i+1&&t.weight>0)))'),true);
assert.equal(call('WeaponLab.eligibleTiers({tiers:[{tier:1,ilvl:30,weight:100},{tier:2,ilvl:15,weight:200}]},82,50).length'),1);
assert.equal(call('WeaponLab.eligibleTiers({tiers:[{tier:1,ilvl:30,weight:100},{tier:2,ilvl:15,weight:200}]},20,50)[0].tier'),2);
assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).total'),33055); // 44655 - 6300 - 5300
assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).target'),175); // T1–T3 % phys
call('state.weaponLab=WeaponLab.preset("dagger");Object.assign(state.weaponLab,{discount:0,cap:2,quoteAt:Date.now()});for(const [k,v] of Object.entries({base:1,setup:0,finish:0,sale:3,miss:1,omen:.1,normal:.1,greater:.1,perfect:.1}))state.weaponLab.prices[k]={value:v,unit:"Div"};Object.assign(state.weaponLab.manual,{enabled:true,confirmed:true,method:"greater",target:50,total:100})');
const wres=JSON.parse(call('JSON.stringify(WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate))'));
assert(Math.abs(wres.profit-.8)<1e-7);assert(Math.abs(wres.roi-2/3)<1e-7);assert.equal(wres.attempts,6);assert.equal(wres.qualifies,true);assert(Math.abs(wres.required-2)<1e-7);assert(Math.abs(wres.maxBase-1.4)<1e-7);assert(Math.abs(wres.lossChance-1/64)<1e-7);
call('weaponPlan().quoteAt=Date.now()-900001');assert.equal(call('WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate).qualifies'),false);
call('weaponPlan().quoteAt=Date.now();weaponPlan().baseUnavailable=true');assert.equal(call('WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate).qualifies'),false);
call('state.weaponLab=WeaponLab.preset("bow");weaponPlan().side="suffix";weaponPlan().owned=[];weaponPlan().occupied=0;weaponPlan().opposite=3;weaponPlan().control="full"');assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).uncertain'),true);
call('state.weaponLab=WeaponLab.preset("dagger");weaponPlan().occupied=3');assert.equal(call('WeaponLab.roll(weaponPlan(),WeaponLab.methods[0]).p'),null);
console.log('PASS: five weapon pools, tier floors/fallbacks and blockers, exact/manual probabilities, expected ROI, required sale, bankroll stress test, quote expiry and uncertainty gates.');

// v1.5: volume presets, broader normal pools, quote-weighted EV, and actual session.
call('state=initial();go("craft")');
assert.equal(call('state.exchange.depth'),250);
assert.equal(call('Object.keys(WeaponData).length'),9);
assert.equal(call('Object.values(WeaponData).flatMap(g=>g.flatMap(x=>x.tiers)).length'),1495);
assert.equal(call('WeaponData.boots.filter(g=>g.side==="prefix").length'),6);
assert.equal(call('WeaponData.gloves.filter(g=>g.side==="prefix").length'),10);
assert.equal(call('WeaponData.ring.filter(g=>g.side==="prefix").length'),13);
assert.equal(call('WeaponData.amulet.filter(g=>g.side==="suffix").length'),22);
assert.equal(call('WeaponData.ring.find(g=>/increased Fire Damage$/.test(g.label)).tiers[2].roll'),'(24–28)% increased Fire Damage');
assert.equal(call('WeaponData.ring.find(g=>/increased Fire Damage$/.test(g.label)).tiers[0].approx'),true);
assert.equal(call('CraftResearch.parse("1 div, 20c, 100ex",x=>({Div:100,Chaos:5,Ex:1})[x]).join(",")'),'1,1,1');
assert.equal(call('CraftResearch.parse("12 invalid",unitRate)'),null);
call('state.weaponLab=WeaponLab.preset("boots");let bw=weaponPlan();bw.base="Test hybrid";bw.researchMode=true;bw.targets={};for(const g of WeaponData.boots.filter(g=>g.side==="prefix").slice(0,2))bw.targets[g.id]=2;let research=CraftResearch.book(bw);research.at=Date.now();for(const id of Object.keys(bw.targets))research.rows[id]={asks:"2 div, 2.2 div, 2.5 div",sold:"2.1 div"}');
assert.equal(call('CraftResearch.value(bw,WeaponLab.roll(bw,WeaponLab.methods[0]),unitRate).sale'),2);
assert.equal(call('CraftResearch.value(bw,WeaponLab.roll(bw,WeaponLab.methods[0]),unitRate).complete'),true);
call('research.at=Date.now()-900001');
assert.equal(call('CraftResearch.value(bw,WeaponLab.roll(bw,WeaponLab.methods[0]),unitRate).complete'),false);
call('state=initial();go("craft");let ss=CraftSession.session(weaponPlan());ss.paid=.8;CraftSession.click({wlSessionStart:1},weaponPlan());ss.rollCost=.2;ss.landed="Mana regen";CraftSession.click({wlSessionResult:"Miss"},weaponPlan())');
assert.equal(call('ss.events.length'),2);
assert.equal(call('ss.askAt'),0);
assert.equal(call('weaponPlan().quoteAt'),0);
call('ss.ask=1;ss.askAt=Date.now();let se=WeaponLab.evaluate(weaponPlan(),WeaponLab.methods[1],unitRate);let progress=CraftSession.calculate(ss,weaponPlan(),se)');
assert.equal(call('progress.spent'),1);
assert.equal(call('progress.remaining'),1);
assert.equal(call('progress.target'),1.25);
assert.equal(call('progress.action'),'Pivot / price as-is');
call('ss.ask=2;progress=CraftSession.calculate(ss,weaponPlan(),se)');
assert.equal(call('progress.action'),'Sell — target met');
call('ss.soldInput=1.2;CraftSession.click({wlSessionSell:1},weaponPlan())');
assert.equal(call('ss.sold'),1.2);
assert.equal(call('state.ledger[0].sold'),call('1.2*unitRate("Div")'));
call('CraftSession.click({wlSessionReset:1},weaponPlan())');
assert.equal(call('state.craftSession.active'),false);
assert.equal(call('state.ledger.length'),1);
call('weaponClick({wlView:"research"})');
assert.equal(call('state.craftView'),'research');
assert(elem('#app').innerHTML.includes('Weighted market research'));
console.log('PASS: nine normal modifier pools, 1.0.1 estimated jewellery adjustments, conservative outcome-specific comparables, quote expiration, hit/miss session, reset, actual sale ledger, guided stages.');

// Simulate time advancing while the desk is open, without hitting the network.
async function marketRefreshTests(){
 ctx.AbortController=AbortController;
 const start=call('completedHour()');
 const [div,ex,chaos,vaal]=call('[Market.DIV,Market.EX,CHAOS_KEY,"Metadata/Items/Currency/CurrencyCorrupt"]');
 const league=call('Market.league');
 const pair=(a,b,x,y)=>({league,market_pair:[a,b],volume_traded:{[a]:x*100000,[b]:y*100000}});
 const report=(epoch,rate)=>({next_change_id:epoch+3600,markets:[
   pair(div,ex,1,300),pair(div,chaos,1,30),pair(chaos,ex,1,10),
   pair(div,vaal,1,100),pair(vaal,ex,1,rate)
 ]});
 let raw=report(start-7200,5),downloads=0;
 ctx.fetch=async url=>({ok:true,json:async()=>{
   if(url.startsWith('market-status.json'))return {league,next_change_id:raw.next_change_id};
   assert(url.startsWith('market.json?')); downloads++;return raw;
 }});
 call('state=initial();state.market={...state.market,hour:0};state.snapshot={...state.snapshot,epoch:0};selectedRoute=null;exResults=null;go("exchange")');
 await call('refresh(false)');
 assert.equal(call('state.snapshot.epoch'),start-7200);
 assert(elem('#app').innerHTML.includes('Delayed by 2 report hours'));
 const first=call('exResults.plans[0].net');
 call('selectedRoute={...exResults.plans[0],reportEpoch:state.snapshot.epoch};state.exchange.liveLots[planKey(selectedRoute)]={0:{pay:1}}');
 raw=report(start-3600,4);
 ctx.document.activeElement={tagName:'INPUT'};
 await call('refresh(false)');
 assert.equal(call('state.snapshot.epoch'),start-7200);
 assert.equal(call('exResults.plans[0].net'),first);
 ctx.document.activeElement=null;
 assert.equal(call('applyQueuedReport()'),true);
 assert.equal(call('selectedRoute.reportEpoch'),start-3600);
 assert.equal(call('selectedRoute.net'),call('exResults.plans[0].net'));
 assert(call('selectedRoute.net')<first);
 assert.equal(call('actualLots(selectedRoute)[0].pay'),1);
 raw=report(start,3);
 await call('refresh(false)');
 assert.equal(call('selectedRoute'),null);
 assert.equal(call('exResults.plans.length'),0);
 assert.equal(call('state.market.hour'),start);
 assert(!elem('#app').innerHTML.includes('Delayed prices'));
 await call('refresh(false)');
 assert.equal(downloads,3);
 raw=report(start-3600,5);
 await call('refresh(false)');
 assert.equal(call('state.snapshot.epoch'),start);
 raw=report(start+3600,5);
 await call('refresh(false)');
 assert.equal(call('state.snapshot.epoch'),start);
 assert.match(call('state.marketCheckState'),/failed/);
 ctx.fetch=async()=>{throw Error('offline')};
 await call('refresh(false)');
 assert.equal(call('state.snapshot.epoch'),start);
 console.log('PASS: hourly updates, quote edits, selected route repricing and removal, small polls, rollback protection and outages.');
}
marketRefreshTests().catch(error=>{console.error(error);process.exitCode=1});
