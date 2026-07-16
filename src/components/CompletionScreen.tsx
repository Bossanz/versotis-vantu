export function CompletionScreen({ onRestart }: { onRestart: () => void }) {
  return <main id="main" className="completion"><h1>Governance scope ready</h1><p>Your scope is ready to guide governance planning. TrustAI does not issue certification.</p><button type="button" className="primary" onClick={onRestart}>Start another scope</button></main>;
}
