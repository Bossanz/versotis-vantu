import { CATALOG_ID } from '../data/governanceCatalog';
import type { GovernanceTaskDefinition,GovernanceTaskProgress,TaskStatus } from '../domain/readiness';
const KEY='trustai:readiness:v1';
const statuses:TaskStatus[]=['not_started','in_progress','completed','verified','not_applicable'];
export function loadReadinessProgress(storage:Storage,catalog:GovernanceTaskDefinition[]):GovernanceTaskProgress[]{
 try{const raw=storage.getItem(KEY);if(!raw)return [];const value=JSON.parse(raw) as {version?:number;progress?:unknown};if(value.version!==1||!Array.isArray(value.progress))return [];const ids=new Set(catalog.map(x=>x.id));return value.progress.flatMap(item=>{if(!item||typeof item!=='object')return [];const p=item as Partial<GovernanceTaskProgress>;if(typeof p.taskId!=='string'||!ids.has(p.taskId)||!statuses.includes(p.status as TaskStatus)||!Array.isArray(p.evidence))return [];return [{taskId:p.taskId,status:p.status==='verified'&&!p.evidence.length?'completed':p.status as TaskStatus,evidence:p.evidence.filter(e=>e&&typeof e.id==='string'&&typeof e.label==='string'&&typeof e.note==='string'),notApplicableReason:typeof p.notApplicableReason==='string'?p.notApplicableReason:'',updatedAt:typeof p.updatedAt==='string'?p.updatedAt:''}]});}catch{return []}
}
export function saveReadinessProgress(storage:Storage,progress:GovernanceTaskProgress[]):boolean{try{storage.setItem(KEY,JSON.stringify({version:1,catalogId:CATALOG_ID,savedAt:new Date().toISOString(),progress}));return true}catch{return false}}
export function clearReadinessProgress(storage:Storage){try{storage.removeItem(KEY)}catch{/* local reset remains usable */}}
