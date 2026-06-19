import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Users, Map, Calendar as CalendarIcon, Activity, Edit2, Trash2, Plus } from 'lucide-react';
import Modal from '../components/Modal';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({ users: 0, treks: 0, bookings: 0 });
  const [users, setUsers] = useState([]);
  const [treks, setTreks] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [guides, setGuides] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isTrekModalOpen, setIsTrekModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  
  // Form States
  const [editingTrek, setEditingTrek] = useState(null);
  const [trekFormData, setTrekFormData] = useState({
    title: '', description: '', location: '', price: '', difficulty: 'easy', duration_days: '', max_altitude: '', image_url: '',
    guide_ids: [], vehicle_ids: []
  });

  const [editingUser, setEditingUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    name: '', email: '', role: 'user'
  });

  const [guideFormData, setGuideFormData] = useState({
    name: '', experience_years: '', bio: '', contact_number: '', profile_image_url: '', languages_spoken: ''
  });

  const [vehicleFormData, setVehicleFormData] = useState({
    type: '', capacity: '', plate_number: '', driver_name: '', driver_contact: ''
  });

  if (!isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  const fetchAdminData = async () => {
    try {
      const [usersRes, treksRes, bookingsRes, guidesRes, vehiclesRes, reviewsRes] = await Promise.all([
        api.get('/users'),
        api.get('/treks'),
        api.get('/admin/bookings'),
        api.get('/guides'),
        api.get('/vehicles'),
        api.get('/admin/reviews')
      ]);
      
      setUsers(usersRes.data.data);
      setTreks(treksRes.data.data);
      setBookings(bookingsRes.data.data);
      setGuides(guidesRes.data.data);
      setVehicles(vehiclesRes.data.data);
      setReviews(reviewsRes.data.data);
      
      setStats({
        users: usersRes.data.data.length,
        treks: treksRes.data.data.length,
        bookings: bookingsRes.data.data.length
      });
    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Trek CRUD Methods
  const openTrekModal = (trek = null) => {
    if (trek) {
      setEditingTrek(trek);
      setTrekFormData({
        title: trek.title || '',
        description: trek.description || '',
        location: trek.location || '',
        price: trek.price || '',
        difficulty: trek.difficulty || 'easy',
        duration_days: trek.duration_days || '',
        max_altitude: trek.max_altitude || '',
        image_url: trek.image_url || '',
        guide_ids: trek.guides ? trek.guides.map(g => g.id) : [],
        vehicle_ids: trek.vehicles ? trek.vehicles.map(v => v.id) : []
      });
    } else {
      setEditingTrek(null);
      setTrekFormData({
        title: '', description: '', location: '', price: '', difficulty: 'easy', duration_days: '', max_altitude: '', image_url: '',
        guide_ids: [], vehicle_ids: []
      });
    }
    setIsTrekModalOpen(true);
  };

  const handleTrekSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTrek) {
        await api.put(`/treks/${editingTrek.id}`, trekFormData);
      } else {
        await api.post('/treks', trekFormData);
      }
      setIsTrekModalOpen(false);
      fetchAdminData();
    } catch (error) {
      console.error("Error saving trek:", error);
      alert("Failed to save trek");
    }
  };

  const deleteTrek = async (id) => {
    if (window.confirm("Are you sure you want to delete this trek?")) {
      try {
        await api.delete(`/treks/${id}`);
        fetchAdminData();
      } catch (error) {
        console.error("Error deleting trek:", error);
        alert("Failed to delete trek");
      }
    }
  };

  // User CRUD Methods
  const openUserModal = (user) => {
    setEditingUser(user);
    setUserFormData({
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'user'
    });
    setIsUserModalOpen(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/users/${editingUser.id}`, userFormData);
      setIsUserModalOpen(false);
      fetchAdminData();
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Failed to update user");
    }
  };

  const deleteUser = async (id) => {
    if (user.id === id) {
      alert("You cannot delete yourself.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await api.delete(`/users/${id}`);
        fetchAdminData();
      } catch (error) {
        console.error("Error deleting user:", error);
        alert("Failed to delete user");
      }
    }
  };

  // Booking management
  const updateBookingStatus = async (id, status) => {
    try {
      await api.put(`/admin/bookings/${id}/status`, { status });
      fetchAdminData();
    } catch (error) {
      console.error("Error updating booking status:", error);
      alert("Failed to update status");
    }
  };

  // Guide CRUD
  const openGuideModal = () => {
    setGuideFormData({ name: '', experience_years: '', bio: '', contact_number: '', profile_image_url: '', languages_spoken: '' });
    setIsGuideModalOpen(true);
  };

  const handleGuideSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/guides', guideFormData);
      setIsGuideModalOpen(false);
      fetchAdminData();
    } catch (error) {
      alert("Failed to add guide");
    }
  };

  const deleteGuide = async (id) => {
    if (window.confirm("Delete this guide?")) {
      await api.delete(`/guides/${id}`);
      fetchAdminData();
    }
  };

  // Vehicle CRUD
  const openVehicleModal = () => {
    setVehicleFormData({ type: '', capacity: '', plate_number: '', driver_name: '', driver_contact: '' });
    setIsVehicleModalOpen(true);
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/vehicles', vehicleFormData);
      setIsVehicleModalOpen(false);
      fetchAdminData();
    } catch (error) {
      alert("Failed to add vehicle");
    }
  };

  const deleteVehicle = async (id) => {
    if (window.confirm("Delete this vehicle?")) {
      await api.delete(`/vehicles/${id}`);
      fetchAdminData();
    }
  };

  // Review moderation
  const deleteReview = async (id) => {
    if (window.confirm("Are you sure you want to delete this review? This action cannot be undone.")) {
      try {
        await api.delete(`/admin/reviews/${id}`);
        fetchAdminData();
      } catch (error) {
        console.error("Error deleting review:", error);
        alert("Failed to delete review");
      }
    }
  };

  if (loading) return <div className="loading-spinner container page-container">Loading admin dashboard...</div>;

  return (
    <div className="admin-dashboard page-container container animate-fade-in">
      <div className="dashboard-header">
        <h1>Admin Control Panel</h1>
        <p>Manage the Treak platform</p>
      </div>
      
      {/* Stats Cards */}
      <div className="admin-stats-grid">
        <div className="stat-card card">
          <div className="stat-icon-wrapper users">
            <Users size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.users}</span>
            <span className="stat-label">Total Users</span>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon-wrapper treks">
            <Map size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.treks}</span>
            <span className="stat-label">Active Treks</span>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon-wrapper bookings">
            <CalendarIcon size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.bookings}</span>
            <span className="stat-label">Total Bookings</span>
          </div>
        </div>
      </div>
      
      {/* Admin Tabs */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button 
          className={`tab-btn ${activeTab === 'treks' ? 'active' : ''}`}
          onClick={() => setActiveTab('treks')}
        >
          Treks
        </button>
        <button 
          className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          Bookings
        </button>
        <button 
          className={`tab-btn ${activeTab === 'guides' ? 'active' : ''}`}
          onClick={() => setActiveTab('guides')}
        >
          Guides
        </button>
        <button 
          className={`tab-btn ${activeTab === 'vehicles' ? 'active' : ''}`}
          onClick={() => setActiveTab('vehicles')}
        >
          Vehicles
        </button>
        <button 
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Reviews
        </button>
      </div>
      
      {/* Tab Content */}
      <div className="tab-content card">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="activity-feed">
              <h3><Activity size={20} className="mr-2" /> Recent Activity</h3>
              <div className="activity-list mt-4">
                {bookings.slice(0, 5).map(b => (
                  <div key={b.id} className="activity-item" style={{display: 'flex', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid #eee'}}>
                    <div className={`status-dot ${b.status}`} style={{width: '10px', height: '10px', borderRadius: '50%', backgroundColor: b.status === 'confirmed' ? '#10b981' : b.status === 'cancelled' ? '#ef4444' : '#f59e0b', marginTop: '5px'}}></div>
                    <div>
                      <p><strong>{b.user?.name}</strong> booked <strong>{b.trek?.title}</strong></p>
                      <small className="text-muted">{new Date(b.created_at).toLocaleString()}</small>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && <p className="text-muted mt-3">No recent bookings found.</p>}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'users' && (
          <div className="users-tab">
            <div className="tab-header">
              <h3>Manage Users</h3>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge ${u.role}`}>{u.role}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button onClick={() => openUserModal(u)} className="btn-icon text-primary"><Edit2 size={18} /></button>
                          <button onClick={() => deleteUser(u.id)} className="btn-icon text-danger" disabled={u.id === user.id}><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {activeTab === 'treks' && (
          <div className="treks-tab">
            <div className="tab-header">
              <h3>Manage Treks</h3>
              <button onClick={() => openTrekModal()} className="btn btn-primary btn-sm"><Plus size={16} /> Add New Trek</button>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Guides</th>
                    <th>Vehicles</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {treks.map(t => (
                    <tr key={t.id}>
                      <td>#{t.id}</td>
                      <td>{t.title}</td>
                      <td>{t.location || 'N/A'}</td>
                      <td>${t.price}</td>
                      <td>{t.guides?.length || 0}</td>
                      <td>{t.vehicles?.length || 0}</td>
                      <td>
                        <div className="action-buttons">
                          <button onClick={() => openTrekModal(t)} className="btn-icon text-primary"><Edit2 size={18} /></button>
                          <button onClick={() => deleteTrek(t.id)} className="btn-icon text-danger"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="bookings-tab">
            <div className="tab-header">
              <h3>Manage All Bookings</h3>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Trek</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id}>
                      <td>#{b.id}</td>
                      <td>
                        <div className="user-contact-info">
                          <strong>{b.user?.name}</strong>
                          <div className="text-muted small">{b.user?.email}</div>
                          {b.user?.phone && <div className="text-muted small">{b.user?.phone}</div>}
                        </div>
                      </td>
                      <td>{b.trek?.title}</td>
                      <td>{new Date(b.booking_date).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${b.payment_status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                          {b.payment_status || 'pending'}
                        </span>
                      </td>
                      <td>
                        <span className={`role-badge ${b.status}`}>{b.status}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <select 
                            className="btn btn-secondary btn-sm"
                            value={b.status}
                            onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirm</option>
                            <option value="cancelled">Cancel</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'guides' && (
          <div className="guides-tab">
            <div className="tab-header">
              <h3>Manage Guides</h3>
              <button onClick={openGuideModal} className="btn btn-primary btn-sm"><Plus size={16} /> Add Guide</button>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Experience</th>
                    <th>Languages</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {guides.map(g => (
                    <tr key={g.id}>
                      <td>{g.name}</td>
                      <td>{g.experience_years} Years</td>
                      <td>{g.languages_spoken}</td>
                      <td>
                        <span className="badge badge-info">{g.treks?.length || 0} Treks</span>
                      </td>
                      <td>
                        <button onClick={() => deleteGuide(g.id)} className="btn-icon text-danger"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'vehicles' && (
          <div className="vehicles-tab">
            <div className="tab-header">
              <h3>Manage Vehicles</h3>
              <button onClick={openVehicleModal} className="btn btn-primary btn-sm"><Plus size={16} /> Add Vehicle</button>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Capacity</th>
                    <th>Plate #</th>
                    <th>Driver</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(v => (
                    <tr key={v.id}>
                      <td>{v.type}</td>
                      <td>{v.capacity} Pax</td>
                      <td>{v.plate_number}</td>
                      <td>{v.driver_name}</td>
                      <td>
                        <span className="badge badge-info">{v.treks?.length || 0} Treks</span>
                      </td>
                      <td>
                        <button onClick={() => deleteVehicle(v.id)} className="btn-icon text-danger"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'reviews' && (
          <div className="reviews-tab">
            <div className="tab-header">
              <h3>Manage Reviews</h3>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Trek</th>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(r => (
                    <tr key={r.id}>
                      <td>{r.user?.name}</td>
                      <td>{r.trek?.title}</td>
                      <td>{r.rating}/5</td>
                      <td>
                        <div style={{maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}} title={r.comment}>
                          {r.comment}
                        </div>
                      </td>
                      <td>{new Date(r.created_at).toLocaleDateString()}</td>
                      <td>
                        <button onClick={() => deleteReview(r.id)} className="btn-icon text-danger"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                  {reviews.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">No reviews found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Trek Modal */}
      <Modal isOpen={isTrekModalOpen} onClose={() => setIsTrekModalOpen(false)} title={editingTrek ? 'Edit Trek' : 'Add New Trek'}>
        <form onSubmit={handleTrekSubmit}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input type="text" className="form-control" required value={trekFormData.title} onChange={e => setTrekFormData({...trekFormData, title: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input type="text" className="form-control" value={trekFormData.location} onChange={e => setTrekFormData({...trekFormData, location: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Image URL</label>
            <input type="text" className="form-control" placeholder="https://example.com/image.jpg" value={trekFormData.image_url} onChange={e => setTrekFormData({...trekFormData, image_url: e.target.value})} />
          </div>
          <div style={{display: 'flex', gap: '1rem'}}>
            <div className="form-group" style={{flex: 1}}>
              <label className="form-label">Price ($)</label>
              <input type="number" step="0.01" className="form-control" required value={trekFormData.price} onChange={e => setTrekFormData({...trekFormData, price: e.target.value})} />
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label className="form-label">Duration (Days)</label>
              <input type="number" className="form-control" value={trekFormData.duration_days} onChange={e => setTrekFormData({...trekFormData, duration_days: e.target.value})} />
            </div>
          </div>
          <div style={{display: 'flex', gap: '1rem'}}>
            <div className="form-group" style={{flex: 1}}>
              <label className="form-label">Difficulty</label>
              <select className="form-control" value={trekFormData.difficulty} onChange={e => setTrekFormData({...trekFormData, difficulty: e.target.value})}>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="difficult">Difficult</option>
              </select>
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label className="form-label">Max Altitude (m)</label>
              <input type="number" className="form-control" value={trekFormData.max_altitude} onChange={e => setTrekFormData({...trekFormData, max_altitude: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows="3" value={trekFormData.description} onChange={e => setTrekFormData({...trekFormData, description: e.target.value})}></textarea>
          </div>

          <div style={{display: 'flex', gap: '1rem'}}>
            <div className="form-group" style={{flex: 1}}>
              <label className="form-label">Assign Guides</label>
              <div className="checkbox-list card" style={{maxHeight: '100px', overflowY: 'auto', padding: '0.5rem'}}>
                {guides.map(g => (
                  <label key={g.id} style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.9rem'}}>
                    <input 
                      type="checkbox" 
                      checked={trekFormData.guide_ids.includes(g.id)}
                      onChange={e => {
                        const ids = e.target.checked 
                          ? [...trekFormData.guide_ids, g.id]
                          : trekFormData.guide_ids.filter(id => id !== g.id);
                        setTrekFormData({...trekFormData, guide_ids: ids});
                      }}
                    /> {g.name}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group" style={{flex: 1}}>
              <label className="form-label">Assign Vehicles</label>
              <div className="checkbox-list card" style={{maxHeight: '100px', overflowY: 'auto', padding: '0.5rem'}}>
                {vehicles.map(v => (
                  <label key={v.id} style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.9rem'}}>
                    <input 
                      type="checkbox" 
                      checked={trekFormData.vehicle_ids.includes(v.id)}
                      onChange={e => {
                        const ids = e.target.checked 
                          ? [...trekFormData.vehicle_ids, v.id]
                          : trekFormData.vehicle_ids.filter(id => id !== v.id);
                        setTrekFormData({...trekFormData, vehicle_ids: ids});
                      }}
                    /> {v.type} ({v.plate_number})
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsTrekModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Trek</button>
          </div>
        </form>
      </Modal>

      {/* User Modal */}
      <Modal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} title="Edit User">
        <form onSubmit={handleUserSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input type="text" className="form-control" required value={userFormData.name} onChange={e => setUserFormData({...userFormData, name: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" required value={userFormData.email} onChange={e => setUserFormData({...userFormData, email: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-control" value={userFormData.role} onChange={e => setUserFormData({...userFormData, role: e.target.value})} disabled={editingUser?.id === user.id}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            {editingUser?.id === user.id && <small className="text-muted">You cannot change your own role.</small>}
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsUserModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Update User</button>
          </div>
        </form>
      </Modal>

      {/* Guide Modal */}
      <Modal isOpen={isGuideModalOpen} onClose={() => setIsGuideModalOpen(false)} title="Add New Guide">
        <form onSubmit={handleGuideSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input type="text" className="form-control" required value={guideFormData.name} onChange={e => setGuideFormData({...guideFormData, name: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Experience (Years)</label>
            <input type="number" className="form-control" value={guideFormData.experience_years} onChange={e => setGuideFormData({...guideFormData, experience_years: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Languages Spoken</label>
            <input type="text" className="form-control" value={guideFormData.languages_spoken} onChange={e => setGuideFormData({...guideFormData, languages_spoken: e.target.value})} />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsGuideModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Guide</button>
          </div>
        </form>
      </Modal>

      {/* Vehicle Modal */}
      <Modal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} title="Add New Vehicle">
        <form onSubmit={handleVehicleSubmit}>
          <div className="form-group">
            <label className="form-label">Vehicle Type</label>
            <input type="text" className="form-control" required value={vehicleFormData.type} onChange={e => setVehicleFormData({...vehicleFormData, type: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Capacity</label>
            <input type="number" className="form-control" required value={vehicleFormData.capacity} onChange={e => setVehicleFormData({...vehicleFormData, capacity: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Plate Number</label>
            <input type="text" className="form-control" required value={vehicleFormData.plate_number} onChange={e => setVehicleFormData({...vehicleFormData, plate_number: e.target.value})} />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsVehicleModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Vehicle</button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default AdminDashboard;

// Admin dashboard for trek and booking management
