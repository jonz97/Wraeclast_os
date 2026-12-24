'use strict';
// Original planning blueprints inspired by 1.0 farming strategies. These are
// targets, not imported game layouts or guaranteed placement sequences.
const TempleLayouts = (() => {
 const B=(name,description,mode,rows,stages)=>({name,description,mode,rows,stages});
 // Space = no prescribed tile. Lowercase tokens mean expendable buffer.
 const templates={
  boss:B('Atziri progression','A short boss corridor, a branch to the Architect and side pockets for reward cards. Recommended after your first Architect kill.','boss',[
    '....Z....','...RP....','...gPg...','....P....','...aPc...','....PPX..','...gP....','...sPg...','....E....'
  ],['Connect the foyer and boss route','Reach Architect and place Royal Access','Fill disposable reward branches']),
  forge:B('Forge & pack farm','An intermediate reusable farm: military upgrades on one side and powered equipment rooms on the other. Expand only as your Atlas and medallions allow.','snake',[
    '.........','..g...s..','..C...G..','..GPPSG..','...APDP..','..CSPSG..','..g.Psa..','...APg...','....E....'
  ],['Create a central route and Armoury anchor','Add Smithy, Golem Works and Dynamo support','Extend military and disposable side rooms']),
  snake:B('Permanent snake blueprint','A long perimeter and interior loop with military/technical anchors, a lab joining section and spare buffer spaces. A long-term goal, not a guaranteed legal board.','snake',[
    'AGCGCGC.P','P.......P','S.PGCG.AC','G.P.g.P.G','S.P.D.P.C','P.TPT.P.G','G.LVQLP.C','S.P...P.G','APPPESGSP'
  ],['Establish the lower route and Armoury','Expand the military and technical branches','Collect lab bridge medallions and join sections','Maintain spare rooms and protect the core'])
 };
 const keys={E:'path',P:'path',A:'armoury',Z:'atziri',R:'royal',G:'garrison',C:'commander',S:'smithy',D:'dynamo',L:'alchemy',T:'thaum',V:'corruption',Q:'sacrifice',X:'architect',g:'garrison',a:'armoury',s:'smithy',c:'commander'};
 // The letters A and G are deliberately Armoury and Garrison, respectively.
 // Explicit coordinates below distinguish Golem Works from Garrisons.
 const golem={boss:[],forge:['C7','F7'],snake:['D1','G1','I7','I9']};
 const stageFor=(id,r,c,t,junk)=>{
  if(junk||t==='royal')return templates[id].stages.length-1;
  if(id==='boss')return t==='architect'?1:0;
  if(id==='forge')return t==='path'||t==='armoury'?0:['smithy','golem','dynamo'].includes(t)?1:2;
  return ['alchemy','thaum','corruption','sacrifice'].includes(t)?2:r>=7||t==='armoury'&&c===0?0:1;
 };
 function goals(id){
  const t=templates[id];if(!t)return {};
  const out={};t.rows.forEach((row,r)=>Array.from(row).forEach((s,c)=>{
   if(s==='.'||!keys[s])return;
   let type=keys[s];if(golem[id].includes(String.fromCharCode(65+r)+(c+1)))type='golem';
   const junk=s===s.toLowerCase()&&s!==s.toUpperCase();
   out[r*9+c]={type,stage:stageFor(id,r,c,type,junk),junk};
  }));
  if(id==='boss'){out[5*9+6]={type:'architect',stage:1,junk:false};}
  if(id==='snake'){
   // Volatile devices should not be used on the central joining section.
   // Explicit side pockets for loss absorption, outside the planned core.
   [10,12,14,19,28,37,41,49,55,58,64,66,68].forEach((i,j)=>{if(!out[i])out[i]={type:j%3===0?'smithy':'garrison',stage:3,junk:true}});
  }
  return out;
 }
 return {templates,goals};
})();
