import {useEffect,useMemo,useState} from 'react';
import {scoreReadiness,type GovernanceTaskDefinition,type GovernanceTaskProgress} from '../../domain/readiness';
import {saveReadinessProgress} from '../../lib/readinessStorage';
import {addScopeEvidence,getReadiness,getScopeTasks,removeScopeEvidence,updateScopeTask} from '../../lib/api';
import {t,type Locale} from '../../lib/i18n';
import {LanguageToggle} from '../LanguageToggle';
import {ReadinessOverview} from './ReadinessOverview';
import {GovernanceTaskList} from './GovernanceTaskList';
import {Methodology} from './Methodology';

type Tab='Overview'|'Governance tasks'|'Methodology';

export function ReadinessWorkspace({locale='en',onLocaleChange,scopeId,tasks,initialProgress,onNewScope}:{locale?:Locale;onLocaleChange?:(locale:Locale)=>void;scopeId?:string;tasks:GovernanceTaskDefinition[];initialProgress:GovernanceTaskProgress[];onNewScope:()=>void}){
 const [tab,setTab]=useState<Tab>('Overview');
 const [taskDefs,setTaskDefs]=useState(tasks);
 const [progress,setProgress]=useState(initialProgress);
 const localResult=useMemo(()=>scoreReadiness(taskDefs,progress),[taskDefs,progress]);
 const [serverResult,setServerResult]=useState(localResult);
 const [saved,setSaved]=useState(true);
 const [loading,setLoading]=useState(Boolean(scopeId));
 const [apiError,setApiError]=useState('');
 const tabLabels:Record<Tab,string>={'Overview':t(locale,'nav.overview'),'Governance tasks':t(locale,'nav.governanceTasks'),'Methodology':t(locale,'nav.methodology')};

 useEffect(()=>{if(!scopeId){setSaved(saveReadinessProgress(localStorage,progress));setServerResult(localResult)}},[progress,localResult,scopeId]);
 useEffect(()=>{if(!scopeId)return;let active=true;setLoading(true);Promise.all([getScopeTasks(scopeId),getReadiness(scopeId)]).then(([views,result])=>{if(!active)return;setTaskDefs(views.map(({taskId:_,status:__,evidence:___,notApplicableReason:____,updatedAt:_____,...definition})=>definition));setProgress(views.map(({id:_,title:__,description:___,category:____,priority:_____,isoRefs:______,nistRefs:_______,evidenceSuggestions:________,source:_________,...value})=>value));setServerResult(result);setApiError('')}).catch(err=>active&&setApiError(err instanceof Error?err.message:'Backend unavailable')).finally(()=>active&&setLoading(false));return()=>{active=false}},[scopeId]);

 const applyServer=(task:GovernanceTaskProgress,result:typeof serverResult)=>{setProgress(current=>[...current.filter(item=>item.taskId!==task.taskId),task]);setServerResult(result);setApiError('')};
 const change=async(next:GovernanceTaskProgress[])=>{
  if(!scopeId){setProgress(next);return}
  const changed=next.find(item=>{const old=progress.find(p=>p.taskId===item.taskId);return JSON.stringify(old)!==JSON.stringify(item)});
  if(!changed)return;
  const old=progress.find(item=>item.taskId===changed.taskId);
  if(changed.status==='not_applicable'&&!changed.notApplicableReason.trim()){setProgress(next);return}
  try{
   if((changed.evidence?.length??0)>(old?.evidence?.length??0)){
    const added=changed.evidence[changed.evidence.length-1];
    const response=await addScopeEvidence(scopeId,changed.taskId,added.label,added.note);
    applyServer(response.task,response.readiness);
   }else if((changed.evidence?.length??0)<(old?.evidence?.length??0)){
    const removed=old?.evidence.find(item=>!changed.evidence.some(nextItem=>nextItem.id===item.id));
    if(removed){const response=await removeScopeEvidence(scopeId,changed.taskId,removed.id);applyServer(response.task,response.readiness)}
   }else{
    const response=await updateScopeTask(scopeId,changed.taskId,changed.status,changed.notApplicableReason);
    applyServer(response.task,response.readiness);
   }
  }catch(err){setApiError(err instanceof Error?err.message:'Backend request failed')}
 };
 const result=scopeId?serverResult:localResult;
 return <div className="readiness-shell">
  <header className="readiness-topbar"><strong>TrustAI</strong><span role="status">{scopeId?t(locale,'status.demoBackend'):saved?t(locale,'status.progressSaved'):t(locale,'status.changesNotSaved')}</span><button type="button" onClick={onNewScope}>{t(locale,'actions.startNewScope')}</button>{onLocaleChange&&<LanguageToggle locale={locale} onChange={onLocaleChange}/>}</header>
  <nav className="readiness-nav" aria-label="Readiness workspace">{(['Overview','Governance tasks','Methodology'] as Tab[]).map(item=><button type="button" className={tab===item?'active':''} aria-current={tab===item?'page':undefined} onClick={()=>setTab(item)} key={item}>{tabLabels[item]}</button>)}</nav>
  <main className="readiness-main">{apiError&&<div role="alert" className="api-error">{apiError}</div>}{loading?<p role="status">Loading readiness workspace...</p>:tab==='Overview'?<ReadinessOverview locale={locale} result={result}/>:tab==='Governance tasks'?<GovernanceTaskList locale={locale} tasks={taskDefs} progress={progress} onChange={change}/>:<Methodology locale={locale}/>}</main>
  <div className="sr-status" aria-live="polite">{t(locale,'readiness.overall')} {result.overall} percent. {result.label}.</div>
 </div>;
}
