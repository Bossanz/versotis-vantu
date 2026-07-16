import { describe, expect, it } from 'vitest';
import { scoreReadiness, type GovernanceTaskDefinition, type GovernanceTaskProgress } from './readiness';

const tasks: GovernanceTaskDefinition[] = [
  { id:'impact', title:'Impact assessment', description:'Assess impact', category:'Risk', priority:'critical', isoRefs:['A.5.2'], nistRefs:['MAP 1.1'], evidenceSuggestions:['Assessment'], source:'trustai' },
  { id:'logging', title:'Logging', description:'Enable logs', category:'Transparency', priority:'high', isoRefs:['A.7.2'], nistRefs:['MEASURE 2.5'], evidenceSuggestions:['Log configuration'], source:'aws-reference' },
  { id:'policy', title:'AI policy', description:'Approve policy', category:'Governance', priority:'normal', isoRefs:['5.2'], nistRefs:[], evidenceSuggestions:['Policy'], source:'trustai' },
];

const progress = (taskId:string, status:GovernanceTaskProgress['status'], evidence:GovernanceTaskProgress['evidence']=[], notApplicableReason=''):GovernanceTaskProgress => ({ taskId,status,evidence,notApplicableReason,updatedAt:'2026-07-15T00:00:00.000Z' });

describe('scoreReadiness',()=>{
  it('applies weights, multipliers, and a critical cap',()=>{
    const result=scoreReadiness(tasks,[progress('impact','completed'),progress('logging','verified',[{id:'e1',label:'Logs',note:''}]),progress('policy','in_progress')]);
    expect(result.rawOverall).toBe(63);
    expect(result.overall).toBe(63);
    expect(result.label).toBe('Blocked');
    expect(result.blockers.map(x=>x.id)).toEqual(['impact']);
  });

  it('removes the cap when critical evidence is verified',()=>{
    const result=scoreReadiness(tasks,[progress('impact','verified',[{id:'e1',label:'Assessment',note:''}]),progress('logging','verified',[{id:'e2',label:'Logs',note:''}]),progress('policy','verified',[{id:'e3',label:'Policy',note:''}])]);
    expect(result.overall).toBe(100);
    expect(result.label).toBe('Audit-ready');
  });

  it('counts cross-mapped tasks once overall and in both framework scopes',()=>{
    const result=scoreReadiness([tasks[0]],[progress('impact','verified',[{id:'e',label:'Assessment',note:''}])]);
    expect(result.overallPoints.possible).toBe(3);
    expect(result.iso?.points.possible).toBe(3);
    expect(result.nist?.points.possible).toBe(3);
  });

  it('excludes valid not-applicable tasks and normalizes invalid states',()=>{
    const result=scoreReadiness(tasks,[progress('impact','not_applicable',[],'Not used'),progress('logging','verified'),progress('policy','not_applicable')]);
    expect(result.overallPoints.possible).toBe(3);
    expect(result.overallPoints.earned).toBe(1);
  });
});
