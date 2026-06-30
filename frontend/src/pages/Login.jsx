import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login, verifyPin } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function Login() {
  const [step, setStep] = useState(1); // 1=credentials, 2=pin
  const [form, setForm] = useState({ email: '', password: '' });
  const [userId, setUserId] = useState('');
  const [pin, setPin] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const pinRefs = [useRef(), useRef(), useRef(), useRef()];
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handlePin = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...pin];
    next[i] = val;
    setPin(next);
    if (val && i < 3) pinRefs[i + 1].current.focus();
  };

  const handlePinKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !pin[i] && i > 0) pinRefs[i - 1].current.focus();
  };

  const handleStep1 = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await login(form);
      setUserId(data.userId);
      setStep(2);
      toast.success('Credentials verified! Enter your PIN');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    const pinStr = pin.join('');
    if (pinStr.length !== 4) return toast.error('Enter your 4-digit PIN');
    setLoading(true);
    try {
      const { data } = await verifyPin({ userId, pin: pinStr });
      loginUser(data.token, data);
      toast.success(`Welcome back, ${data.name}! 🌍`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect PIN');
      setPin(['', '', '', '']);
      pinRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">✈️</div>
          <h1>{step === 1 ? 'Welcome back' : 'Enter your PIN'}</h1>
          <p>{step === 1 ? 'Sign in to your wishlist' : 'Security verification — step 2 of 2'}</p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleStep1}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Your password" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <div style={{textAlign:'right', marginBottom:'16px'}}>
              <Link to="/forgot-password" className="forgot-link">
  Forgot password?
</Link>
            </div>
           <button className="auth-btn" type="submit" disabled={loading}>
  {loading ? 'Checking...' : 'Continue →'}
</button>
          </form>
        ) : (
          <form onSubmit={handleStep2}>
            <div className="form-group">
              <label style={{textAlign:'center',display:'block',marginBottom:'16px'}}>
                4-digit PIN
              </label>
              <div className="pin-inputs">
                {pin.map((d, i) => (
                  <input key={i} ref={pinRefs[i]} className="pin-input"
                    type="password" inputMode="numeric"
                    maxLength={1} value={d}
                    onChange={e => handlePin(i, e.target.value)}
                    onKeyDown={e => handlePinKeyDown(i, e)}
                    autoFocus={i === 0} />
                ))}
              </div>
            </div>
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Verifying...' : 'Unlock Dashboard 🔓'}
            </button>
            <button type="button"
              style={{width:'100%',background:'none',border:'none',color:'var(--muted2)',marginTop:12,cursor:'pointer',fontSize:'0.9rem'}}
              onClick={() => { setStep(1); setPin(['','','','']); }}>
              ← Back to credentials
            </button>
          </form>
        )}

        {step === 1 && (
          <div className="auth-link-row">
            No account? <Link to="/register">Register</Link>
          </div>
        )}
      </div>
    </div>
  );
}