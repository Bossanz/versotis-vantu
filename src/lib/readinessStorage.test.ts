import { expect,it } from 'vitest';
import { STARTER_CATALOG } from '../data/governanceCatalog';
import { loadReadinessProgress,saveReadinessProgress } from './readinessStorage';

function memory():Storage{const map=new Map<string,string>();return {get length(){return map.size},clear:()=>map.clear(),getItem:k=>map.get(k)??null,key:i=>[...map.keys()][i]??null,removeItem:k=>void map.delete(k),setItem:(k,v)=>void map.set(k,v)}}

it('round trips known progress and discards unknown task ids',()=>{
 const storage=memory();saveReadinessProgress(storage,[{taskId:STARTER_CATALOG[0].id,status:'in_progress',evidence:[],notApplicableReason:'',updatedAt:'now'},{taskId:'unknown',status:'verified',evidence:[{id:'e',label:'x',note:''}],notApplicableReason:'',updatedAt:'now'}]);
 expect(loadReadinessProgress(storage,STARTER_CATALOG).map(x=>x.taskId)).toEqual([STARTER_CATALOG[0].id]);
});

it('downgrades verified progress without evidence',()=>{
 const storage=memory();saveReadinessProgress(storage,[{taskId:STARTER_CATALOG[0].id,status:'verified',evidence:[],notApplicableReason:'',updatedAt:'now'}]);
 expect(loadReadinessProgress(storage,STARTER_CATALOG)[0].status).toBe('completed');
});
