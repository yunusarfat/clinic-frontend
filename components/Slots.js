'use client';
import { useRef } from 'react';
import { api, clock } from '@/lib/api';
import { useAction, useApi, useQueue } from '@/lib/hooks';
import { Card, Empty, Notice } from './ui';

export default function Slots({ session, patientId, onBooked }) {
  const { data, error, reload } = useApi(`/schedules/${session.id}/slots`);
  const { busy, message, run } = useAction();
  const keys = useRef({});
  useQueue(session.id, reload);
  const book = (serialNo) => {
    // The same key is reused if the person retries after a lost response.
    const slot = `${session.id}:${patientId || ''}:${serialNo}`;
    keys.current[slot] ||= crypto.randomUUID();
    run(async () => {
      await api('/appointments', {
        body: { scheduleId: session.id, serialNo, ...(patientId && { patientId }) },
        headers: { 'Idempotency-Key': keys.current[slot] },
      });
      delete keys.current[slot];
    }, `Booked. Serial number ${serialNo}.`, async () => { await reload(); await onBooked?.(); });
  };
  return (
    <Card title={`Free slots: ${session.doctor}`}>
      <Notice message={message} error={error} />
      <Empty list={data}>No slots.</Empty>
      <div className="row">
        {data?.map((s) => (
          <button key={s.serial_no} className="secondary" disabled={!s.available || busy} onClick={() => book(s.serial_no)}>
            #{s.serial_no} {clock(s.slot_at)}
          </button>
        ))}
      </div>
    </Card>
  );
}
