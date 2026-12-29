'use client';
export const Card = ({ title, children }) => (
  <section className="card">{title && <h2>{title}</h2>}{children}</section>
);
export const Notice = ({ message, error }) => {
  const m = message || (error && { ok: false, text: error });
  return m ? <p role="status" className={m.ok ? 'ok' : 'error'}>{m.text}</p> : null;
};
export const Empty = ({ list, children }) => {
  if (list === null) return <p className="muted">Loading...</p>;
  return list.length === 0 ? <p className="muted">{children}</p> : null;
};
export const Status = ({ value }) => <span className="tag">{value.replaceAll('_', ' ').toLowerCase()}</span>;

export function QueueBoard({ queue, live }) {
  if (!queue) return <p className="muted">Connecting to the live queue...</p>;
  return (
    <p className="queue">
      Now serving: <strong>{queue.currentSerial ?? '-'}</strong> | Waiting: <strong>{queue.waiting.join(', ') || 'none'}</strong>
      {queue.delayMinutes > 0 && <> | Delay: <strong>{queue.delayMinutes} min</strong></>}
      {queue.status === 'CANCELLED' && <> | <strong>Session cancelled</strong></>}
      <span className="muted"> ({live ? 'live' : 'reconnecting'})</span>
    </p>
  );
}
