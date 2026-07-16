import {expect,it} from 'vitest';
import {mapEvidenceFilesToProgress} from './evidenceFiles';

it('verifies json evidence when machine-checkable signals match',()=>{
 const result=mapEvidenceFilesToProgress([],[
  {name:'aws-controls.json',text:'{"iam":"least privilege","cloudtrail":"logging","guardrail":"human oversight"}'},
 ]);
 expect(result.mappedCount).toBe(3);
 expect(result.progress).toEqual(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
  expect.objectContaining({taskId:'RAI-001',status:'verified'}),
 ]));
 expect(result.progress.find(item=>item.taskId==='SEC-001')?.evidence[0].label).toBe('Uploaded evidence verified - aws-controls.json');
});

it('marks text evidence as in progress for review',()=>{
 const result=mapEvidenceFilesToProgress([],[
  {name:'risk-assessment.md',text:'Impact assessment with residual risk review.'},
 ]);
 expect(result.mappedCount).toBe(1);
 expect(result.progress.find(item=>item.taskId==='GOV-001')).toEqual(expect.objectContaining({status:'in_progress'}));
 expect(result.progress.find(item=>item.taskId==='GOV-001')?.evidence[0].label).toBe('Uploaded evidence needs review - risk-assessment.md');
});

it('preserves progress when no evidence signals match',()=>{
 const existing={taskId:'SEC-001',status:'completed' as const,evidence:[],notApplicableReason:'',updatedAt:'2026-07-16T00:00:00Z'};
 const result=mapEvidenceFilesToProgress([existing],[{name:'notes.txt',text:'hello world'}]);
 expect(result.mappedCount).toBe(0);
 expect(result.progress).toEqual([existing]);
});
