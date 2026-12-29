'use client';
import { useState } from 'react';
import { clock, today } from '@/lib/api';
import { useApi } from '@/lib/hooks';
import { Card, Empty, Notice } from './ui';

/** Choose a date, then a doctor's session on that date. */
export default function SessionPicker({ selected, onSelect, filter = '' }) {
  const [date, setDate] = useState(today());
  const { data, error } = useApi(date ? `/schedules?date=${date}${filter}` : null);
  return (
    <Card title="Doctor sessions">
      <label>Date
        <input type="date" value={date} onChange={(e) => { setDate(e.target.value); onSelect(null); }} />
      </label>
      <Notice error={error} />
      <Empty list={data}>No sessions on this date.</Empty>
      <div className="row">
        {data?.map((s) => (
          <button key={s.id} className={selected?.id === s.id ? '' : 'secondary'} onClick={() => onSelect(s)}>
            {s.doctor} ({s.specialization}), {s.branch}, {clock(s.starts_at)}-{clock(s.ends_at)}
            {s.status === 'CANCELLED' && ' - cancelled'}
          </button>
        ))}
      </div>
    </Card>
  );
}
