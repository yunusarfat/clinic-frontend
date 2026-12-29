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
    <div>
      <QueueBoard queue={queue} live={live} />
      {p && p.patientsAhead !== null && (
        <p>Your serial is <strong>{p.serialNo}</strong>. Patients ahead: <strong>{p.patientsAhead}</strong>. Expected around <strong>{clock(p.estimatedAt)}</strong>.</p>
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
    <>
      <Card title="My appointments">
        <Notice message={message} error={mine.error} />
        <Empty list={mine.data}>No appointments yet. Book one below.</Empty>
        {mine.data?.map((a) => (
          <div key={a.id} className="item">
            <div className="row">
              <span>{dateTime(a.slot_at)}, {a.doctor}, {a.branch}, serial {a.serial_no}</span>
              <Status value={a.status} />
              {a.status === 'BOOKED' && <button className="secondary" disabled={busy} onClick={() => cancel(a.id)}>Cancel</button>}
              {['BOOKED', 'CHECKED_IN', 'IN_CONSULTATION'].includes(a.status)
                && new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date(a.slot_at)) === today()
                && <button onClick={() => setTracking(tracking === a.id ? null : a.id)}>{tracking === a.id ? 'Hide queue' : 'Track queue'}</button>}
            </div>
            {tracking === a.id && <Tracker appointment={a} onChange={mine.reload} />}
          </div>
        ))}
      </Card>
      <SessionPicker selected={session} onSelect={setSession} />
      {session && <Slots key={session.id} session={session} onBooked={mine.reload} />}
      <LabReports />
      <Card title="Notifications">
        <button className="link" onClick={notes.reload}>Refresh</button>
        <Notice error={notes.error} />
        <Empty list={notes.data}>No notifications.</Empty>
        {notes.data?.map((n) => <p key={n.id}>{dateTime(n.created_at)}: {n.message}</p>)}
      </Card>
    </>
  );
}
