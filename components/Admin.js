'use client';
import { useState } from 'react';
import { dateTime, today } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { Card, Empty, Notice } from './ui';

const COLUMNS = [['name', 'Branch'], ['appointments', 'Appointments'], ['completed', 'Completed'], ['cancelled', 'Cancelled'],
  ['no_shows', 'No shows'], ['doctors_available', 'Doctors'], ['pending_lab_orders', 'Pending tests'], ['awaiting_approval', 'To approve']];

export default function Admin() {
  const [date, setDate] = useState(today());
  const overview = useApi(date ? `/admin/overview?date=${date}` : null);
  const logs = useApi('/admin/audit-logs');
  return (
    <>
      <Card title="Branch overview">
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <Notice error={overview.error} />
        <div className="scroll">
          <table>
            <thead><tr>{COLUMNS.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead>
            <tbody>{overview.data?.map((b) => <tr key={b.id}>{COLUMNS.map(([key]) => <td key={key}>{b[key]}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Card>
      <Card title="Latest activity (audit log)">
        <button className="link" onClick={logs.reload}>Refresh</button>
        <Notice error={logs.error} />
        <Empty list={logs.data}>No activity.</Empty>
        {logs.data?.map((l) => <p key={l.id}>{dateTime(l.at)}: <strong>{l.actor}</strong> {l.action.replaceAll('_', ' ').toLowerCase()}</p>)}
      </Card>
    </>
  );
}
