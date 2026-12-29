// 'use client';
// import { useState } from 'react';
// import { api, setToken } from '@/lib/api';
// import { useAction } from '@/lib/hooks';
// import { Card, Notice } from './ui';

// const DEMO = ['patient', 'reception', 'doctor', 'doctor2', 'lab', 'pathologist', 'admin'];

// export default function Login({ onSignedIn }) {
//   const [register, setRegister] = useState(false);
//   const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '', dob: '' });
//   const { busy, message, run } = useAction();
//   const field = (key, label, type = 'text') => (
//     <label>{label}
//       <input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
//     </label>
//   );
//   const submit = (e) => {
//     e.preventDefault();
//     run(async () => {
//       const { email, password } = form;
//       const { token } = await api(register ? '/auth/register' : '/auth/login', { body: register ? form : { email, password } });
//       setToken(token);
//       await onSignedIn();
//     });
//   };
//   return (
//     <div className="narrow">
//       <Card title={register ? 'Create a patient account' : 'Sign in'}>
//         <form onSubmit={submit}>
//           {register && <>{field('fullName', 'Full name')}{field('phone', 'Phone (digits only)', 'tel')}{field('dob', 'Date of birth', 'date')}</>}
//           {field('email', 'Email', 'email')}
//           {field('password', register ? 'Password (8+ characters)' : 'Password', 'password')}
//           <button disabled={busy}>{busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}</button>
//         </form>
//         <Notice message={message} />
//         <button className="link" onClick={() => setRegister(!register)}>
//           {register ? 'I already have an account' : 'New patient? Register'}
//         </button>
//       </Card>
//       {!register && (
//         <Card title="Demo accounts">
//           <p className="muted">Password for all: Demo@12345</p>
//           <div className="row">
//             {DEMO.map((u) => (
//               <button key={u} className="secondary" onClick={() => setForm({ ...form, email: `${u}@demo.test`, password: 'Demo@12345' })}>{u}</button>
//             ))}
//           </div>
//         </Card>
//       )}
//     </div>
//   );
// }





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
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="field-input"
        type={type}
        required
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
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
    <div className="narrow auth-shell">
      <div className="auth-glow" aria-hidden="true" />
      <Card title={register ? 'Create a patient account' : 'Sign in'}>
        <div className="auth-card-inner">
          <div className="auth-heading">
            <span className="auth-badge">{register ? 'New patient' : 'Welcome back'}</span>
            <h1 className="auth-title">{register ? 'Create a patient account' : 'Sign in'}</h1>
            <p className="auth-subtitle">
              {register ? 'Join the care portal in a few quick steps.' : 'Access your care dashboard securely.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {register && (
              <div className="auth-grid">
                {field('fullName', 'Full name')}
                {field('phone', 'Phone (digits only)', 'tel')}
                {field('dob', 'Date of birth', 'date')}
              </div>
            )}
            {field('email', 'Email', 'email')}
            {field('password', register ? 'Password (8+ characters)' : 'Password', 'password')}
            <button className="auth-submit" disabled={busy}>
              {busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <Notice message={message} />

          <button type="button" className="link auth-switch" onClick={() => setRegister(!register)}>
            {register ? 'I already have an account' : 'New patient? Register'}
          </button>
        </div>
      </Card>

      {!register && (
        <Card title="Demo accounts">
          <div className="demo-panel">
            <p className="muted demo-hint">Password for all: <code>Demo@12345</code></p>
            <div className="row demo-grid">
              {DEMO.map((u) => (
                <button
                  key={u}
                  className="secondary demo-chip"
                  onClick={() => setForm({ ...form, email: `${u}@demo.test`, password: 'Demo@12345' })}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      <style jsx>{`
        .auth-shell {
          position: relative;
          padding: 32px 16px 48px;
          isolation: isolate;
        }
        .auth-glow {
          position: absolute;
          inset: -80px -40px auto -40px;
          height: 260px;
          background:
            radial-gradient(60% 60% at 50% 40%, rgba(99, 102, 241, 0.28), transparent 70%),
            radial-gradient(40% 40% at 80% 20%, rgba(14, 165, 233, 0.22), transparent 70%);
          filter: blur(8px);
          z-index: -1;
          pointer-events: none;
        }
        .auth-card-inner {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .auth-heading {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .auth-badge {
          align-self: flex-start;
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
        .auth-title {
          margin: 0;
          font-size: 24px;
          line-height: 1.2;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #0f172a;
        }
        .auth-subtitle {
          margin: 0;
          font-size: 14px;
          color: #64748b;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .auth-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        :global(.field) {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        :global(.field-label) {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: #475569;
        }
        :global(.field-input) {
          width: 100%;
          padding: 11px 13px;
          font-size: 14px;
          color: #0f172a;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          outline: none;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
        }
        :global(.field-input:hover) {
          border-color: #cbd5e1;
        }
        :global(.field-input:focus) {
          background: #ffffff;
          border-color: #6366f1;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15);
        }
        :global(.auth-submit) {
          margin-top: 4px;
          padding: 12px 16px;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.01em;
          color: #ffffff;
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 55%, #0ea5e9 100%);
          border: none;
          border-radius: 12px;
          cursor: pointer;
          box-shadow: 0 10px 22px -10px rgba(79, 70, 229, 0.65);
          transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
        }
        :global(.auth-submit:hover:not(:disabled)) {
          transform: translateY(-1px);
          box-shadow: 0 14px 26px -10px rgba(79, 70, 229, 0.75);
          filter: saturate(1.05);
        }
        :global(.auth-submit:active:not(:disabled)) {
          transform: translateY(0);
        }
        :global(.auth-submit:disabled) {
          opacity: 0.65;
          cursor: not-allowed;
          filter: grayscale(0.15);
        }
        :global(.auth-switch) {
          align-self: center;
          font-size: 13px;
          font-weight: 600;
          color: #4f46e5;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: 8px;
          transition: background 0.15s ease;
        }
        :global(.auth-switch:hover) {
          background: rgba(99, 102, 241, 0.08);
        }
        .demo-panel {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .demo-hint {
          margin: 0;
          font-size: 13px;
        }
        .demo-hint code {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12px;
          padding: 2px 6px;
          border-radius: 6px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          color: #334155;
        }
        .demo-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        :global(.demo-chip) {
          padding: 7px 13px;
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        :global(.demo-chip:hover) {
          color: #4f46e5;
          border-color: rgba(99, 102, 241, 0.45);
          background: rgba(99, 102, 241, 0.06);
          transform: translateY(-1px);
          box-shadow: 0 6px 14px -8px rgba(79, 70, 229, 0.5);
        }
        @media (max-width: 560px) {
          .auth-grid {
            grid-template-columns: 1fr;
          }
          .auth-title {
            font-size: 21px;
          }
        }
      `}</style>
    </div>
  );
}