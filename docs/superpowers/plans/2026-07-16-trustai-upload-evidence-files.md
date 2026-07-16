# TrustAI Upload Evidence Files Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add local evidence file upload that maps selected `.json`, `.txt`, and `.md` files to governance task progress.

**Architecture:** A pure domain mapper reads normalized file name/text inputs and returns updated `GovernanceTaskProgress`. `GovernanceTaskList` owns the browser file input, reads files locally, calls the mapper, and reports mapped/no-match/read-error status to the user.

**Tech Stack:** React, TypeScript, Vitest, Testing Library.

## Global Constraints

- This first version runs entirely in the browser.
- Do not upload file contents to the backend.
- Do not persist files.
- Do not run OPA.
- Do not parse full Terraform plans.
- Do not connect to AWS.
- Read selected `.json`, `.txt`, and `.md` files locally.
- Existing manual editing remains unchanged.

---

### Task 1: Evidence File Mapper

**Files:**
- Create: `src/domain/evidenceFiles.ts`
- Test: `src/domain/evidenceFiles.test.ts`

**Interfaces:**
- Consumes: `GovernanceTaskProgress` from `src/domain/readiness.ts`
- Produces: `mapEvidenceFilesToProgress(progress: GovernanceTaskProgress[], files: EvidenceFileInput[]): EvidenceFileMappingResult`
- Produces: `type EvidenceFileInput={name:string;text:string}`
- Produces: `type EvidenceFileMappingResult={progress:GovernanceTaskProgress[];mappedCount:number}`

- [ ] **Step 1: Write the failing test**

```ts
import {expect,it} from 'vitest';
import {mapEvidenceFilesToProgress} from './evidenceFiles';

it('verifies json evidence when machine-checkable signals match',()=>{
 const result=mapEvidenceFilesToProgress([],[
  {name:'aws-controls.json',text:'{"iam":"least privilege","cloudtrail":"logging","guardrail":"human oversight"}'},
 ]);
 expect(result.mappedCount).toBe(3);
 expect(result.progress).toEqual(expect.arrayContaining([
  expect.objectContaining({taskId:'SEC-001',status:'verified'}),
  expect.objectContaining({taskId:'TR-001',status:'verified'}),
  expect.objectContaining({taskId:'RAI-001',status:'verified'}),
 ]));
 expect(result.progress.find(item=>item.taskId==='SEC-001')?.evidence[0].label).toBe('Uploaded evidence verified - aws-controls.json');
});

it('marks text evidence as in progress for review',()=>{
 const result=mapEvidenceFilesToProgress([],[
  {name:'risk-assessment.md',text:'Impact assessment with residual risk review.'},
 ]);
 expect(result.mappedCount).toBe(1);
 expect(result.progress.find(item=>item.taskId==='GOV-001')).toEqual(expect.objectContaining({status:'in_progress'}));
 expect(result.progress.find(item=>item.taskId==='GOV-001')?.evidence[0].label).toBe('Uploaded evidence needs review - risk-assessment.md');
});

it('preserves progress when no evidence signals match',()=>{
 const existing={taskId:'SEC-001',status:'completed' as const,evidence:[],notApplicableReason:'',updatedAt:'2026-07-16T00:00:00Z'};
 const result=mapEvidenceFilesToProgress([existing],[{name:'notes.txt',text:'hello world'}]);
 expect(result.mappedCount).toBe(0);
 expect(result.progress).toEqual([existing]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\domain\\evidenceFiles.test.ts --pool=threads --maxWorkers=1`
Expected: FAIL because `src/domain/evidenceFiles.ts` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import type {EvidenceReference,GovernanceTaskProgress,TaskStatus} from './readiness';

export type EvidenceFileInput={name:string;text:string};
export type EvidenceFileMappingResult={progress:GovernanceTaskProgress[];mappedCount:number};

const rules:{taskId:string;patterns:RegExp[]}[]=[
 {taskId:'SEC-001',patterns:[/iam/i,/least privilege/i,/wildcard/i,/access policy/i,/security control/i]},
 {taskId:'TR-001',patterns:[/cloudtrail/i,/logging/i,/traceability/i,/audit log/i,/monitoring/i]},
 {taskId:'GOV-001',patterns:[/risk/i,/impact assessment/i,/assessment/i,/residual/i]},
 {taskId:'RAI-001',patterns:[/guardrail/i,/human oversight/i,/oversight/i,/safety control/i]},
];

const isJson=(name:string)=>name.toLowerCase().endsWith('.json');

export function mapEvidenceFilesToProgress(progress:GovernanceTaskProgress[],files:EvidenceFileInput[]):EvidenceFileMappingResult{
 const byId=new Map(progress.map(item=>[item.taskId,item]));
 let mappedCount=0;
 const now=new Date().toISOString();
 for(const file of files){
  const haystack=`${file.name}\n${file.text}`;
  const matched=rules.filter(rule=>rule.patterns.some(pattern=>pattern.test(haystack)));
  for(const rule of matched){
   mappedCount+=1;
   const current=byId.get(rule.taskId);
   const status:TaskStatus=isJson(file.name)?'verified':'in_progress';
   const evidence:EvidenceReference={id:`${rule.taskId}-upload-${Date.now()}-${mappedCount}`,label:`Uploaded evidence ${isJson(file.name)?'verified':'needs review'} - ${file.name}`,note:'local-upload'};
   byId.set(rule.taskId,{
    taskId:rule.taskId,
    status,
    evidence:[...(current?.evidence??[]),evidence],
    notApplicableReason:current?.notApplicableReason??'',
    updatedAt:now,
   });
  }
 }
 return {progress:[...byId.values()],mappedCount};
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\domain\\evidenceFiles.test.ts --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 2: Upload UI in Governance Tasks

**Files:**
- Modify: `src/components/readiness/GovernanceTaskList.tsx`
- Modify: `src/components/readiness/GovernanceTaskList.test.tsx`

**Interfaces:**
- Consumes: `mapEvidenceFilesToProgress(progress, files)`
- Produces: file input label `Upload evidence files`
- Produces status text for mapped/no-match/read-error outcomes.

- [ ] **Step 1: Write failing component tests**

Add to `src/components/readiness/GovernanceTaskList.test.tsx`:

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\components\\readiness\\GovernanceTaskList.test.tsx --pool=threads --maxWorkers=1`
Expected: FAIL because the upload input does not exist.

- [ ] **Step 3: Write minimal implementation**

In `GovernanceTaskList.tsx`, import `useState` and `mapEvidenceFilesToProgress`. Add state:

```ts
const [uploadStatus,setUploadStatus]=useState('');
```

Add handler:

```ts
const upload=async(files:FileList|null)=>{
 if(!files?.length)return;
 try{
  const inputs=await Promise.all([...files].map(async file=>({name:file.name,text:await file.text()})));
  const result=mapEvidenceFilesToProgress(progress,inputs);
  if(result.mappedCount===0){setUploadStatus('No mapped controls found in selected files.');return}
  onChange(result.progress);
  setUploadStatus(`Mapped ${result.mappedCount} evidence files to governance tasks.`);
 }catch{
  setUploadStatus('Evidence files could not be read.');
 }
};
```

Add in `.task-toolbar`:

```tsx
<label className="upload-control">Upload evidence files<input type="file" multiple accept=".json,.txt,.md,application/json,text/plain,text/markdown" onChange={e=>void upload(e.currentTarget.files)}/></label>
{uploadStatus&&<p role="status" className="upload-status">{uploadStatus}</p>}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `.\\node_modules\\.bin\\vitest.CMD run src\\components\\readiness\\GovernanceTaskList.test.tsx --pool=threads --maxWorkers=1`
Expected: PASS.

---

### Task 3: Styling and Verification

**Files:**
- Modify: `src/styles.css`

**Interfaces:**
- Styles `.task-toolbar`, `.upload-control`, and `.upload-status`.

- [ ] **Step 1: Add compact styling**

```css
.task-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s3); padding-bottom: var(--s5); }
.upload-control { display: inline-flex; align-items: center; min-height: 44px; padding: .75rem 1rem; border: var(--rule); background: var(--white); font-weight: 800; cursor: pointer; }
.upload-control input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.upload-status { margin: 0; color: var(--muted); font: 12px/1.4 ui-monospace, monospace; }
```

- [ ] **Step 2: Run full frontend tests**

Run: `.\\node_modules\\.bin\\vitest.CMD run --pool=threads --maxWorkers=1`
Expected: all tests pass.

- [ ] **Step 3: Run TypeScript and production build**

Run: `.\\node_modules\\.bin\\tsc.CMD -b`
Expected: exit code 0.

Run: `.\\node_modules\\.bin\\vite.CMD build`
Expected: exit code 0.
