'use client';
import { api, dateTime } from '@/lib/api';
import { useState } from 'react';
import { useAction, useApi } from '@/lib/hooks';
import { Card, Empty, Notice, Status } from './ui';

export function LabReports() {
  const { data, error, reload } = useApi('/lab/orders');
  const [report, setReport] = useState(null);
  const { run, message } = useAction();
  return (
    <Card title="My test reports">
      <button className="link" onClick={reload}>Refresh</button>
      <Notice message={message} error={error} />
      <Empty list={data}>No tests ordered.</Empty>
      {data?.map((o) => (
        <div key={o.id} className="item">
          <div className="row">
            <span>{o.test_name}, ordered {dateTime(o.created_at)}</span>
            <Status value={o.status} />
            {o.status === 'APPROVED' && <button onClick={() => run(async () => setReport(await api(`/lab/orders/${o.id}`)))}>View report</button>}
          </div>
          {report?.id === o.id && <pre>{report.result}</pre>}
        </div>
      ))}
    </Card>
  );
}

const NEXT = {
  LAB_TECH: { ORDERED: ['collect-sample'], SAMPLE_COLLECTED: ['start-processing'], PROCESSING: ['submit-result'] },
  PATHOLOGIST: { AWAITING_APPROVAL: ['approve', 'reject'] },
};

function Order({ order, role, run, busy, reload }) {
  const [detail, setDetail] = useState(null);
  const step = (name) => {
    const body = { version: order.version };
    if (name === 'submit-result') body.result = prompt('Result (fictional data only)');
    if (name === 'reject') body.note = prompt('What must be corrected?');
    if (body.result === null || body.note === null) return;
    if (name === 'approve' && !confirm('Approve this report? It cannot be changed afterwards.')) return;
    setDetail(null);
    run(() => api(`/lab/orders/${order.id}/${name}`, { body }), `${order.test_name}: ${name.replace('-', ' ')} done.`, reload);
  };
  return (
    <div className="item">
      <div className="row">
        <span>{order.test_name}, {order.patient} ({order.mrn}) {order.sample_code}</span>
        <Status value={order.status} />
        <button className="secondary" onClick={() => run(async () => setDetail(await api(`/lab/orders/${order.id}`)))}>Details</button>
        {NEXT[role]?.[order.status]?.map((name) => (
          <button key={name} disabled={busy} onClick={() => step(name)}>{name.replace('-', ' ')}</button>
        ))}
      </div>
      {detail && <pre>{detail.result || 'No result yet'}{detail.review_note && `\nCorrection requested: ${detail.review_note}`}</pre>}
    </div>
  );
}

export default function Lab({ user }) {
  const { data, error, reload } = useApi('/lab/orders');
  const { busy, message, run } = useAction();
  return (
    <Card title="Lab worklist">
      <button className="link" onClick={reload}>Refresh</button>
      <Notice message={message} error={error} />
      <Empty list={data}>No lab orders. Reception or a doctor can create one.</Empty>
      {data?.map((o) => <Order key={o.id} order={o} role={user.role} run={run} busy={busy} reload={reload} />)}
    </Card>
  );
}
