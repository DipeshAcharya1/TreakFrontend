import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Calendar, Map, CheckCircle, Clock, XCircle } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [myTreks, setMyTreks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Profile edit state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileData, setProfileData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // If admin, redirect to admin dashboard
  if (isAdmin) {
    return <Navigate to="/admin" />;
  }

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [bookingsRes, treksRes] = await Promise.all([
          api.get('/bookings'),
          api.get('/treks')
        ]);
        setBookings(bookingsRes.data.data);
        setMyTreks(treksRes.data.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, []);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'confirmed': return <CheckCircle className="status-icon confirmed" size={18} />;
      case 'cancelled': return <XCircle className="status-icon cancelled" size={18} />;
      default: return <Clock className="status-icon pending" size={18} />;
    }
  };

  const cancelBooking = async (id) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        await api.put(`/bookings/${id}/cancel`);
        setBookings(bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
      } catch (error) {
        console.error("Error cancelling booking:", error);
        alert("Failed to cancel booking.");
      }
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      await api.put('/profile', profileData);
      alert("Profile updated successfully!");
      setIsProfileModalOpen(false);
      window.location.reload(); 
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(error.response?.data?.message || "Failed to update profile");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handlePayment = async (bookingId) => {
    try {
      const booking = bookings.find(b => b.id === bookingId);
      const confirmKhalti = window.confirm(`Pay Rs. ${booking.total_price * 130} with Khalti?`);
      if (!confirmKhalti) return;

      const paymentData = {
        payment_method: 'Khalti',
        transaction_id: 'KHL-' + Math.random().toString(36).substr(2, 9).toUpperCase()
      };
      const response = await api.post(`/bookings/${bookingId}/pay`, paymentData);
      
      // Update local state
      setBookings(bookings.map(b => b.id === bookingId ? { 
        ...b, 
        payment_status: 'paid', 
        status: 'confirmed' 
      } : b));
      
      alert("Payment successful! Your booking is now confirmed.");
    } catch (error) {
      console.error("Payment error:", error);
      alert("Payment failed. Please try again.");
    }
  };

  if (loading) return <div className="loading-spinner container page-container">Loading dashboard...</div>;

  return (
    <div className="dashboard-page page-container container animate-fade-in">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name.split(' ')[0]}!</h1>
        <p>Manage your bookings and profile</p>
      </div>
      
      <div className="dashboard-grid">
        <div className="dashboard-sidebar">
          <div className="profile-card card">
            <div className="profile-avatar">
              {user?.name.charAt(0)}
            </div>
            <h3>{user?.name}</h3>
            <p className="text-muted">{user?.email}</p>
            <div className="profile-stats">
              <div className="stat">
                <span className="stat-num">{bookings.length}</span>
                <span className="stat-text">Bookings</span>
              </div>
              <div className="stat">
                <span className="stat-num">{myTreks.length}</span>
                <span className="stat-text">My Treks</span>
              </div>
            </div>
            <button onClick={() => setIsProfileModalOpen(true)} className="btn btn-secondary btn-sm w-100 mt-3">Edit Profile</button>
          </div>
        </div>
        
        <div className="dashboard-main">
          <div className="section-title">
            <h2>Your Bookings</h2>
          </div>
          
          {bookings.length > 0 ? (
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking.id} className="booking-card-item card">
                  <div className="booking-info">
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                      <h3>{booking.trek?.title || `Trek #${booking.trek_id}`}</h3>
                      <span className={`badge ${booking.payment_status === 'paid' ? 'badge-success' : 'badge-warning'}`} style={{fontSize: '0.75rem'}}>
                        {booking.payment_status === 'paid' ? 'Paid' : 'Payment Pending'}
                      </span>
                    </div>
                    <div className="booking-meta">
                      <span><Calendar size={16} /> {new Date(booking.booking_date).toLocaleDateString()}</span>
                      <span><Map size={16} /> {booking.number_of_people} {booking.number_of_people === 1 ? 'Person' : 'People'}</span>
                    </div>
                    {booking.trek?.guides?.length > 0 && (
                      <div className="booking-assigned-info">
                        <small className="text-muted">Guides: {booking.trek.guides.map(g => g.name).join(', ')}</small>
                      </div>
                    )}
                    {booking.trek?.vehicles?.length > 0 && (
                      <div className="booking-assigned-info">
                        <small className="text-muted">Transport: {booking.trek.vehicles.map(v => v.type).join(', ')}</small>
                      </div>
                    )}
                  </div>
                  
                  <div className="booking-actions">
                    <div className={`booking-status status-${booking.status}`}>
                      {getStatusIcon(booking.status)}
                      <span>{booking.status}</span>
                    </div>
                    
                    <div className="booking-price-tag">
                      ${booking.total_price}
                    </div>
                    
                    <div style={{display: 'flex', gap: '0.5rem'}}>
                      {booking.payment_status === 'pending' && booking.status !== 'cancelled' && (
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => handlePayment(booking.id)}
                        >
                          Pay Now
                        </button>
                      )}
                      
                      {booking.status === 'pending' && (
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => cancelBooking(booking.id)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state card">
              <Map size={48} className="empty-icon" />
              <h3>No bookings yet</h3>
              <p>You haven't booked any treks yet. Ready for an adventure?</p>
              <a href="/treks" className="btn btn-primary mt-3">Explore Treks</a>
            </div>
          )}

          <div className="section-title mt-5">
            <h2>Your Created Treks</h2>
          </div>
          
          {myTreks.length > 0 ? (
            <div className="bookings-list">
              {myTreks.map(trek => (
                <div key={trek.id} className="booking-card-item card">
                  <div className="booking-info">
                    <h3>{trek.title}</h3>
                    <div className="booking-meta">
                      <span><Map size={16} /> {trek.location}</span>
                      <span><Clock size={16} /> {trek.duration_days} Days</span>
                    </div>
                  </div>
                  <div className="booking-actions">
                    <div className="booking-price-tag">
                      ${trek.price}
                    </div>
                    <a href={`/treks/${trek.id}`} className="btn btn-secondary btn-sm">View Details</a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state card">
              <Map size={48} className="empty-icon" />
              <h3>No treks created</h3>
              <p>You haven't created any treks yet. Want to host an adventure?</p>
              <button className="btn btn-primary mt-3" onClick={() => alert("Trek creation for users coming soon! Use the admin panel for now.")}>Create a Trek</button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Edit Modal */}
      {isProfileModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{maxWidth: '400px', width: '90%'}}>
            <div className="modal-header">
              <h2>Edit Profile</h2>
              <button onClick={() => setIsProfileModalOpen(false)} className="close-btn">&times;</button>
            </div>
            <form onSubmit={handleProfileUpdate}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={profileData.name} 
                  onChange={e => setProfileData({...profileData, name: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input 
                  type="email" 
                  className="form-control" 
                  required 
                  value={profileData.email} 
                  onChange={e => setProfileData({...profileData, email: e.target.value})} 
                />
              </div>
              <div className="form-actions" style={{justifyContent: 'flex-end', marginTop: '1.5rem'}}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsProfileModalOpen(false)} style={{marginRight: '0.5rem'}}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={updatingProfile}>
                  {updatingProfile ? 'Updating...' : 'Update Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
