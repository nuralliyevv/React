import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CircleHelp } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function AuthPage({ signup = false }) {
  const { login, signup: register, firebaseEnabled } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (signup) {
      if (
        form.password.length < 8 ||
        !/[0-9]/.test(form.password) ||
        !/[!@#$%^&*(),.?":{}|<>_\-]/.test(form.password)
      ) {
        setError(
          'Password must have at least 8 characters, one number, and one special character.',
        );
        return;
      }
      if (form.password !== form.confirm) {
        setError('Passwords do not match.');
        return;
      }
    }
    setBusy(true);
    try {
      signup
        ? await register(form.name, form.email, form.password)
        : await login(form.email, form.password);
      navigate('/dashboard');
    } catch (e) {
      setError(
        e.message === 'Firebase: Error (auth/invalid-credential).'
          ? 'Incorrect email or password.'
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-wrap">
      <div className="auth-aside">
        <div className="eyebrow">URBAN GARDEN</div>
        <h2>{signup ? 'Make room\nfor something\nto grow.' : 'Your garden\nmissed you.'}</h2>
        <p>
          {signup
            ? 'Create an account to save your beds, plantings, and favorite plants.'
            : 'Log in to keep tending your garden.'}
        </p>
        <div className="auth-plant">🌱</div>
        <span className="auth-aside-foot">Small steps, a bigger harvest.</span>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <Link to="/" className="back-link">
          <ArrowLeft size={15} /> Home
        </Link>
        <div className="eyebrow">{signup ? 'A NEW GARDEN' : 'WELCOME BACK'}</div>
        <h1>{signup ? 'Create account' : 'Log in to your garden'}</h1>
        <p className="muted">
          {signup ? 'A few details, then you can start planting.' : 'Enter your account details.'}
        </p>
        {signup && (
          <label>
            Your name
            <input
              required
              name="name"
              value={form.name}
              onChange={update}
              placeholder="For example, Alex"
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input
            required
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            required
            name="password"
            type="password"
            value={form.password}
            onChange={update}
            placeholder={signup ? 'At least 8 characters' : 'Your password'}
            autoComplete={signup ? 'new-password' : 'current-password'}
          />
        </label>
        {signup && (
          <label>
            Confirm password
            <input
              required
              name="confirm"
              type="password"
              value={form.confirm}
              onChange={update}
              placeholder="Enter your password again"
              autoComplete="new-password"
            />
          </label>
        )}
        {error && <div className="form-error">{error}</div>}
        <button className="button button-wide" disabled={busy}>
          {busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'} <ArrowRight size={16} />
        </button>
        <p className="auth-switch">
          {signup ? 'Already have an account?' : 'New here?'}{' '}
          <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create account'}</Link>
        </p>
        {!firebaseEnabled && (
          <div className="demo-note">
            <CircleHelp size={14} /> Demo mode: your account is saved in this browser. Connect
            Firebase for real authentication.
          </div>
        )}
      </form>
    </div>
  );
}

export default AuthPage;
