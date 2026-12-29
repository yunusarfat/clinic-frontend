// 'use client';
// import { useState } from 'react';
// import { dateTime, today } from '@/lib/api';
// import { useApi } from '@/lib/hooks';
// import { Card, Empty, Notice } from './ui';

// const COLUMNS = [['name', 'Branch'], ['appointments', 'Appointments'], ['completed', 'Completed'], ['cancelled', 'Cancelled'],
//   ['no_shows', 'No shows'], ['doctors_available', 'Doctors'], ['pending_lab_orders', 'Pending tests'], ['awaiting_approval', 'To approve']];

// export default function Admin() {
//   const [date, setDate] = useState(today());
//   const overview = useApi(date ? `/admin/overview?date=${date}` : null);
//   const logs = useApi('/admin/audit-logs');
//   return (
//     <>
//       <Card title="Branch overview">
//         <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
//         <Notice error={overview.error} />
//         <div className="scroll">
//           <table>
//             <thead><tr>{COLUMNS.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead>
//             <tbody>{overview.data?.map((b) => <tr key={b.id}>{COLUMNS.map(([key]) => <td key={key}>{b[key]}</td>)}</tr>)}</tbody>
//           </table>
//         </div>
//       </Card>
//       <Card title="Latest activity (audit log)">
//         <button className="link" onClick={logs.reload}>Refresh</button>
//         <Notice error={logs.error} />
//         <Empty list={logs.data}>No activity.</Empty>
//         {logs.data?.map((l) => <p key={l.id}>{dateTime(l.at)}: <strong>{l.actor}</strong> {l.action.replaceAll('_', ' ').toLowerCase()}</p>)}
//       </Card>
//     </>
//   );
// }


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
    <div className="admin-shell">
      <Card title="Branch overview">
        <div className="admin-card-inner">
          <div className="admin-toolbar">
            <label className="admin-date">
              <span className="admin-date-label">Date</span>
              <input
                className="admin-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>

          <Notice error={overview.error} />

          <div className="scroll admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  {COLUMNS.map(([key, label]) => (
                    <th key={key}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overview.data?.map((b) => (
                  <tr key={b.id}>
                    {COLUMNS.map(([key]) => (
                      <td key={key}>{b[key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      <Card title="Latest activity (audit log)">
        <div className="admin-card-inner">
          <div className="admin-log-head">
            <span className="admin-log-badge">Audit trail</span>
            <button className="link admin-refresh" onClick={logs.reload}>Refresh</button>
          </div>

          <Notice error={logs.error} />

          <Empty list={logs.data}>No activity.</Empty>

          <ul className="admin-log-list">
            {logs.data?.map((l) => (
              <li key={l.id} className="admin-log-item">
                <span className="admin-log-dot" aria-hidden="true" />
                <span className="admin-log-time">{dateTime(l.at)}</span>
                <span className="admin-log-sep" aria-hidden="true">·</span>
                <span className="admin-log-text">
                  <strong>{l.actor}</strong> {l.action.replaceAll('_', ' ').toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <style jsx>{`
        .admin-shell {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding-bottom: 24px;
        }
        .admin-card-inner {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .admin-toolbar {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .admin-date {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .admin-date-label {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: #475569;
        }
        .admin-date-input {
          padding: 10px 12px;
          font-size: 14px;
          color: #0f172a;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          outline: none;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
        }
        .admin-date-input:hover {
          border-color: #cbd5e1;
        }
        .admin-date-input:focus {
          background: #ffffff;
          border-color: #6366f1;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15);
        }
        .admin-table-wrap {
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: auto;
          background: #ffffff;
          box-shadow: 0 10px 26px -18px rgba(15, 23, 42, 0.35);
        }
        .admin-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 13.5px;
        }
        .admin-table thead th {
          position: sticky;
          top: 0;
          z-index: 1;
          padding: 11px 14px;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
          background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
          border-bottom: 1px solid #e2e8f0;
          text-align: left;
          white-space: nowrap;
        }
        .admin-table tbody td {
          padding: 11px 14px;
          color: #334155;
          border-bottom: 1px solid #f1f5f9;
          white-space: nowrap;
        }
        .admin-table tbody tr:last-child td {
          border-bottom: none;
        }
        .admin-table tbody tr:hover td {
          background: rgba(99, 102, 241, 0.045);
        }
        .admin-table tbody td:first-child {
          font-weight: 700;
          color: #0f172a;
        }
        .admin-log-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .admin-log-badge {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #6366f1;
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.25);
          padding: 4px 10px;
          border-radius: 999px;
        }
        .admin-refresh {
          font-size: 13px;
          font-weight: 600;
          color: #4f46e5;
          background: rgba(99, 102, 241, 0.08);
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: 10px;
          padding: 7px 13px;
          cursor: pointer;
          transition: background 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
        }
        .admin-refresh:hover {
          background: rgba(99, 102, 241, 0.14);
          transform: translateY(-1px);
          box-shadow: 0 6px 14px -8px rgba(79, 70, 229, 0.5);
        }
        .admin-log-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .admin-log-item {
          display: flex;
          align-items: baseline;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          transition: background 0.15s ease;
          font-size: 13.5px;
        }
        .admin-log-item:hover {
          background: #f8fafc;
        }
        .admin-log-dot {
          flex: none;
          width: 7px;
          height: 7px;
          margin-top: 5px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #0ea5e9);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.14);
        }
        .admin-log-time {
          flex: none;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
          color: #94a3b8;
        }
        .admin-log-sep {
          flex: none;
          color: #cbd5e1;
        }
        .admin-log-text {
          color: #475569;
        }
        .admin-log-text strong {
          color: #0f172a;
          font-weight: 700;
        }
        @media (max-width: 640px) {
          .admin-table thead th,
          .admin-table tbody td {
            padding: 9px 11px;
          }
          .admin-log-item {
            flex-wrap: wrap;
            gap: 4px 8px;
          }
        }
      `}</style>
    </div>
  );
}