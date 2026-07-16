import { deriveDossier, type ScopingFormData } from '../domain/scoping';

export function ScopeDossier({ data }: { data: ScopingFormData }) {
  const dossier = deriveDossier(data);
  return <aside className="dossier" aria-label="Live scope dossier"><div className="dossier-head"><p>Live scope</p><span>Draft</span></div><h2>{dossier.summary}</h2><section><h3>Framework tracks</h3>{dossier.frameworkLines.map((line) => <p key={line}>{line}</p>)}</section><section><h3>Current signals</h3>{dossier.signals.length ? <ul>{dossier.signals.map((signal) => <li key={signal}>{signal}</li>)}</ul> : <p>Complete the form to reveal scope signals.</p>}</section><small>Readiness guidance only. TrustAI does not issue certification.</small></aside>;
}
