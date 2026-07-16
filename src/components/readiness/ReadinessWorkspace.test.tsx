import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach,expect,it} from 'vitest';
import {STARTER_CATALOG,CATALOG_ID} from '../../data/governanceCatalog';
import {ReadinessWorkspace} from './ReadinessWorkspace';
afterEach(cleanup);

it('shows weighted scores and updates task contribution',async()=>{
 render(<ReadinessWorkspace tasks={STARTER_CATALOG.slice(0,2)} initialProgress={[]} onNewScope={()=>{}}/>);
 expect(screen.getByText('Blocked')).toBeVisible();
 await userEvent.click(screen.getByRole('button',{name:'Governance tasks'}));
 await userEvent.selectOptions(screen.getByLabelText(/Approve an AI governance policy status/),'completed');
 expect(screen.getByText(/50% contribution/)).toBeVisible();
});

it('shows methodology, catalog id, and disclaimer',async()=>{
 render(<ReadinessWorkspace tasks={STARTER_CATALOG.slice(0,2)} initialProgress={[]} onNewScope={()=>{}}/>);
 await userEvent.click(screen.getByRole('button',{name:'Methodology'}));
 expect(screen.getByText(CATALOG_ID)).toBeVisible();
 expect(screen.getByText(/not certification/i)).toBeVisible();
});
