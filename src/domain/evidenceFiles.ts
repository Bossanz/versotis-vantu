import type {EvidenceReference,GovernanceTaskProgress,TaskStatus} from './readiness';

export type EvidenceFileInput={name:string;text:string};
export type EvidenceFileMappingResult={progress:GovernanceTaskProgress[];mappedCount:number};

const rules:{taskId:string;patterns:RegExp[]}[]=[
 {taskId:'SEC-001',patterns:[/iam/i,/least privilege/i,/wildcard/i,/access policy/i,/security control/i]},
 {taskId:'TR-001',patterns:[/cloudtrail/i,/logging/i,/traceability/i,/audit log/i,/monitoring/i]},
 {taskId:'GOV-001',patterns:[/risk/i,/impact assessment/i,/assessment/i,/residual/i]},
 {taskId:'RAI-001',patterns:[/guardrail/i,/human oversight/i,/oversight/i,/safety control/i]},
];

const isJson=(name:string)=>name.toLowerCase().endsWith('.json');

export function mapEvidenceFilesToProgress(progress:GovernanceTaskProgress[],files:EvidenceFileInput[]):EvidenceFileMappingResult{
 const byId=new Map(progress.map(item=>[item.taskId,item]));
 let mappedCount=0;
 const now=new Date().toISOString();
 for(const file of files){
  const haystack=`${file.name}\n${file.text}`;
  const matched=rules.filter(rule=>rule.patterns.some(pattern=>pattern.test(haystack)));
  for(const rule of matched){
   mappedCount+=1;
   const current=byId.get(rule.taskId);
   const status:TaskStatus=isJson(file.name)?'verified':'in_progress';
   const evidence:EvidenceReference={id:`${rule.taskId}-upload-${Date.now()}-${mappedCount}`,label:`Uploaded evidence ${isJson(file.name)?'verified':'needs review'} - ${file.name}`,note:'local-upload'};
   byId.set(rule.taskId,{
    taskId:rule.taskId,
    status,
    evidence:[...(current?.evidence??[]),evidence],
    notApplicableReason:current?.notApplicableReason??'',
    updatedAt:now,
   });
  }
 }
 return {progress:[...byId.values()],mappedCount};
}
