const params=new URLSearchParams(location.search);
const source=params.get('utm_source')||params.get('src');
const known=['github','linkedin','fiverr','newsletter','email','reddit','producthunt','facebook','youtube','bing','google'];
const channel=known.includes(source)?source:'unattributed';
const campaign=['intake01','booking01','support01','web01'].includes(params.get('utm_campaign'))?params.get('utm_campaign'):'general';
if(channel!=='unattributed'){
 for(const a of document.links){
  const url=new URL(a.href);
  if(url.origin!==location.origin||url.pathname===location.pathname&&url.hash) continue;
  url.searchParams.set('utm_source',channel);
  url.searchParams.set('utm_campaign',campaign);
  a.href=url.href;
 }
}
