import {expect,it} from 'vitest';
import {runDemoAutomatedChecks} from './automatedChecks';

it('verifies mapped controls when demo checks pass',()=>{
 const result=runDemoAutomatedChecks([], 'passed');
 expect(result).toEqual(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
  expect.objectContaining({taskId:'RAI-001',status:'verified'}),
 ]));
 expect(result.find(item=>item.taskId==='SEC-001')?.evidence[0].label).toMatch(/Automated check passed/);
});

it('keeps failed controls in progress with evidence context',()=>{
 const result=runDemoAutomatedChecks([], 'failed');
 expect(result.find(item=>item.taskId==='SEC-001')).toEqual(expect.objectContaining({status:'in_progress'}));
 expect(result.find(item=>item.taskId==='SEC-001')?.evidence[0].label).toMatch(/Automated check failed/);
});
