import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotPw } from '../api/auth';
import '../styles/auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPw({ email });
      setSent(true);
      toast.success('Reset link sent! Check your inbox');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">📧</div>
          <h1>Forgot Password</h1>
          <p>We'll send a reset link to your email</p>
        </div>

        {sent ? (
          <div style={{textAlign:'center',padding:'20px 0'}}>
            <div style={{fontSize:'3rem', marginBottom:'16px'}}>📬</div>
            <p style={{color:'var(--muted2)'}}>Check your inbox for the reset link. It expires in 30 minutes.</p>
            <Link to="/login" style={{color:'var(--primary2)',display:'block',marginTop:20,fontWeight:600}}>← Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" value={email}
                onChange={e => setEmail(e.target.value)} required />
            </div>
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <div className="auth-link-row"><Link to="/login">← Back to Login</Link></div>
          </form>
        )}
      </div>
    </div>
  );
}