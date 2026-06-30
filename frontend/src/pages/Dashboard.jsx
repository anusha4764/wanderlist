import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWishlist } from '../api/wishlist';
import { MapPin, Heart, CheckCircle, TrendingUp, ArrowRight } from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWishlist().then(r => { setItems(r.data); setLoading(false); });
  }, []);

  const total    = items.length;
  const visited  = items.filter(i => i.visited).length;
  const high     = items.filter(i => i.priority === 'High').length;
  const countries = [...new Set(items.map(i => i.country))].length;

  const stats = [
    { icon: '🌍', label: 'Total Destinations', value: total, color: '#6366f1' },
    { icon: '✅', label: 'Places Visited',      value: visited, color: '#14b8a6' },
    { icon: '🔥', label: 'High Priority',       value: high,    color: '#f59e0b' },
    { icon: '🗺️', label: 'Countries',           value: countries, color: '#f43f5e' },
  ];

  const recent = items.slice(0, 4);

  return (
    <div className="dashboard">
      <div className="dash-hero">
        <div>
          <h1>Hey, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="dash-sub">Your world is waiting. Where to next?</p>
        </div>
        <Link to="/wishlist" className="dash-cta">
          Add Destination <ArrowRight size={16} />
        </Link>
      </div>

      <div className="stat-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{'--accent-c': s.color}}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{loading ? '—' : s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {recent.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h2>Recent Additions</h2>
            <Link to="/wishlist">See all →</Link>
          </div>
          <div className="recent-grid">
            {recent.map(item => (
              <div key={item._id} className="recent-card">
                <div className="recent-top">
                  <span className={`priority-dot ${item.priority.toLowerCase()}`} />
                  <span className="category-tag">{item.category}</span>
                  {item.visited && <span className="visited-badge">✅ Visited</span>}
                </div>
                <h3>{item.title}</h3>
                <p className="location-line">
                  <MapPin size={13} /> {item.city}, {item.country}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="empty-dash">
          <div className="empty-globe">🌐</div>
          <h2>Your adventure starts here</h2>
          <p>Add your first dream destination to get started.</p>
          <Link to="/wishlist" className="dash-cta">Add Your First Place</Link>
        </div>
      )}
    </div>
  );
}