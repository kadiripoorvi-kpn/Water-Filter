const materials = {
  gravel: {name:'Gravel', icon:'🪨', supply:2, color:'#c9c2b7', desc:'Helps trap larger particles and creates spaces for water to flow.', particle:17, clarity:8},
  sand: {name:'Sand', icon:'⌁', supply:3, color:'#e9d59c', desc:'Can trap smaller suspended particles.', particle:25, clarity:16},
  cloth: {name:'Cloth', icon:'▧', supply:1, color:'#d9e7ed', desc:'Acts as a simple physical barrier for particles.', particle:15, clarity:11},
  carbon: {name:'Activated carbon', icon:'◆', supply:1, color:'#52636a', desc:'Can help reduce some unwanted substances and odors through adsorption.', particle:8, clarity:11, odor:42}
};
let layers=[], attempts=[];
const $=s=>document.querySelector(s);
function used(key){return layers.filter(x=>x===key).length}
function renderMaterials(){
  $('#materials').innerHTML=Object.entries(materials).map(([key,m])=>{const remaining=m.supply-used(key);return `<button class="material" data-key="${key}" ${remaining===0?'disabled':''}><span class="mat-icon" style="background:${m.color}">${m.icon}</span><span class="mat-name">${m.name}</span><span class="mat-supply">${remaining} LEFT</span></button>`}).join('');
  document.querySelectorAll('.material').forEach(b=>b.onclick=()=>addMaterial(b.dataset.key));
}
function renderLayers(){
  $('#layerList').innerHTML=layers.length?layers.map((key,i)=>{let m=materials[key];return `<div class="filter-layer ${key}"><span class="layer-icon">${m.icon}</span><span>${i+1}. ${m.name}</span><span class="layer-controls"><button title="Move up" onclick="moveLayer(${i},-1)">↑</button><button title="Move down" onclick="moveLayer(${i},1)">↓</button><button title="Remove layer" onclick="removeLayer(${i})">×</button></span></div>`}).join(''):'<div class="empty-state">Choose materials to build<br>your filter</div>';
  $('#testBtn').disabled=!layers.length;
  renderMaterials();
}
function addMaterial(key){layers.push(key); const m=materials[key]; $('#discovery').innerHTML=`<div class="discovery-icon">${m.icon}</div><div><b>${m.name}</b><p>${m.desc}</p></div>`;renderLayers()}
function removeLayer(i){layers.splice(i,1);renderLayers()}
function moveLayer(i,d){let j=i+d;if(j<0||j>=layers.length)return;[layers[i],layers[j]]=[layers[j],layers[i]];renderLayers()}
function score(){
  let particle=0,clarity=0,odor=0; layers.forEach((key,i)=>{let m=materials[key], factor=1; if(key==='gravel'&&i===0)factor=1.2; if(key==='sand'&&i>0)factor=1.17; if(key==='carbon'&&i===layers.length-1)factor=1.15; particle+=m.particle*factor;clarity+=m.clarity*factor;odor+=(m.odor||0)*factor});
  // A coarse first layer plus a fine layer makes the filter more effective in this fictional model.
  if(layers.includes('gravel')&&layers.includes('sand')){particle+=10;clarity+=7} if(layers.length>=3){clarity+=4} if(layers.length===1){clarity-=5}
  particle=Math.round(Math.min(92,particle)); clarity=Math.round(Math.min(94,30+clarity)); odor=Math.round(Math.max(25,90-odor)); return {particle,clarity,odor};
}
function word(v, kind){if(kind==='clarity')return v>=78?'High':v>=55?'Medium':'Low';if(kind==='particle')return v>=70?'Low':v>=40?'Medium':'High';return v<=48?'Low':v<=72?'Medium':'High'}
function test(){
  const btn=$('#testBtn');btn.disabled=true; $('#filterTower').classList.add('testing'); $('#sourceBeaker').classList.add('testing');
  setTimeout(()=>{const r=score(); attempts.push({layers:[...layers],...r}); $('#attemptCount').textContent=attempts.length; showResult(r);renderLog();$('#filterTower').classList.remove('testing');$('#sourceBeaker').classList.remove('testing');btn.disabled=false;},1250)
}
function showResult(r){
  const beaker=$('#resultBeaker');beaker.className='beaker'; let haze=Math.max(.04,(100-r.clarity)/135); beaker.innerHTML='<div class="particles"></div><div class="water-level"></div>';beaker.querySelector('.water-level').style.background=`rgba(91, 190, 206, ${1-haze*.3})`;beaker.querySelector('.particles').style.opacity=haze;
  $('#waterCaption').textContent=r.clarity>=78?'Much clearer simulated water':'Partially clearer simulated water';
  let msg=r.clarity>=78?'Excellent improvement. Compare this with earlier experiments: which layers helped the most?':r.clarity>=55?'Your filter removed some visible particles, but clarity could improve. What might a finer layer do?':'Your filter had limited clarity improvement. Try combining materials with different roles.';
  $('#resultsContent').className='result-summary';$('#resultsContent').innerHTML=`<div class="metric"><span>SIMULATED CLARITY</span><b>${r.clarity}%</b><small>${word(r.clarity,'clarity')}</small></div><div class="metric"><span>PARTICLE REDUCTION</span><b>${r.particle}%</b><small>${word(r.particle,'particle')}</small></div><div class="metric"><span>ODOR INDICATOR</span><b>${word(r.odor,'odor')}</b><small>simulated</small></div><div class="result-message"><strong>Observation:</strong> ${msg} <em>Not a drinking-water safety result.</em></div>`;
}
function renderLog(){ $('#experimentLog').className='';$('#experimentLog').innerHTML=attempts.slice().reverse().map((a,index)=>`<div class="log-entry"><span class="log-number">#${attempts.length-index}</span><span class="log-design">${a.layers.map(x=>materials[x].name).join(' → ')}</span><span class="log-score">${a.clarity}% clarity</span></div>`).join('') }
function clear(){layers=[];renderLayers()}
$('#startBtn').onclick=()=>{$('#welcome').classList.add('hidden');$('#lab').classList.remove('hidden');renderMaterials();renderLayers()};$('#clearBtn').onclick=clear;$('#testBtn').onclick=test;$('#resetBtn').onclick=()=>{layers=[];attempts=[];$('#attemptCount').textContent='0';$('#resultsContent').className='results-placeholder';$('#resultsContent').textContent='Your results will appear here after you test a filter.';$('#experimentLog').className='log-empty';$('#experimentLog').textContent='No tests yet. Your first design is waiting.';$('#resultBeaker').className='beaker empty';$('#waterCaption').textContent='Muddy water with visible particles';$('#discovery').innerHTML='<div class="discovery-icon">✦</div><div><b>Material discovery</b><p>Click a material to inspect it. Then use it in your filter.</p></div>';renderLayers()};
