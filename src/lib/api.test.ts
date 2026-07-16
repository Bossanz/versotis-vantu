import {afterEach,expect,it,vi} from 'vitest';
import {createScope,getScopeTasks} from './api';
afterEach(()=>vi.restoreAllMocks());
it('creates a scope through the backend contract',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({scope:{id:'scope-1'},readiness:{overall:0}}),{status:201,headers:{'Content-Type':'application/json'}})));const result=await createScope({companyName:'Siam Models'} as never);expect(result.scope.id).toBe('scope-1');expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/scopes'),expect.objectContaining({method:'POST'}));});
it('throws the backend error message',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({error:{message:'Scope was not found.'}}),{status:404,headers:{'Content-Type':'application/json'}})));await expect(getScopeTasks('missing')).rejects.toThrow('Scope was not found.');});
