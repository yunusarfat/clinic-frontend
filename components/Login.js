'use client';
import { useState } from 'react';
import { api, setToken } from '@/lib/api';
import { useAction } from '@/lib/hooks';
import { Card, Notice } from './ui';

const DEMO = ['patient', 'reception', 'doctor', 'doctor2', 'lab', 'pathologist', 'admin'];

export default function Login({ onSignedIn }) {
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '', dob: '' });
  const { busy, message, run } = useAction();
  const field = (key, label, type = 'text') => (
    <label>{label}
      <input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );
  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      const { email, password } = form;
      const { token } = await api(register ? '/auth/register' : '/auth/login', { body: register ? form : { email, password } });
      setToken(token);
      await onSignedIn();
    });
  };
  return (
    <div className="narrow">
      <Card title={register ? 'Create a patient account' : 'Sign in'}>
        <form onSubmit={submit}>
          {register && <>{field('fullName', 'Full name')}{field('phone', 'Phone (digits only)', 'tel')}{field('dob', 'Date of birth', 'date')}</>}
          {field('email', 'Email', 'email')}
          {field('password', register ? 'Password (8+ characters)' : 'Password', 'password')}
          <button disabled={busy}>{busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        <Notice message={message} />
        <button className="link" onClick={() => setRegister(!register)}>
          {register ? 'I already have an account' : 'New patient? Register'}
        </button>
      </Card>
      {!register && (
        <Card title="Demo accounts">
          <p className="muted">Password for all: Demo@12345</p>
          <div className="row">
            {DEMO.map((u) => (
              <button key={u} className="secondary" onClick={() => setForm({ ...form, email: `${u}@demo.test`, password: 'Demo@12345' })}>{u}</button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
