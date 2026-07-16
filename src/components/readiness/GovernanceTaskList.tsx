import {useState} from 'react';
import {PRIORITY_WEIGHT,STATUS_MULTIPLIER,type GovernanceTaskDefinition,type GovernanceTaskProgress,type TaskStatus} from '../../domain/readiness';
import {runDemoAutomatedChecks} from '../../domain/automatedChecks';
import {mapEvidenceFilesToProgress} from '../../domain/evidenceFiles';
import {t,type Locale} from '../../lib/i18n';

const statuses:{value:TaskStatus;label:string}[]=[
 {value:'not_started',label:'Not started'},
 {value:'in_progress',label:'In progress'},
 {value:'completed',label:'Completed - no evidence'},
 {value:'verified',label:'Verified - evidence required'},
 {value:'not_applicable',label:'Not applicable'},
];

export function GovernanceTaskList({locale='en',tasks,progress,onChange}:{locale?:Locale;tasks:GovernanceTaskDefinition[];progress:GovernanceTaskProgress[];onChange:(value:GovernanceTaskProgress[])=>void}){
 const [uploadStatus,setUploadStatus]=useState('');
 const byId=new Map(progress.map(p=>[p.taskId,p]));
 const current=(id:string):GovernanceTaskProgress=>{
  const p=byId.get(id);
  return {
   taskId:id,
   status:p?.status??'not_started',
   evidence:Array.isArray(p?.evidence)?p.evidence:[],
   notApplicableReason:p?.notApplicableReason??'',
   updatedAt:p?.updatedAt??new Date().toISOString(),
  };
 };
 const update=(next:GovernanceTaskProgress)=>onChange([...progress.filter(p=>p.taskId!==next.taskId),{...next,updatedAt:new Date().toISOString()}]);
 const upload=async(files:FileList|null)=>{
  if(!files?.length)return;
  try{
   const inputs=await Promise.all([...files].map(async file=>({name:file.name,text:await file.text()})));
   const result=mapEvidenceFilesToProgress(progress,inputs);
   if(result.mappedCount===0){setUploadStatus(t(locale,'tasks.uploadNoMatch'));return}
   onChange(result.progress);
   setUploadStatus(t(locale,'tasks.uploadMapped',{count:result.mappedCount}));
  }catch{
   setUploadStatus(t(locale,'tasks.uploadReadError'));
  }
 };

 return <section aria-labelledby="governance-tasks">
  <p className="eyebrow">{t(locale,'tasks.eyebrow')}</p>
  <h1 id="governance-tasks">{t(locale,'tasks.heading')}</h1>
  <p className="workspace-intro">{t(locale,'tasks.intro')}</p>
  <div className="task-toolbar">
   <button type="button" className="primary" onClick={()=>onChange(runDemoAutomatedChecks(progress,'passed'))}>{t(locale,'actions.runAutomatedChecks')}</button>
   <label className="upload-control">{t(locale,'actions.uploadEvidenceFiles')}<input type="file" multiple accept=".json,.txt,.md,application/json,text/plain,text/markdown" onChange={e=>void upload(e.currentTarget.files)}/></label>
   {uploadStatus&&<p role="status" className="upload-status">{uploadStatus}</p>}
  </div>
  <div className="task-list">{tasks.map(task=>{
   const p=current(task.id);
   const isoRefs=Array.isArray(task.isoRefs)?task.isoRefs:[];
   const nistRefs=Array.isArray(task.nistRefs)?task.nistRefs:[];
   const suggestions=Array.isArray(task.evidenceSuggestions)?task.evidenceSuggestions:[];
   const effective=p.status==='verified'&&!p.evidence.length?'completed':p.status;
   const contribution=effective==='not_applicable'?0:STATUS_MULTIPLIER[effective as keyof typeof STATUS_MULTIPLIER]*100;

   return <article className="task-row" key={task.id}>
    <header>
     <span className={`priority priority-${task.priority}`}>{task.priority} - weight {PRIORITY_WEIGHT[task.priority]}</span>
     <h2>{task.title}</h2>
     <p>{task.description}</p>
    </header>
    <div className="mapping-tags">
     <span>ISO {isoRefs.join(', ')||'-'}</span>
     <span>NIST {nistRefs.join(', ')||'-'}</span>
    </div>
    <label>{task.title} status
     <select value={effective} onChange={e=>{
      const status=e.target.value as TaskStatus;
      if(status==='verified'&&!p.evidence.length)return;
      update({...p,status});
     }}>
      {statuses.map(s=><option key={s.value} value={s.value} disabled={s.value==='verified'&&!p.evidence.length}>{s.label}</option>)}
     </select>
    </label>
    <p className="contribution">{contribution}% contribution</p>
    {effective==='not_applicable'&&<label>Not applicable rationale
     <input value={p.notApplicableReason} onChange={e=>update({...p,status:'not_applicable',notApplicableReason:e.target.value})} required/>
    </label>}
    <div className="evidence-editor">
     <h3>Evidence references - {p.evidence.length}</h3>
     <ul>{p.evidence.map(item=><li key={item.id}>
      <span>{item.label}</span>
      <button type="button" onClick={()=>{
       const evidence=p.evidence.filter(e=>e.id!==item.id);
       update({...p,evidence,status:p.status==='verified'&&!evidence.length?'completed':p.status});
      }}>Remove</button>
     </li>)}</ul>
     <button type="button" className="secondary" onClick={()=>{
      const evidence=[...p.evidence,{id:`${task.id}-${Date.now()}`,label:suggestions[0]??'Evidence reference',note:''}];
      update({...p,evidence});
     }}>{t(locale,'actions.addEvidenceReference')}</button>
    </div>
   </article>;
  })}</div>
 </section>;
}
