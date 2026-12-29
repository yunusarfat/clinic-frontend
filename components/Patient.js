// 'use client';
// import { useState } from 'react';
// import { api, clock, dateTime, today } from '@/lib/api';
// import { useAction, useApi, useQueue } from '@/lib/hooks';
// import { LabReports } from './Lab';
// import SessionPicker from './SessionPicker';
// import Slots from './Slots';
// import { Card, Empty, Notice, QueueBoard, Status } from './ui';

// function Tracker({ appointment, onChange }) {
//   const position = useApi(`/appointments/${appointment.id}/position`);
//   const { queue, live } = useQueue(appointment.schedule_id, () => { position.reload(); onChange(); });
//   const p = position.data;
//   return (
//     <div>
//       <QueueBoard queue={queue} live={live} />
//       {p && p.patientsAhead !== null && (
//         <p>Your serial is <strong>{p.serialNo}</strong>. Patients ahead: <strong>{p.patientsAhead}</strong>. Expected around <strong>{clock(p.estimatedAt)}</strong>.</p>
//       )}
//       <Notice error={position.error} />
//     </div>
//   );
// }

// export default function Patient() {
//   const [session, setSession] = useState(null);
//   const [tracking, setTracking] = useState(null);
//   const mine = useApi('/appointments');
//   const notes = useApi('/me/notifications');
//   const { busy, message, run } = useAction();
//   const cancel = (id) => {
//     if (!confirm('Cancel this appointment?')) return;
//     run(() => api(`/appointments/${id}/cancel`, { method: 'POST' }), 'Appointment cancelled.', mine.reload);
//   };
//   return (
//     <>
//       <Card title="My appointments">
//         <Notice message={message} error={mine.error} />
//         <Empty list={mine.data}>No appointments yet. Book one below.</Empty>
//         {mine.data?.map((a) => (
//           <div key={a.id} className="item">
//             <div className="row">
//               <span>{dateTime(a.slot_at)}, {a.doctor}, {a.branch}, serial {a.serial_no}</span>
//               <Status value={a.status} />
//               {a.status === 'BOOKED' && <button className="secondary" disabled={busy} onClick={() => cancel(a.id)}>Cancel</button>}
//               {['BOOKED', 'CHECKED_IN', 'IN_CONSULTATION'].includes(a.status)
//                 && new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date(a.slot_at)) === today()
//                 && <button onClick={() => setTracking(tracking === a.id ? null : a.id)}>{tracking === a.id ? 'Hide queue' : 'Track queue'}</button>}
//             </div>
//             {tracking === a.id && <Tracker appointment={a} onChange={mine.reload} />}
//           </div>
//         ))}
//       </Card>
//       <SessionPicker selected={session} onSelect={setSession} />
//       {session && <Slots key={session.id} session={session} onBooked={mine.reload} />}
//       <LabReports />
//       <Card title="Notifications">
//         <button className="link" onClick={notes.reload}>Refresh</button>
//         <Notice error={notes.error} />
//         <Empty list={notes.data}>No notifications.</Empty>
//         {notes.data?.map((n) => <p key={n.id}>{dateTime(n.created_at)}: {n.message}</p>)}
//       </Card>
//     </>
//   );
// }




'use client';
import { useState } from 'react';
import { api, clock, dateTime, today } from '@/lib/api';
import { useAction, useApi, useQueue } from '@/lib/hooks';
import { LabReports } from './Lab';
import SessionPicker from './SessionPicker';
import Slots from './Slots';
import { Card, Empty, Notice, QueueBoard, Status } from './ui';

function Tracker({ appointment, onChange }) {
  const position = useApi(`/appointments/${appointment.id}/position`);
  const { queue, live } = useQueue(appointment.schedule_id, () => { position.reload(); onChange(); });
  const p = position.data;
  return (
    <div className="tracker">
      <QueueBoard queue={queue} live={live} />
      {p && p.patientsAhead !== null && (
        <p className="tracker-summary">
          Your serial is <strong>{p.serialNo}</strong>. Patients ahead: <strong>{p.patientsAhead}</strong>. Expected around <strong>{clock(p.estimatedAt)}</strong>.
        </p>
      )}
      <Notice error={position.error} />
    </div>
  );
}

export default function Patient() {
  const [session, setSession] = useState(null);
  const [tracking, setTracking] = useState(null);
  const mine = useApi('/appointments');
  const notes = useApi('/me/notifications');
  const { busy, message, run } = useAction();
  const cancel = (id) => {
    if (!confirm('Cancel this appointment?')) return;
    run(() => api(`/appointments/${id}/cancel`, { method: 'POST' }), 'Appointment cancelled.', mine.reload);
  };
  return (
    <div className="patient-shell">
      <Card title="My appointments">
        <div className="patient-card-inner">
          <Notice message={message} error={mine.error} />
          <Empty list={mine.data}>No appointments yet. Book one below.</Empty>
          <div className="appt-list">
            {mine.data?.map((a) => (
              <div key={a.id} className="item appt-item">
                <div className="row appt-row">
                  <div className="appt-main">
                    <span className="appt-dot" aria-hidden="true" />
                    <span className="appt-meta">
                      {dateTime(a.slot_at)}, {a.doctor}, {a.branch}, serial {a.serial_no}
                    </span>
                  </div>
                  <div className="appt-actions">
                    <Status value={a.status} />
                    {a.status === 'BOOKED' && (
                      <button className="secondary appt-btn appt-btn-danger" disabled={busy} onClick={() => cancel(a.id)}>
                        Cancel
                      </button>
                    )}
                    {['BOOKED', 'CHECKED_IN', 'IN_CONSULTATION'].includes(a.status)
                      && new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date(a.slot_at)) === today()
                      && (
                        <button className="appt-btn appt-btn-primary" onClick={() => setTracking(tracking === a.id ? null : a.id)}>
                          {tracking === a.id ? 'Hide queue' : 'Track queue'}
                        </button>
                      )}
                  </div>
                </div>
                {tracking === a.id && (
                  <div className="appt-tracker">
                    <Tracker appointment={a} onChange={mine.reload} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Card>

      <SessionPicker selected={session} onSelect={setSession} />
      {session && <Slots key={session.id} session={session} onBooked={mine.reload} />}

      <LabReports />

      <Card title="Notifications">
        <div className="patient-card-inner">
          <div className="notes-head">
            <span className="notes-badge">Inbox</span>
            <button className="link notes-refresh" onClick={notes.reload}>Refresh</button>
          </div>
          <Notice error={notes.error} />
          <Empty list={notes.data}>No notifications.</Empty>
          <ul className="notes-list">
            {notes.data?.map((n) => (
              <li key={n.id} className="notes-item">
                <span className="notes-dot" aria-hidden="true" />
                <span className="notes-time">{dateTime(n.created_at)}</span>
                <span className="notes-sep" aria-hidden="true">·</span>
                <span className="notes-text">{n.message}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <style jsx>{`
        .patient-shell {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding-bottom: 24px;
        }
        .patient-card-inner {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .appt-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .appt-item {
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 12px 14px;
          background: #ffffff;
          box-shadow: 0 8px 20px -16px rgba(15, 23, 42, 0.35);
          transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        }
        .appt-item:hover {
          border-color: rgba(99, 102, 241, 0.35);
          box-shadow: 0 12px 26px -16px rgba(79, 70, 229, 0.45);
          transform: translateY(-1px);
        }
        .appt-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .appt-main {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .appt-dot {
          flex: none;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #0ea5e9);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.14);
        }
        .appt-meta {
          font-size: 13.5px;
          color: #334155;
          line-height: 1.45;
        }
        .appt-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .appt-btn {
          padding: 7px 13px;
          font-size: 12.5px;
          font-weight: 600;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.15s ease;
          border: 1px solid transparent;
          background: #ffffff;
        }
        .appt-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .appt-btn-primary {
          color: #ffffff;
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 55%, #0ea5e9 100%);
          box-shadow: 0 8px 18px -10px rgba(79, 70, 229, 0.65);
        }
        .appt-btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 12px 22px -10px rgba(79, 70, 229, 0.75);
        }
        .appt-btn-danger {
          color: #b91c1c;
          background: #fef2f2;
          border-color: #fecaca;
        }
        .appt-btn-danger:hover:not(:disabled) {
          background: #fee2e2;
          border-color: #fca5a5;
          transform: translateY(-1px);
        }
        .appt-tracker {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px dashed #e2e8f0;
        }
        .tracker {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .tracker-summary {
          margin: 0;
          padding: 10px 12px;
          font-size: 13.5px;
          color: #334155;
          background: rgba(99, 102, 241, 0.06);
          border: 1px solid rgba(99, 102, 241, 0.18);
          border-radius: 11px;
        }
        .tracker-summary strong {
          color: #0f172a;
        }
        .notes-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .notes-badge {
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
        .notes-refresh {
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
        .notes-refresh:hover {
          background: rgba(99, 102, 241, 0.14);
          transform: translateY(-1px);
          box-shadow: 0 6px 14px -8px rgba(79, 70, 229, 0.5);
        }
        .notes-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .notes-item {
          display: flex;
          align-items: baseline;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          transition: background 0.15s ease;
          font-size: 13.5px;
        }
        .notes-item:hover {
          background: #f8fafc;
        }
        .notes-dot {
          flex: none;
          width: 7px;
          height: 7px;
          margin-top: 5px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #0ea5e9);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.14);
        }
        .notes-time {
          flex: none;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
          color: #94a3b8;
        }
        .notes-sep {
          flex: none;
          color: #cbd5e1;
        }
        .notes-text {
          color: #475569;
        }
        @media (max-width: 640px) {
          .appt-row {
            align-items: flex-start;
          }
          .appt-actions {
            width: 100%;
          }
          .notes-item {
            flex-wrap: wrap;
            gap: 4px 8px;
          }
        }
      `}</style>
    </div>
  );
}