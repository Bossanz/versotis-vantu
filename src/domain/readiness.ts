export type TaskStatus='not_started'|'in_progress'|'completed'|'verified'|'not_applicable';
export type TaskPriority='critical'|'high'|'normal';
export type EvidenceReference={id:string;label:string;note:string};
export type GovernanceTaskDefinition={id:string;title:string;description:string;category:string;priority:TaskPriority;isoRefs:string[];nistRefs:string[];evidenceSuggestions:string[];source:'trustai'|'aws-reference'};
export type GovernanceTaskProgress={taskId:string;status:TaskStatus;evidence:EvidenceReference[];notApplicableReason:string;updatedAt:string};
export type ScorePoints={earned:number;possible:number};
export type ScopeScore={score:number;points:ScorePoints};
export type ReadinessResult={rawOverall:number;overall:number;label:'Blocked'|'Initial'|'Developing'|'Managed'|'Audit-ready';overallPoints:ScorePoints;iso:ScopeScore|null;nist:ScopeScore|null;categories:Record<string,ScopeScore>;blockers:GovernanceTaskDefinition[];nextActions:GovernanceTaskDefinition[]};

export const STATUS_MULTIPLIER={not_started:0,in_progress:.25,completed:.5,verified:1} as const;
export const PRIORITY_WEIGHT={normal:1,high:2,critical:3} as const;

function normalized(progress:GovernanceTaskProgress|undefined){
  if(!progress)return {status:'not_started' as const,evidence:[],excluded:false};
  if(progress.status==='not_applicable')return progress.notApplicableReason.trim()?{status:'not_started' as const,evidence:progress.evidence,excluded:true}:{status:'not_started' as const,evidence:progress.evidence,excluded:false};
  if(progress.status==='verified'&&!progress.evidence.length)return {status:'completed' as const,evidence:progress.evidence,excluded:false};
  return {status:progress.status,evidence:progress.evidence,excluded:false};
}

function points(tasks:GovernanceTaskDefinition[],map:Map<string,GovernanceTaskProgress>):ScorePoints{
  return tasks.reduce((total,task)=>{const p=normalized(map.get(task.id));if(p.excluded)return total;const weight=PRIORITY_WEIGHT[task.priority];return {earned:total.earned+weight*STATUS_MULTIPLIER[p.status],possible:total.possible+weight};},{earned:0,possible:0});
}
const pct=(value:ScorePoints)=>value.possible?Math.round(value.earned/value.possible*100):0;
const scope=(items:GovernanceTaskDefinition[],map:Map<string,GovernanceTaskProgress>):ScopeScore|null=>items.length?{score:pct(points(items,map)),points:points(items,map)}:null;

export function scoreReadiness(tasks:GovernanceTaskDefinition[],progress:GovernanceTaskProgress[]):ReadinessResult{
  const unique=[...new Map(tasks.map(task=>[task.id,task])).values()];
  const map=new Map(progress.map(item=>[item.taskId,item]));
  const overallPoints=points(unique,map);const rawOverall=pct(overallPoints);
  const blockers=unique.filter(task=>task.priority==='critical'&&!normalized(map.get(task.id)).excluded&&normalized(map.get(task.id)).status!=='verified');
  const overall=blockers.length?Math.min(rawOverall,69):rawOverall;
  const label=blockers.length?'Blocked':overall>=85?'Audit-ready':overall>=70?'Managed':overall>=40?'Developing':'Initial';
  const categories:Record<string,ScopeScore>={};
  for(const category of new Set(unique.map(task=>task.category))){const value=scope(unique.filter(task=>task.category===category),map);if(value)categories[category]=value;}
  const nextActions=unique.filter(task=>{const p=normalized(map.get(task.id));return !p.excluded&&p.status!=='verified';}).sort((a,b)=>PRIORITY_WEIGHT[b.priority]-PRIORITY_WEIGHT[a.priority]||unique.indexOf(a)-unique.indexOf(b)).slice(0,3);
  return {rawOverall,overall,label,overallPoints,iso:scope(unique.filter(task=>task.isoRefs.length),map),nist:scope(unique.filter(task=>task.nistRefs.length),map),categories,blockers,nextActions};
}
