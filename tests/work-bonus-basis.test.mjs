import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,calculate,ratio,mul} from '../dist/engine.js';
import {normalizeArticleModel} from '../dist/article-model.js';
import {calculatePlan} from '../dist/integrated.js';
// README: OPI1 basis = OPI2 basis = contract salary + work bonus; TAI basis = contract salary only.
const state=()=>{const s=defaults();normalizeArticleModel(s);const p=s.people[0];p.salary=95000000;p.division='공통';p.includePSU=false;s.opi2Policy.workBonusByYear[2026]=4000000;s.scenarios[s.activeScenario].performance[2026]=381;return s;};
const event=(events,type)=>events.find(e=>e.type===type&&e.origin===2026);
test('legacy engine OPI2 basis includes the work bonus, like OPI1',()=>{const s=state(),c=s.settings,events=calculate(s).people[0].events;
 assert.equal(event(events,'opi1').gross,mul(99000000,c.opi1Rate));
 const expected=ratio(c.opi2Base,BigInt(mul(1000000,381))*99000000n,BigInt(mul(1000000,c.performanceBase))*BigInt(c.salaryBase),c.coefficients['공통'],1,1);
 assert.equal(event(events,'opi2').gross,expected);
 assert.equal(event(events,'tai').gross,mul(95000000,c.taiRate));});
test('legacy engine and integrated plan agree on OPI2 when a work bonus is set',()=>{const s=state();assert.equal(event(calculate(s).people[0].events,'opi2').gross,event(calculatePlan(s).events,'opi2').gross);});
test('zero work bonus leaves the OPI2 basis at contract salary',()=>{const s=state();s.opi2Policy.workBonusByYear[2026]=0;const c=s.settings,expected=ratio(c.opi2Base,BigInt(mul(1000000,381))*95000000n,BigInt(mul(1000000,c.performanceBase))*BigInt(c.salaryBase),c.coefficients['공통'],1,1);assert.equal(event(calculate(s).people[0].events,'opi2').gross,expected);});
