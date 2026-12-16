const form=document.querySelector('#brief');
if(form){
 const el=id=>document.getElementById(id);
 const query=new URLSearchParams(location.search);
 const choice=el('choice');
 if(Array.from(choice.options).some(o=>o.value===query.get('service'))) choice.value=query.get('service');
 el('prepare').hidden=false;
 form.oninput=()=>{el('review').hidden=true};
 form.onsubmit=e=>{
  e.preventDefault();
  const service=choice.selectedOptions[0].textContent;
  const planCode=({plan1:'landing',plan2:'small-business',plan3:'professional',plan4:'advanced',plan5:'custom'})[choice.value]||'quote';
  const body=['Hello Raiden Labs,','Please quote for '+service+'.',el('market').value,el('goal').value.trim(),'Timing: '+(el('when').value.trim()||'Flexible'),'Source: '+channel+' / '+campaign,'Package: '+planCode].join('\n');
  el('draft').value=body;
  el('send').href='mailto:raidenlab1@gmail.com?subject='+encodeURIComponent('Quote request · '+service)+'&body='+encodeURIComponent(body);
  el('review').hidden=false;
  el('draft').focus();
 };
}
