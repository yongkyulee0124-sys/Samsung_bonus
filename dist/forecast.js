// Preserve existing numerical planning inputs. The mode name is not a claim that every year is consensus.
export const PLANNING_PERFORMANCE={2026:370,2027:614,2028:300,2029:300,2030:300};
// Earlier default sets. A saved 증권가 평균 mode that still holds one of these is upgraded in place, not treated as a user edit.
export const PREVIOUS_PLANNING_PERFORMANCE=[{2026:370,2027:550,2028:500,2029:518,2030:466},{2026:370,2027:614,2028:500,2029:518,2030:466}];
export const CONSENSUS_REFERENCE={asOf:'2026-12-14',publicationDate:'2026-12-14',scope:'삼성전자 전체 연결 영업이익',source:'https://www.fnnews.com/news/202612140808162860',verified:{2027:614},previous:{asOf:'2026-09-22',source:'https://file.myasset.com/sitemanager/upload/2026/0923/071649/20260923071649410_0_ko.pdf',verified:{2027:566.349}},calculationValues:PLANNING_PERFORMANCE,notice:'모드명은 증권가 평균 참고를 뜻합니다.2027년614조원은 2026-12-14 기사에 인용된 시장 컨센서스입니다(증권사 범위 약472~654조원). 2026년370조원은 기존 계획값입니다.2028~2030년300조원은 컨센서스가 없어 보수적으로 잡은 사용자 가정(2026-12-20)이며 실제 평균이라고 표시하지 않습니다.2028 이후 평균 미확인. 자동 최신자료 수집 없음.'};
export const FORECAST_MODES=[['middle','증권가 평균'],['custom','사용자 지정']];
const copy=x=>structuredClone(x);
const saved=s=>Object.fromEntries(Object.entries(s??{}).filter(([k])=>['middle','downturn','custom'].includes(k)).map(([k,v])=>[k,{name:v.name,performance:copy(v.performance??{}),unpaid:copy(v.unpaid??{}),dsPerformance:copy(v.dsPerformance??{}),dsEligibilityAssumed:copy(v.dsEligibilityAssumed??{}),opi2Factor:v.opi2Factor,psuMode:v.psuMode}]));
export function normalizeForecast(s){
 if(s.forecastRevision!==1){const archive=saved(s.scenarios),active=s.scenarios?.[s.activeScenario]??s.scenarios?.custom;s.legacyScenarioInputs=archive;if(active)s.scenarios.custom=copy(active);s.activeScenario='custom';s.forecastRevision=1;s.forecastMigrationNotice='구형 전망의 적용값을 사용자 지정으로 가져왔습니다. 나머지 전망 숫자도 JSON의 legacyScenarioInputs에 보존하며 삭제된 선택지는 표시하지 않습니다.';}
 if(!['middle','custom'].includes(s.activeScenario)){const active=s.scenarios?.[s.activeScenario];if(active)s.scenarios.custom=copy(active);s.activeScenario='custom';}
 const market=s.scenarios.middle;const same=set=>Object.entries(set).every(([y,v])=>market.performance?.[y]===v);if(PREVIOUS_PLANNING_PERFORMANCE.some(same))market.performance=copy(PLANNING_PERFORMANCE);const modified=Object.entries(PLANNING_PERFORMANCE).some(([y,v])=>market.performance?.[y]!==v);
 if(modified){if(s.activeScenario==='middle'){s.scenarios.custom=copy(market);s.activeScenario='custom';}s.legacyScenarioInputs??={};s.legacyScenarioInputs.importedMarket=saved({middle:market}).middle;market.performance=copy(PLANNING_PERFORMANCE);}
 s.scenarios.middle.name='증권가 평균';s.scenarios.custom.name='사용자 지정';
 return s;
}
export function publicForecasts(s){return Object.fromEntries(FORECAST_MODES.map(([key])=>[key,s.scenarios[key]]));}
export function forecastYearNote(year){return ({2026:'370조원 · 기존 사용자 계획값, 증권가 평균 아님',2027:'614조원 · 시장 컨센서스(2026-12-14 기사 인용), 증권사 범위 약472~654조원',2028:'300조원 · 컨센서스 없음, 보수적 사용자 가정',2029:'300조원 · 컨센서스 없음, 보수적 사용자 가정',2030:'300조원 · 컨센서스 없음, 보수적 사용자 가정'})[year]??'자료 없음 · 사용자 지정에서 직접 입력';}
