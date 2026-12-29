'use client';
import { useState } from 'react';
import { api, clock } from '@/lib/api';
import { useAction, useApi, useQueue } from '@/lib/hooks';
import SessionPicker from './SessionPicker';
import Slots from './Slots';
import { Card, Empty, Notice, QueueBoard, Status } from './ui';

function orderTest(run, patientId, branchId) {
  const testName = prompt('Test name (for example CBC)');
  if (testName) run(() => api('/lab/orders', { body: { patientId, branchId, testName } }), `${testName} ordered.`);
}

/** Queue management for one session, used by reception and doctors. */
function Session({ session, user }) {
  const list = useApi(`/appointments?scheduleId=${session.id}`);
  const { queue, live } = useQueue(session.id, list.reload);
  const { busy, message, run } = useAction();
  const post = (path, success, body) => run(() => api(path, { method: 'POST', body }), success, list.reload);
  const desk = user.role !== 'DOCTOR';

  const delay = () => {
    const minutes = prompt('Delay in minutes (0 = back on time)');
    if (minutes === null || minutes.trim() === '') return;
    post(`/schedules/${session.id}/delay`, 'Delay saved and patients notified.', { minutes: Number(minutes) });
  };
  const cancel = () => {
    const reason = prompt('Reason for cancelling the whole session');
    if (reason) post(`/schedules/${session.id}/cancel`, 'Session cancelled and patients notified.', { reason });
  };
  const rows = list.data && [...list.data].sort((a, b) => a.serial_no - b.serial_no);
  return (
    <Card title={`Queue: ${session.doctor}`}>
      <QueueBoard queue={queue} live={live} />
      <div className="row">
        <button disabled={busy} onClick={() => post(`/schedules/${session.id}/call-next`, 'Next patient called.')}>Call next</button>
        <button className="secondary" disabled={busy} onClick={delay}>Set delay</button>
        <button className="secondary" disabled={busy} onClick={cancel}>Cancel session</button>
      </div>
      <Notice message={message} error={list.error} />
      <Empty list={rows}>No appointments in this session.</Empty>
      {rows?.map((a) => {
        const act = (action, label) => (
          <button className="secondary" disabled={busy} onClick={() => post(`/appointments/${a.id}/${action}`, `Serial ${a.serial_no}: ${label.toLowerCase()} done.`)}>{label}</button>
        );
        return (
          <div key={a.id} className="item row">
            <span>#{a.serial_no} {clock(a.slot_at)} {a.patient} ({a.mrn})</span>
            <Status value={a.status} />
            {desk && a.status === 'BOOKED' && <>{act('check-in', 'Check in')}{act('cancel', 'Cancel')}</>}
            {a.status === 'IN_CONSULTATION' && act('complete', 'Complete')}
            {['BOOKED', 'CHECKED_IN'].includes(a.status) && act('no-show', 'No show')}
            {a.status !== 'CANCELLED' && <button className="secondary" disabled={busy} onClick={() => orderTest(run, a.patient_id, session.branch_id)}>Order test</button>}
          </div>
        );
      })}
    </Card>
  );
}

function FindPatient({ selected, onSelect }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [form, setForm] = useState({ fullName: '', phone: '', dob: '' });
  const { busy, message, run } = useAction();
  const search = (e) => { e.preventDefault(); run(async () => setResults(await api(`/patients?q=${encodeURIComponent(q.trim())}`))); };
  const register = (e) => {
    e.preventDefault();
    run(async () => onSelect(await api('/patients', { body: form })), 'Patient registered and selected.');
  };
  const activate = (patient) => {
    const email = prompt('Verify identity first. Patient email:');
    const password = email && prompt('Temporary password (8+ characters)');
    if (password) run(() => api(`/patients/${patient.id}/account`, { body: { email, password } }), 'Login activated.');
  };
  const input = (key, label, type) => (
    <label>{label}<input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>
  );
  return (
    <Card title="Patient">
      {selected && <p className="ok">Selected: {selected.full_name} ({selected.mrn})</p>}
      <form className="row" onSubmit={search}>
        <input placeholder="Phone or MRN" required minLength={6} value={q} onChange={(e) => setQ(e.target.value)} />
        <button disabled={busy}>Search</button>
      </form>
      {results?.length === 0 && <p className="muted">No patient found. Register below.</p>}
      {results?.map((p) => (
        <div key={p.id} className="item row">
          <span>{p.full_name}, {p.mrn}, {p.phone}, born {p.dob}</span>
          <button onClick={() => onSelect(p)}>Select</button>
          {!p.has_login && <button className="secondary" onClick={() => activate(p)}>Activate login</button>}
        </div>
      ))}
      <details>
        <summary>Register a new patient</summary>
        <form onSubmit={register}>
          {input('fullName', 'Full name', 'text')}{input('phone', 'Phone (digits only)', 'tel')}{input('dob', 'Date of birth', 'date')}
          <button disabled={busy}>Register</button>
        </form>
      </details>
      <Notice message={message} />
    </Card>
  );
}

export default function Desk({ user }) {
  const [patient, setPatient] = useState(null);
  const [session, setSession] = useState(null);
  const desk = user.role !== 'DOCTOR';
  const filter = user.role === 'DOCTOR' ? `&doctorId=${user.doctor_id}` : user.branch_id ? `&branchId=${user.branch_id}` : '';
  return (
    <>
      {desk && <FindPatient selected={patient} onSelect={setPatient} />}
      <SessionPicker selected={session} onSelect={setSession} filter={filter} />
      {session && <Session key={session.id} session={session} user={user} />}
      {session && desk && (patient
        ? <Slots key={`${session.id}:${patient.id}`} session={session} patientId={patient.id} />
        : <p className="muted">Select a patient above to book a slot.</p>)}
    </>
  );
}
