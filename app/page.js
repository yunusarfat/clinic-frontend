'use client';
import { useCallback, useEffect, useState } from 'react';
import Admin from '@/components/Admin';
import Desk from '@/components/Desk';
import Lab from '@/components/Lab';
import Login from '@/components/Login';
import Patient from '@/components/Patient';
import { api, getToken, setToken } from '@/lib/api';

// Hiding screens is only convenience: the server checks every permission.
export default function Home() {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('overview');
  const load = useCallback(async () => {
    setError('');
    if (!getToken()) return setUser(null);
    try { setUser(await api('/auth/me')); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const signOut = () => { setToken(null); setUser(null); setTab('overview'); };
  let screen;
  if (error) screen = <p className="error">{error} <button onClick={load}>Retry</button></p>;
  else if (user === undefined) screen = <p className="muted">Loading...</p>;
  else if (!user) screen = <Login onSignedIn={load} />;
  else if (user.role === 'PATIENT') screen = <Patient />;
  else if (['RECEPTIONIST', 'DOCTOR'].includes(user.role)) screen = <Desk user={user} />;
  else if (['LAB_TECH', 'PATHOLOGIST'].includes(user.role)) screen = <Lab user={user} />;
  else screen = (
    <>
      <div className="row">
        <button className={tab === 'overview' ? '' : 'secondary'} onClick={() => setTab('overview')}>Overview</button>
        <button className={tab === 'desk' ? '' : 'secondary'} onClick={() => setTab('desk')}>Front desk</button>
      </div>
      {tab === 'overview' ? <Admin /> : <Desk user={user} />}
    </>
  );
  return (
    <>
      <header>
        <h1>ClinicFlow</h1>
        {user && <div className="row"><span>{user.full_name} ({user.role.replace('_', ' ').toLowerCase()})</span><button className="secondary" onClick={signOut}>Sign out</button></div>}
      </header>
      <main>{screen}</main>
    </>
  );
}
