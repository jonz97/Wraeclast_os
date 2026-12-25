// Only exchange a public report with the top-level Wraeclast OS page.
if(window===window.top){
  window.addEventListener('message',async event=>{
    if(event.source!==window || event.origin!==location.origin || event.data?.type!=='wos:request-hour')return;
    const id=event.data.id;
    if(!Number.isSafeInteger(id))return;
    let report=null;
    try{report=await chrome.runtime.sendMessage({type:'completed-hour'})}catch{}
    window.postMessage({type:'wos:hour',id,report},location.origin);
  });
  document.addEventListener('DOMContentLoaded',()=>{
    document.documentElement.dataset.wosMarketSync='1';
  },{once:true});
}
