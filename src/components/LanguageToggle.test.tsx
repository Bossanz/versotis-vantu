import {cleanup,render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach,expect,it,vi} from 'vitest';
import {LanguageToggle} from './LanguageToggle';

afterEach(cleanup);

it('switches locale with pressed state',async()=>{
 const onChange=vi.fn();
 render(<LanguageToggle locale="en" onChange={onChange}/>);
 expect(screen.getByRole('button',{name:'EN'})).toHaveAttribute('aria-pressed','true');
 await userEvent.click(screen.getByRole('button',{name:'TH'}));
 expect(onChange).toHaveBeenCalledWith('th');
});
