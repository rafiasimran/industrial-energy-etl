import {compareAlternatives} from './decision.mjs';
const $=id=>document.getElementById(id);
let latest=null;
const initial=[['Rule-based automation',100,10,20,97,true],['LLM workflow',300,50,200,98,true]];
function invalidate(){latest=null;$('comparison-results').replaceChildren();$('compare-error').textContent='';$('compare-export').disabled=true}
function add(values=['New alternative',0,0,0,0,false]){
if($('alternatives').children.length>=10)return;
const row=document.createElement('fieldset');row.className='alternative';const legend=document.createElement('legend');legend.textContent='Alternative';row.append(legend);
const fields=[['name','Name','text'],['cost','Total cost (EUR)','number'],['kWh','Energy (kWh)','number'],['latency','Latency (ms)','number'],['quality','Quality (%)','number'],['safe','Safety requirements verified by user','checkbox']];
fields.forEach(([key,label,type],i)=>{const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.name=key;input.type=type;if(type==='checkbox')input.checked=values[i];else{input.value=values[i];input.required=true;if(type==='number'){input.min=0;input.max=key==='quality'?100:1e12;input.step='any'}else input.maxLength=80}l.append(input);row.append(l)});
const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.addEventListener('click',()=>{if($('alternatives').children.length>2){row.remove();invalidate()}});row.append(remove);$('alternatives').append(row);invalidate()
}
function calculate(e){e?.preventDefault();invalidate();if(!$('compare-form').reportValidity())return;try{
const options=[...$('alternatives').children].map(row=>{const get=k=>row.querySelector('[name="'+k+'"]');return {name:get('name').value.trim(),cost:Number(get('cost').value),kWh:Number(get('kWh').value),latency:Number(get('latency').value),quality:Number(get('quality').value)/100,safe:get('safe').checked}});
const requirements={minQuality:Number($('min-quality').value)/100,maxLatency:Number($('max-latency').value)};
const result=compareAlternatives(options,requirements);
const summary=document.createElement('h3');summary.textContent=result.lowestCost?'Lowest modeled cost among eligible options: '+result.lowestCost.name:'No alternative meets the stated requirements.';$('comparison-results').append(summary);
for(const o of result.evaluated){const p=document.createElement('p');p.textContent=o.name+' — '+(o.reasons.length?o.reasons.join('; '):result.frontier.some(f=>f.name===o.name)?'Eligible / Pareto frontier':'Eligible / dominated')+' | €'+o.cost+' · '+o.kWh+' kWh · '+o.latency+' ms · '+(o.quality*100).toFixed(2)+'% quality';$('comparison-results').append(p)}
const note=document.createElement('p');note.textContent='Eligibility depends on user-supplied assumptions. Lower cost does not establish operational suitability.';$('comparison-results').append(note);
latest={schemaVersion:1,unit:$('unit').value.trim(),currency:'EUR',evidence:'User scenario; initial values hypothetical',options,requirements,result,createdAt:new Date().toISOString()};$('compare-export').disabled=false
}catch(e){$('compare-error').textContent=e.message}}
$('compare-form').addEventListener('input',invalidate);$('compare-form').addEventListener('submit',calculate);$('add-option').addEventListener('click',()=>add());$('compare-export').addEventListener('click',()=>{if(!latest)return;const u=URL.createObjectURL(new Blob([JSON.stringify(latest,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='axenomiq-decision.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});initial.forEach(add);calculate();
