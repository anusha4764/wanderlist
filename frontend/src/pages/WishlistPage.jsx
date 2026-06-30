import { useState, useEffect } from 'react';
import { getWishlist, createWishlist, updateWishlist, deleteWishlist } from '../api/wishlist';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, MapPin, Star, CheckCircle, X, Search } from 'lucide-react';
import './WishlistPage.css';

const CATEGORIES = ['Beach', 'Mountain', 'City', 'Desert', 'Forest', 'Cultural', 'Adventure', 'Other'];
const PRIORITIES  = ['Low', 'Medium', 'High'];
const CAT_EMOJIS  = { Beach:'🏖️', Mountain:'🏔️', City:'🌆', Desert:'🏜️', Forest:'🌲', Cultural:'🏛️', Adventure:'🧗', Other:'🌐' };

const EMPTY_FORM = { title:'', country:'', city:'', description:'', category:'Beach', priority:'Medium', coverImage:'', notes:'', visited:false, coordinates:{ lat:'', lng:'' } };

export default function WishlistPage() {
  const [items,    setItems]   = useState([]);
  const [loading,  setLoading] = useState(true);
  const [modal,    setModal]   = useState(false);
  const [editing,  setEditing] = useState(null);
  const [form,     setForm]    = useState(EMPTY_FORM);
  const [saving,   setSaving]  = useState(false);
  const [search,   setSearch]  = useState('');
  const [filter,   setFilter]  = useState('All');
  const [deleteId, setDeleteId]= useState(null);

  const load = () => {
    setLoading(true);
    getWishlist()
      .then(r => setItems(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditing(null); setModal(true); };
  const openEdit = (item) => {
    setForm({ ...item, coordinates: { lat: item.coordinates?.lat || '', lng: item.coordinates?.lng || '' } });
    setEditing(item._id);
    setModal(true);
  };
  const closeModal = () => { setModal(false); setEditing(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form,
      coordinates: { lat: parseFloat(form.coordinates.lat) || undefined, lng: parseFloat(form.coordinates.lng) || undefined }
    };
    try {
      if (editing) {
        const r = await updateWishlist(editing, payload);
        setItems(prev => prev.map(i => i._id === editing ? r.data : i));
        toast.success('Updated! ✏️');
      } else {
        const r = await createWishlist(payload);
        setItems(prev => [r.data, ...prev]);
        toast.success('Added to wishlist! 🌍');
      }
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteWishlist(deleteId);
      setItems(prev => prev.filter(i => i._id !== deleteId));
      toast.success('Removed from wishlist');
    } catch { toast.error('Delete failed'); }
    setDeleteId(null);
  };

  const filtered = items.filter(i => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) ||
                        i.country.toLowerCase().includes(search.toLowerCase()) ||
                        i.city.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || i.category === filter ||
                        (filter === 'Visited' && i.visited) ||
                        (filter === 'Unvisited' && !i.visited) ||
                        filter === i.priority;
    return matchSearch && matchFilter;
  });

  return (
    <div className="wishlist-page">
      {/* Hero Banner */}
      <div className="wishlist-hero">
        <div className="wishlist-hero-inner">
          <div className="hero-text">
            <h1>My Travel <span className="gradient-text">Wishlist</span></h1>
            <p>Every dream destination, beautifully organized</p>
          </div>
          <button className="add-btn" onClick={openAdd}>
            <Plus size={20} /> Add Destination
          </button>
        </div>
        <div className="hero-orbs">
          <div className="horb h1" />
          <div className="horb h2" />
          <div className="horb h3" />
        </div>
      </div>

      {/* Filters + Search */}
      <div className="wishlist-controls">
        <div className="search-box">
          <Search size={16} />
          <input placeholder="Search destinations..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-chips">
          {['All', ...CATEGORIES, 'Visited', 'Unvisited', 'High'].map(f => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="wl-loading">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-card" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="wl-empty">
          <span>🗺️</span>
          <h3>{items.length === 0 ? 'No destinations yet' : 'No results found'}</h3>
          <p>{items.length === 0 ? 'Click "Add Destination" to start your wishlist' : 'Try adjusting your search or filter'}</p>
        </div>
      ) : (
        <div className="wl-grid">
          {filtered.map(item => (
            <div key={item._id} className={`wl-card ${item.visited ? 'wl-card--visited' : ''}`}>
              {item.coverImage ? (
                <div className="wl-card-img" style={{backgroundImage:`url(${item.coverImage})`}}>
                  <div className="wl-card-overlay" />
                  <span className="cat-emoji">{CAT_EMOJIS[item.category]}</span>
                </div>
              ) : (
                <div className="wl-card-img wl-card-img--placeholder">
                  <span className="cat-emoji big">{CAT_EMOJIS[item.category]}</span>
                </div>
              )}

              <div className="wl-card-body">
                <div className="wl-card-meta">
                  <span className={`priority-badge priority-${item.priority.toLowerCase()}`}>{item.priority}</span>
                  <span className="category-tag">{item.category}</span>
                  {item.visited && <span className="visited-tag">✅ Visited</span>}
                </div>

                <h3 className="wl-card-title">{item.title}</h3>
                <p className="wl-card-loc"><MapPin size={13} /> {item.city}, {item.country}</p>

                {item.description && <p className="wl-card-desc">{item.description}</p>}

                <div className="wl-card-actions">
                  <button className="wl-btn wl-btn--edit" onClick={() => openEdit(item)}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button className="wl-btn wl-btn--delete" onClick={() => setDeleteId(item._id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ color: "#ffffff" }}>{editing ? 'Edit Destination' : 'Add New Destination'}</h2>
              <button className="modal-close" onClick={closeModal}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Destination Title *</label>
                  <input placeholder="e.g. Santorini Sunrise" value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
              </div>
              <div className="form-row two-col">
                <div className="form-group">
                  <label>Country *</label>
                  <input placeholder="e.g. Greece" value={form.country}
                    onChange={e => setForm({...form, country: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>City *</label>
                  <input placeholder="e.g. Santorini" value={form.city}
                    onChange={e => setForm({...form, city: e.target.value})} required />
                </div>
              </div>
              <div className="form-row two-col">
                <div className="form-group">
                  <label>Category</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} placeholder="Why do you want to go here?"
                  value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Cover Image URL</label>
                <input placeholder="https://..." value={form.coverImage}
                  onChange={e => setForm({...form, coverImage: e.target.value})} />
              </div>
              <div className="form-row two-col">
                <div className="form-group">
                  <label>Latitude (for map)</label>
                  <input type="number" step="any" placeholder="e.g. 36.3932"
                    value={form.coordinates.lat}
                    onChange={e => setForm({...form, coordinates:{...form.coordinates, lat: e.target.value}})} />
                </div>
                <div className="form-group">
                  <label>Longitude (for map)</label>
                  <input type="number" step="any" placeholder="e.g. 25.4615"
                    value={form.coordinates.lng}
                    onChange={e => setForm({...form, coordinates:{...form.coordinates, lng: e.target.value}})} />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea rows={2} placeholder="Best time to visit, packing tips, etc."
                  value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
              </div>
              <label className="checkbox-row">
                <input type="checkbox" checked={form.visited}
                  onChange={e => setForm({...form, visited: e.target.checked})} />
                <span>I've already visited this place ✅</span>
              </label>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add to Wishlist 🌍'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal modal--sm" onClick={e => e.stopPropagation()}>
            <div style={{textAlign:'center',padding:'8px 0 24px'}}>
              <div style={{fontSize:'3rem',marginBottom:'12px'}}>🗑️</div>
              <h3 style={{marginBottom:'8px'}}>Remove destination?</h3>
              <p style={{color:'var(--muted2)',marginBottom:'24px'}}>This can't be undone.</p>
              <div style={{display:'flex',gap:'12px',justifyContent:'center'}}>
                <button className="btn-cancel" onClick={() => setDeleteId(null)}>Keep it</button>
                <button className="btn-save" style={{background:'var(--rose)'}} onClick={handleDelete}>
                  Yes, Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}