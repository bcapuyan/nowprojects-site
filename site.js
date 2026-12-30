// The example inbox at the top of each page: pick a message, approve a draft.
for(const d of document.querySelectorAll('.demo')){
  const tabs=[...d.querySelectorAll('[role=tab]')],panes=[...d.querySelectorAll('.pane')];
  const pick=i=>tabs.forEach((t,j)=>{t.setAttribute('aria-selected',i===j);t.tabIndex=i===j?0:-1;panes[j].hidden=i!==j});
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>pick(i));
    t.addEventListener('keydown',e=>{
      const n={ArrowDown:1,ArrowUp:-1}[e.key];
      if(n){e.preventDefault();const k=(i+n+tabs.length)%tabs.length;pick(k);tabs[k].focus()}
    });
  });
  for(const b of d.querySelectorAll('.act button'))b.addEventListener('click',()=>{
    b.disabled=true;b.textContent='Approved';b.nextElementSibling.textContent='In a real setup, this would now be sent.';
  });
}
// The cost calculator on the rentals page.
if(document.getElementById('r-c-hours')){
  const n=k=>+document.getElementById('r-c-'+k).value,put=(id,x)=>document.getElementById(id).textContent=x;
  const add=()=>{
    for(const o of document.querySelectorAll('.sliders output'))o.textContent=o.dataset.pre+document.getElementById(o.htmlFor.value).value+o.dataset.post;
    put('r-total','$'+(n('hours')*52*n('worth')+n('empty')*n('rent')).toLocaleString('en-US'));
    put('r-hours',(n('hours')*52).toLocaleString('en-US')+' hours');
  };
  document.querySelector('.sliders').addEventListener('input',add);add();
}
// A plan button without a checkout link opens the form with "ready to sign up" picked.
for(const a of document.querySelectorAll('[data-ready]'))a.addEventListener('click',()=>{document.getElementById('r-want1').checked=true});

// Inquiry forms. They post to the same Google Apps Script the previous nowprojects.ai form used,
// which reads: name, email, company, role, message. Which page the inquiry came from, and the
// boxes the visitor picked, go at the top of the message so they always come through. The page is
// also added after the name, because the script puts the name in the email subject.
const SEND_TO='https://script.google.com/macros/s/AKfycbw3wwTaWO8wDZpUdl5jQrsQxEVdoYnqrHHnjpfU4HqMsVuTrtO_fAtf9j01_pE7PhJB/exec';
let first=document.body.dataset.page,from='direct';
try{
  if(!sessionStorage.firstPage){
    sessionStorage.firstPage=first;
    sessionStorage.cameFrom=new URLSearchParams(location.search).get('utm_source')||document.referrer||'direct';
  }
  first=sessionStorage.firstPage;from=sessionStorage.cameFrom;
}catch(e){}
for(const f of document.forms)f.addEventListener('submit',async e=>{
  e.preventDefault();
  const out=f.querySelector('.status'),btn=f.querySelector('button');
  const say=s=>{out.textContent=s;out.hidden=false};
  if(!f.checkValidity()){say('Please add your name and a valid email.');f.reportValidity();return}
  const d=new FormData(f),get=k=>(d.get(k)||'').trim();
  const lines=[
    ['Page',f.dataset.page],['First page seen',first],['Came from',from],
    ['Kind of business',get('business-type')],[f.dataset.page==='Home'?'Needs':'Takes the most time',d.getAll('time-sink').join(', ')],
    ['Wants',get('want')],['Doors',get('doors')],['Lists on',d.getAll('sites').join(', ')],['Best time',get('when')],['Phone',get('phone')],
  ].filter(([,v])=>v).map(([k,v])=>k+': '+v);
  btn.disabled=true;btn.textContent='Sending...';
  try{
    const r=await fetch(SEND_TO,{method:'POST',body:new URLSearchParams({
      name:get('name')+' ('+f.dataset.page+')',email:get('email'),company:get('company'),role:'',_honey:get('_honey'),
      message:lines.join('\n')+'\n\n'+(get('message')||'(no message)'),
    })});
    const j=await r.json().catch(()=>({}));
    if(!r.ok||!j.ok)throw new Error(j.error||'failed');
    f.reset();say('Thanks, we have your note. We will write back soon.');
  }catch(err){say('That did not send. Please try again in a minute.')}
  btn.disabled=false;btn.textContent='Send';
});
