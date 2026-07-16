import type {ScopingFormData,StepId} from '../domain/scoping';
import {t,type Locale} from '../lib/i18n';

type Props={locale?:Locale;data:ScopingFormData;onEdit:(step:StepId)=>void;onSubmit:()=>void;submitting:boolean;submitError?:string};
function Values({values}:{values:Array<[string,string|string[]]>}){return <dl>{values.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{Array.isArray(value)?value.join(', '):value}</dd></div>)}</dl>;}

export function ReviewScreen({locale='en',data,onEdit,onSubmit,submitting,submitError}:Props){
 return <section aria-labelledby="review-title"><p className="eyebrow">Review</p><h1 id="review-title">Review scope</h1>
  <section aria-labelledby="review-organization"><h2 id="review-organization">Organization</h2><Values values={[['Company name',data.companyName],['Company size',data.companySize],['Industry',data.industry],['Operating regions',data.regions]]}/><button type="button" onClick={()=>onEdit('organization')}>Edit Organization</button></section>
  <section aria-labelledby="review-system"><h2 id="review-system">AI system</h2><Values values={[['AI system name',data.systemName],['Purpose',data.purpose],['Lifecycle stage',data.lifecycle],['Affected users',data.affectedUsers]]}/><button type="button" onClick={()=>onEdit('aiSystem')}>Edit AI system</button></section>
  <section aria-labelledby="review-role"><h2 id="review-role">Governance role</h2><Values values={[['Roles',data.roles]]}/><button type="button" onClick={()=>onEdit('roles')}>Edit Governance role</button></section>
  <section aria-labelledby="review-framework"><h2 id="review-framework">Framework scope</h2><Values values={[['Target framework',data.frameworks],['Readiness objective',data.objective]]}/><button type="button" onClick={()=>onEdit('framework')}>Edit Framework scope</button></section>
  {submitError&&<p role="alert">{submitError}</p>}
  <button type="button" className="primary" disabled={submitting} onClick={onSubmit}>{submitting?t(locale,'actions.submitting'):t(locale,'actions.submitScope')}</button>
 </section>;
}
