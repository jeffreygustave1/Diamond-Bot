import { FormEvent, useState } from 'react';
import { authClient } from '../lib/auth-client';

type Props = { onClose: () => void };

export function AuthDialog({ onClose }: Props) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-up');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = mode === 'sign-up'
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || 'We could not complete that request.');
        return;
      }
      onClose();
    } catch {
      setError('The account service could not be reached. Check that the Diamond Bot API is running.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="auth-close" type="button" onClick={onClose} aria-label="Close">×</button>
        <img className="auth-diamond" src="/diamond.gif" alt="" />
        <div className="eyebrow">YOUR DIAMOND BOT ACCOUNT</div>
        <h2 id="auth-title">{mode === 'sign-up' ? 'Create your account' : 'Welcome back'}</h2>
        <p>{mode === 'sign-up' ? 'One account for all your communities.' : 'Sign in to continue to your communities.'}</p>
        <form onSubmit={submit}>
          {mode === 'sign-up' && <label>Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="Your display name" /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
          <label>Password<input type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={12} maxLength={128} placeholder="At least 12 characters" /></label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'} <span>→</span></button>
        </form>
        <div className="auth-switch">{mode === 'sign-up' ? 'Already have an account?' : 'New to Diamond Bot?'} <button type="button" onClick={() => { setError(''); setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up'); }}> {mode === 'sign-up' ? 'Sign in' : 'Create an account'}</button></div>
        <small className="auth-footnote">Use a unique password. Email verification and password-reset email delivery will be connected before public launch.</small>
      </section>
    </div>
  );
}
