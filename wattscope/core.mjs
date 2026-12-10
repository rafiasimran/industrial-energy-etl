// WattScope AI experimental core. Currency and period must be consistent. No network calls or telemetry.
// Energy estimates are not direct measurements. API electricity costs must not be added to API charges.
function nonnegative(name,x){if(typeof x!=="number"||!Number.isFinite(x)||x<0)throw new RangeError(name+" must be a finite nonnegative number");return x}

function fraction(name,x){nonnegative(name,x);if(x>1)throw new RangeError(name+" must be between zero and one");return x}

function llm(s){const n=nonnegative("tasks",s.tasks), calls=nonnegative("callsPerTask",s.callsPerTask), requests=n*calls, successes=n*fraction("successRate",s.successRate);const api=requests*(nonnegative("inputTokens",s.inputTokens)*nonnegative("inputPricePerMillion",s.inputPricePerMillion)+nonnegative("outputTokens",s.outputTokens)*nonnegative("outputPricePerMillion",s.outputPricePerMillion))/1e6;let energy=null;if(s.whPerCall!=null){const pue=s.boundary==="IT"?nonnegative("PUE",s.pue):1;if(!["IT","facility"].includes(s.boundary)||pue<1)throw new RangeError("Specify valid measurement boundary and PUE");energy=requests*nonnegative("Wh per call",s.whPerCall)*pue/1000}return {requests,successes,apiCost:api,facilityKWh:energy,costPerSuccess:successes?api/successes:null,kWhPerSuccess:successes&&energy!==null?energy/successes:null}}

function robot(states){if(!Array.isArray(states)||!states.length)throw new RangeError("At least one state required");const hours=states.reduce((a,s)=>a+nonnegative("hours",s.hours),0);const kWh=states.reduce((a,s)=>a+nonnegative("kW",s.kW)*s.hours,0);return {hours,kWh}}

function ownership(s){const capex=nonnegative("capex",s.capex),annual=nonnegative("annualOpex",s.annualOpex),years=nonnegative("years",s.years),rate=nonnegative("discountRate",s.discountRate);if(!Number.isInteger(years)||years<1||years>50)throw new RangeError("Years must be an integer from 1 to 50");let present=capex;for(let t=1;t<=years;t++)present+=annual/(1+rate)**t;return {undiscounted:capex+annual*years,presentCost:present}}

function pareto(options){const keys=["cost","kWh","latency"];for(const o of options){for(const k of keys)nonnegative(k,o[k]);fraction("quality",o.quality)}return options.filter(a=>!options.some(b=>b!==a&&keys.every(k=>b[k]<=a[k])&&b.quality>=a.quality&&(keys.some(k=>b[k]<a[k])||b.quality>a.quality)))}
export {llm,robot,ownership,pareto};
