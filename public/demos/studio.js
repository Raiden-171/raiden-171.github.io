'use strict';
const $ = id => document.getElementById(id);
const demos = {
 dashboard:'Sales dashboard', shop:'Storefront', booking:'Appointment booking',
 crm:'Sales pipeline', support:'Support assistant', automation:'Invoice automation',
 plans:'Subscription app', desktop:'Desktop utility', extension:'Browser extension'
};
let key, state;
const button = (id,text,active) => '<button data-id="'+id+'" '+(active===undefined?'class="primary"':'aria-pressed="'+active+'"')+'>'+text+'</button>';
const group = buttons => '<div class="group">'+buttons.join('')+'</div>';
const line = (text,action) => '<div class="row"><b>'+text+'</b>'+action+'</div>';
const card = (label,text) => '<div class="card"><small>'+label+'</small><strong>'+text+'</strong></div>';
const slots=['09:30','11:00','13:30','15:00'];
const names=['Pine Studio','West Architects','Meadow Design'];
const tickets=['My order is late','I need a refund','My parcel is damaged'];
const replies=['Check the tracking page. If the estimate has passed, I can route this to shipping.','A specialist will check your eligibility before approving a refund.','Keep the packaging. A specialist will review the damage with you.'];
const invoices=[['INV-41',240],['INV-42',180],['INV-41',240],['INV-43',0]];
const items=['Cone','Orb','Arch'], prices=[45,60,95];
const views={
 dashboard(){
  const data=state.week?[12,24,18,31,25,43,35]:[10,12,8,21,18,27,24];
  const total=data.reduce((a,b)=>a+b);
  return '<h3>North Pier Coffee</h3>'+group([button('current','This week',state.week),button('previous','Last week',!state.week)])+
  '<div class="cards">'+card('Sales','$'+total*25)+card('Orders',total)+card('Average order','$25')+'</div>'+
  '<div class="card"><small>Orders per day</small><svg class="chart" viewBox="0 0 490 205" role="img" aria-label="Monday to Sunday orders: '+data.join(', ')+'">'+data.map((n,i)=>'<g transform="translate('+ (i*70+35)+' 0)"><rect x="-21" y="'+(174-n*3.4)+'" width="42" height="'+n*3.4+'" rx="6" fill="'+(n===Math.max(...data)?'#f5c242':'#234675')+'"/><text text-anchor="middle" y="'+(168-n*3.4)+'">'+n+'</text><text y="198" text-anchor="middle">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'</text></g>').join('')+'</svg></div>';
 },
 shop(){
  return '<h3>Studio Form / Table lights</h3><div class="cards">'+items.map((name,i)=>'<div class="card"><svg viewBox="0 0 140 100" aria-hidden="true"><rect width="140" height="100" fill="'+['#fce8d6','#daeae3','#e4e2f1'][i]+'"/><ellipse cx="75" cy="86" rx="37" ry="4" fill="#102441" opacity=".12"/><path d="M69 40v44M50 84h40" stroke="#102441" stroke-width="5"/>'+['<path d="M55 14h30l22 45H33Z" fill="#be5835"/>','<circle cx="70" cy="40" r="29" fill="#fffdf1"/>','<path d="M32 55a38 38 0 0 1 76 0Z" fill="#525396"/>'][i]+'</svg><b>'+name+' · $'+prices[i]+'</b>'+button('add'+i,'Add '+name+' ('+state.cart[i]+')')+'</div>').join('')+'</div>'+
  line('Cart subtotal · $'+prices.reduce((sum,p,i)=>sum+p*state.cart[i],0),button('clear','Empty cart',false));
 },
 booking(){
  return '<h3>Design consultation</h3><p>Sample Tuesday · 30 minutes · UTC</p>'+group(slots.map((t,i)=>button('slot'+i,t,state.slot===i)))+
  line('Selected time · '+slots[state.slot],button('book',state.booked?'Cancel booking':'Confirm time'));
 },
 crm(){
  return '<h3>Project enquiries</h3><p>Move a company through the sales process.</p>'+names.map((n,i)=>line(n+' · '+['New','Qualified','Proposal','Won'][state.leads[i]],button('move'+i,state.leads[i]===3?'Reopen':'Advance '+n))).join('')+card('Won',state.leads.filter(x=>x===3).length+' of 3');
 },
 support(){
  return '<h3>Shipping help desk</h3><p>Scripted preview of an AI support workflow. Choose a sample question.</p>'+group(tickets.map((t,i)=>button('ask'+i,t,state.ask===i)))+'<div class="card"><small>Suggested reply</small><p>'+replies[state.ask]+'</p></div>'+button('route','Request a specialist');
 },
 automation(){
  const seen=new Set();
  let sum=0;
  const rows=invoices.map(([ref,amount])=>{
   const reason=seen.has(ref)?'Duplicate':amount<=0?'Review amount':'Ready';
   if(reason==='Ready')sum+=amount;
   seen.add(ref);
   return line(ref+' · $'+amount,state.checked?reason:'Waiting');
  });
  return '<h3>Invoice review</h3><p>Flag repeated IDs and amounts at or below zero before posting.</p>'+rows.join('')+(state.checked?card('Ready to post','$'+sum):button('check','Run checks'));
 },
 plans(){
  return '<h3>Field Notes / Workspace</h3><p>Fictional plan · $10 per seat monthly or $96 per seat annually.</p>'+group([button('month','Monthly',!state.year),button('year','Yearly',state.year)])+line(state.seats+' seats',group([button('minus','Remove seat',false),button('plus','Add seat')]))+card('Next invoice','$'+state.seats*(state.year?96:10)+(state.year?' / year':' / month'));
 },
 desktop(){
  return '<h3>Batch rename</h3><p>Desktop utility preview. Apply a naming rule to three sample files.</p>'+group(['catalog','launch','archive'].map((t,i)=>button('prefix'+i,t,state.prefix===i)))+[1,2,3].map(i=>line('IMG_423'+i+'.jpg',['catalog','launch','archive'][state.prefix]+'-00'+i+'.jpg')).join('');
 },
 extension(){
  return '<h3>Clean link</h3><p>Simulated browser toolbar. Strip campaign tags while keeping the product selection.</p><div class="card"><small>Sample address</small><p>shop.example/bag?size=M&amp;utm_source=news</p>'+button('clean','Remove tracking tags')+'</div>'+(state.clean?line('Result','shop.example/bag?size=M'):'');
 }
};
function render(message=''){
 $('stage').innerHTML=views[key]();
 $('status').textContent=message;
}
function reset(){
 state={week:true,cart:[0,0,0],slot:0,leads:[0,1,2],ask:0,seats:3,prefix:0};
 render();
}
function openDemo(){
 key=Object.hasOwn(demos,location.hash.slice(1))?location.hash.slice(1):'dashboard';
 $('picker').innerHTML=Object.entries(demos).map(([k,label],i)=>'<a href="#'+k+'" '+(key===k?'aria-current="page"':'')+'><span>0'+(i+1)+'</span>'+label+'</a>').join('');
 $('name').textContent=demos[key];
 reset();
 if(location.hash)$('name').focus();
}
function act(id){
 let message='';
 const i=Number(id.slice(-1));
 if(id.startsWith('add')){state.cart[i]++;message=items[i]+' added.'}
 if(id.startsWith('slot')){state.slot=i;state.booked=false;message='Time selected. Confirm to book.'}
 if(id.startsWith('move')){state.leads[i]=(state.leads[i]+1)%4;message='Pipeline updated.'}
 if(id.startsWith('ask')){state.ask=i;message=replies[i]}
 if(id.startsWith('prefix'))state.prefix=i;
 switch(id){
 case 'previous':case 'current':state.week=id==='current';break;
 case 'clear':state.cart=[0,0,0];message='Cart cleared.';break;
 case 'book':state.booked=!state.booked;message=state.booked?'Demo booking confirmed for '+slots[state.slot]+' UTC.':'Demo booking cancelled.';break;
 case 'route':message='Demo ticket queued for human review.';break;
 case 'check':state.checked=true;message='Two invoices ready. Two need review.';break;
 case 'month':case 'year':state.year=id==='year';break;
 case 'minus':case 'plus':state.seats=Math.max(1,Math.min(20,state.seats+(id==='plus'?1:-1)));message='Choose 1 to 20 seats.';break;
 case 'clean':state.clean=true;message='One campaign tag removed.';break;
 }
 render(message);
 ($('stage').querySelector('[data-id="'+id+'"]')||$('name')).focus({preventScroll:true});
}
$('stage').addEventListener('click',e=>{if(e.target.dataset.id)act(e.target.dataset.id)});
$('reset').addEventListener('click',reset);
window.addEventListener('hashchange',openDemo);
openDemo();
