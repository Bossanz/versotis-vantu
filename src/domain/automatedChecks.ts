import type {GovernanceTaskProgress,TaskStatus} from './readiness';

const mappedTaskIds=['SEC-001','TR-001','RAI-001','GOV-001'] as const;

export function runDemoAutomatedChecks(progress:GovernanceTaskProgress[],mode:'passed'|'failed'='passed'):GovernanceTaskProgress[]{
 const now=new Date().toISOString();
 const byId=new Map(progress.map(item=>[item.taskId,item]));
 const status:TaskStatus=mode==='passed'?'verified':'in_progress';
 const label=mode==='passed'?'Automated check passed - mock policy-as-code':'Automated check failed - mock policy-as-code';
 for(const taskId of mappedTaskIds){
  const current=byId.get(taskId);
  byId.set(taskId,{
   taskId,
   status,
   evidence:[...(current?.evidence??[]),{id:`${taskId}-auto-${Date.now()}`,label,note:mode}],
   notApplicableReason:current?.notApplicableReason??'',
   updatedAt:now,
  });
 }
 return [...byId.values()];
}
