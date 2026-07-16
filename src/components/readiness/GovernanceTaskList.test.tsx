import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach,expect,it,vi} from 'vitest';
import {STARTER_CATALOG} from '../../data/governanceCatalog';
import {GovernanceTaskList} from './GovernanceTaskList';

afterEach(cleanup);

it('keeps the task workspace visible when API task arrays are missing',async()=>{
 const onChange=vi.fn();
 render(<GovernanceTaskList
  tasks={[{
   id:'GOV-X',
   title:'Approve governance evidence',
   description:'Confirm that the task page can tolerate sparse API data.',
   category:'Governance',
   priority:'critical',
   source:'trustai',
  } as never]}
  progress={[{taskId:'GOV-X',status:'not_started',updatedAt:'2026-07-16T00:00:00Z'} as never]}
  onChange={onChange}
 />);

 expect(screen.getByRole('heading',{name:'Governance tasks'})).toBeVisible();
 expect(screen.getByText('ISO -')).toBeVisible();
 expect(screen.getByText('NIST -')).toBeVisible();

 await userEvent.click(screen.getByRole('button',{name:'Add evidence reference'}));
 expect(onChange).toHaveBeenCalledWith([expect.objectContaining({
  taskId:'GOV-X',
  evidence:[expect.objectContaining({label:'Evidence reference'})],
 })]);
});

it('runs demo automated checks from the task workspace',async()=>{
 const onChange=vi.fn();
 render(<GovernanceTaskList tasks={STARTER_CATALOG} progress={[]} onChange={onChange}/>);

 await userEvent.click(screen.getByRole('button',{name:'Run automated checks'}));

 expect(onChange).toHaveBeenCalledWith(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
 ]));
});

it('uploads matching evidence files and maps them to tasks',async()=>{
 const onChange=vi.fn();
 render(<GovernanceTaskList tasks={STARTER_CATALOG} progress={[]} onChange={onChange}/>);
 const file=new File(['{"iam":"least privilege","cloudtrail":"logging"}'],'aws-controls.json',{type:'application/json'});
 await userEvent.upload(screen.getByLabelText('Upload evidence files'),file);
 expect(await screen.findByRole('status')).toHaveTextContent('Mapped 2 evidence files to governance tasks.');
 expect(onChange).toHaveBeenCalledWith(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
 ]));
});

it('reports when uploaded evidence files do not map to controls',async()=>{
 const onChange=vi.fn();
 render(<GovernanceTaskList tasks={STARTER_CATALOG} progress={[]} onChange={onChange}/>);
 const file=new File(['hello world'],'notes.txt',{type:'text/plain'});
 await userEvent.upload(screen.getByLabelText('Upload evidence files'),file);
 expect(await screen.findByRole('status')).toHaveTextContent('No mapped controls found in selected files.');
 expect(onChange).not.toHaveBeenCalled();
});
