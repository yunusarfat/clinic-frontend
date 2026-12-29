'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { API, api } from './api';

/** Loads a GET endpoint. Pass null to skip. */
export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(path);
  latest.current = path;
  const reload = useCallback(async () => {
    if (!path) return setData(null);
    try {
      const result = await api(path);
      if (latest.current === path) { setData(result); setError(''); } // ignore out-of-date responses
    } catch (e) {
      if (latest.current === path) setError(e.message);
    }
  }, [path]);
  useEffect(() => { setData(null); setError(''); reload(); }, [reload]);
  return { data, error, reload };
}

/** Runs an action once at a time and keeps its success or error message. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const run = async (fn, success, after) => {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      if (success) setMessage({ ok: true, text: success });
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setBusy(false);
      await after?.(); // refresh even after a failure: the screen may be stale
    }
  };
  return { busy, message, run };
}

/** Live queue over Server-Sent Events. onChange fires on every update. */
export function useQueue(scheduleId, onChange) {
  const [queue, setQueue] = useState(null);
  const [live, setLive] = useState(false);
  const callback = useRef(onChange);
  callback.current = onChange;
  useEffect(() => {
    setQueue(null);
    if (!scheduleId) return undefined;
    const source = new EventSource(`${API}/api/schedules/${scheduleId}/queue/stream`);
    source.onopen = () => setLive(true);
    source.onerror = () => setLive(false); // the browser reconnects by itself
    source.addEventListener('queue', (e) => { setQueue(JSON.parse(e.data)); callback.current?.(); });
    return () => source.close();
  }, [scheduleId]);
  return { queue, live };
}
