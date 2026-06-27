import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  function toNiceAuthErrorMessage(err) {
    const msg = (err?.message ?? '').toLowerCase();
    if (msg.includes('rate limit')) {
      return (
        'Email rate limit exceeded in Supabase. Please wait a few minutes and try again, ' +
        'or disable "Email confirmations" in Supabase Auth settings while testing.'
      );
    }
    return err?.message ?? 'Signup failed';
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      if (signUpError) throw signUpError;

      const user = data.user;
      if (user) {
        // Save user profile data (requires `profiles` table; schema file added in repo).
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: user.id,
          email: user.email,
          full_name: fullName,
          updated_at: new Date().toISOString(),
        });
        if (profileError) {
          // Don't block signup if profile table isn't set up yet.
          // The auth user is already created at this point.
          console.warn('profiles upsert failed:', profileError.message);
        }
      }

      setInfo('Account created. You can now login.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(toNiceAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-center">
      <div className="card auth-card">
        <div className="auth-title">Create account</div>
        <div className="auth-sub">Start building your upGradRole profile</div>

        <form className="auth-form" onSubmit={onSubmit}>
          <label className="auth-label">
            Full name
            <input
              className="auth-input"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              required
              autoComplete="name"
            />
          </label>

          <label className="auth-label">
            Email
            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </label>

          <label className="auth-label">
            Password
            <input
              className="auth-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              required
              autoComplete="new-password"
              minLength={6}
            />
          </label>

          {error ? <div className="auth-error">{error}</div> : null}
          {info ? <div className="auth-info">{info}</div> : null}

          <button className="auth-btn" type="submit" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}

