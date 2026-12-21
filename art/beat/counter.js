// Draw only on combo changes. Keep a real text equivalent for VoiceOver.
const scoreDigits = ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
function scoreDisplay(n){
  const node=$('combo'),value=String(n);
  if(node.dataset.value===value)return;
  node.dataset.value=value;
  const parts=['M3 2H11','M12 3V11','M12 15V23','M3 24H11','M2 15V23','M2 3V11','M3 13H11'];
  let html='<span class="count">'+value+'×</span>';
  for(const digit of value.padStart(2,'0')){
    html+='<svg viewBox="0 0 14 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.1">';
    parts.forEach((d,i)=>{html+='<path d="'+d+'" class="'+(scoreDigits[digit].includes('abcdefg'[i])?'on':'off')+'"/>'});
    html+='</svg>';
  }
  node.innerHTML=html;
}
