import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, DollarSign, TrendingUp, Star, CheckCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './TrekDetails.css';

const TrekDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [trek, setTrek] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Booking state
  const [bookingDate, setBookingDate] = useState('');
  const [people, setPeople] = useState(1);
  const [bookingStatus, setBookingStatus] = useState(null); // null, 'loading', 'success', 'error'
  
  // Review state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchTrekDetails = async () => {
      try {
        const [trekRes, reviewsRes, itinerariesRes] = await Promise.all([
          api.get(`/treks/public/${id}`),
          api.get(`/treks/${id}/reviews`).catch(() => ({ data: [] })),
          api.get(`/treks/${id}/itineraries`).catch(() => ({ data: [] }))
        ]);
        
        setTrek(trekRes.data.data);
        setReviews(reviewsRes.data.data);
        setItineraries(itinerariesRes.data.data);
      } catch (error) {
        console.error("Error fetching trek details:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTrekDetails();
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    
    setBookingStatus('loading');
    
    try {
      // Khalti Simulation
      const confirmKhalti = window.confirm(`Proceed to pay Rs. ${trek.price * people * 130} (approx) with Khalti?`);
      if (!confirmKhalti) {
        setBookingStatus(null);
        return;
      }

      // Mock Khalti SDK Response
      const paymentData = {
        payment_method: 'Khalti',
        transaction_id: 'KHL-' + Math.random().toString(36).substr(2, 9).toUpperCase()
      };

      await api.post('/bookings', {
        trek_id: trek.id,
        booking_date: bookingDate,
        number_of_people: people,
        total_price: trek.price * people,
        payment_status: 'paid',
        payment_method: paymentData.payment_method,
        transaction_id: paymentData.transaction_id,
        status: 'confirmed'
      });

      setBookingStatus('success');
      setBookingDate('');
      setPeople(1);
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      console.error("Booking error:", error);
      setBookingStatus('error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        trek_id: trek.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      // In a real app, we might want to fetch all reviews again or just add the new one
      setReviews([res.data.data, ...reviews]);
      setReviewForm({ rating: 5, comment: '' });
      alert("Review submitted successfully!");
    } catch (error) {
      console.error("Error submitting review:", error);
      alert(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="loading-spinner container page-container">Loading trek details...</div>;
  if (!trek) return <div className="container page-container">Trek not found.</div>;

  const imageUrl = trek.image_url || `https://source.unsplash.com/random/1200x600/?mountain,trekking&sig=${trek.id}`;

  return (
    <div className="trek-details-page animate-fade-in">
      {/* Hero Banner */}
      <div className="trek-hero">
        <img src={imageUrl} alt={trek.title} className="trek-hero-image" />
        <div className="trek-hero-overlay"></div>
        <div className="container trek-hero-content">
          {trek.difficulty && (
            <span className={`difficulty-badge-large diff-${trek.difficulty}`}>
              {trek.difficulty}
            </span>
          )}
          <h1 className="trek-detail-title">{trek.title}</h1>
          <div className="trek-quick-info">
            {trek.location && <span><MapPin size={18} /> {trek.location}</span>}
            {trek.duration_days && <span><Clock size={18} /> {trek.duration_days} Days</span>}
            {trek.price && <span><DollarSign size={18} /> ${trek.price}</span>}
          </div>
        </div>
      </div>

      <div className="container trek-content-grid">
        {/* Main Content Area */}
        <div className="trek-main-content">
          <section className="detail-section glass-panel">
            <h2>Overview</h2>
            <p className="trek-full-description">
              {trek.description || "No description available for this trek."}
            </p>
            
            <div className="trek-stats-grid">
              {trek.max_altitude && (
                <div className="stat-box">
                  <TrendingUp size={24} className="stat-icon" />
                  <div className="stat-info">
                    <span className="stat-label">Max Altitude</span>
                    <span className="stat-value">{trek.max_altitude}m</span>
                  </div>
                </div>
              )}
              {/* Add more stats if available */}
            </div>
          </section>

          {/* Itinerary Section */}
          {itineraries.length > 0 && (
            <section className="detail-section glass-panel">
              <h2>Itinerary</h2>
              <div className="itinerary-list">
                {itineraries.map((day) => (
                  <div key={day.id} className="itinerary-item">
                    <div className="day-badge">Day {day.day_number}</div>
                    <div className="itinerary-content">
                      <h3>{day.title}</h3>
                      <p>{day.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Guides Section */}
          {trek.guides && trek.guides.length > 0 && (
            <section className="detail-section glass-panel">
              <h2>Expert Guides</h2>
              <div className="guides-display-grid">
                {trek.guides.map(guide => (
                  <div key={guide.id} className="guide-display-card card">
                    <div className="guide-avatar-sm">
                      {guide.profile_image_url ? (
                        <img src={guide.profile_image_url} alt={guide.name} />
                      ) : (
                        <span>{guide.name?.charAt(0)}</span>
                      )}
                    </div>
                    <div className="guide-details-sm">
                      <h4>{guide.name}</h4>
                      <p>{guide.experience_years} Years Experience</p>
                      <div className="guide-languages">
                        <small>{guide.languages_spoken}</small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Vehicles Section */}
          {trek.vehicles && trek.vehicles.length > 0 && (
            <section className="detail-section glass-panel">
              <h2>Transportation</h2>
              <div className="vehicles-display-grid">
                {trek.vehicles.map(vehicle => (
                  <div key={vehicle.id} className="vehicle-display-item card">
                    <div className="vehicle-icon-wrapper">
                      <TrendingUp size={20} />
                    </div>
                    <div className="vehicle-info-sm">
                      <h4>{vehicle.type}</h4>
                      <p>Capacity: {vehicle.capacity} People</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews Section */}
          <section className="detail-section glass-panel">
            <h2>Reviews ({reviews.length})</h2>
            
            {user ? (
              <div className="add-review-section card">
                <h3>Write a Review</h3>
                <form onSubmit={handleReviewSubmit}>
                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <div className="rating-input">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`star-btn ${star <= reviewForm.rating ? 'active' : ''}`}
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        >
                          <Star size={24} fill={star <= reviewForm.rating ? "#f59e0b" : "none"} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Share your experience..."
                      required
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            ) : (
              <p className="login-prompt">Please <Link to="/login">login</Link> to write a review.</p>
            )}

            {reviews.length > 0 ? (
              <div className="reviews-list">
                {reviews.map((review) => (
                  <div key={review.id} className="review-card">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <div className="reviewer-avatar">
                          {/* Placeholder avatar */}
                          U
                        </div>
                        <span className="reviewer-name">User #{review.user_id}</span>
                      </div>
                      <div className="review-rating">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={16} 
                            fill={i < review.rating ? "#f59e0b" : "none"} 
                            color={i < review.rating ? "#f59e0b" : "#cbd5e1"} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="review-comment">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-reviews">No reviews yet for this trek.</p>
            )}
          </section>
        </div>

        {/* Sidebar / Booking Area */}
        <div className="trek-sidebar">
          <div className="booking-card card">
            <div className="booking-price">
              <span className="price-value">${trek.price}</span>
              <span className="price-label">per person</span>
            </div>
            
            <form onSubmit={handleBooking} className="booking-form">
              <div className="form-group">
                <label className="form-label">Booking Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  required 
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Number of People</label>
                <input 
                  type="number" 
                  className="form-control" 
                  min="1" 
                  max="20"
                  required 
                  value={people}
                  onChange={(e) => setPeople(parseInt(e.target.value))}
                />
              </div>
              
              <div className="total-price-calc">
                <span>Total:</span>
                <span className="total-value">${(trek.price * people).toFixed(2)}</span>
              </div>

              {trek.vehicles?.length > 0 && (
                <div className="capacity-info-sidebar">
                  <small className="text-muted">
                    Total Transport Capacity: {trek.vehicles.reduce((acc, v) => acc + v.capacity, 0)} people
                  </small>
                </div>
              )}
              
              <button 
                type="submit" 
                className="btn btn-primary w-100 btn-lg"
                disabled={bookingStatus === 'loading'}
              >
                {bookingStatus === 'loading' ? 'Processing...' : 'Book Now'}
              </button>
              
              {!user && (
                <p className="login-prompt">
                  Please <Link to="/login">login</Link> to book this trek.
                </p>
              )}
              
              {bookingStatus === 'success' && (
                <div className="booking-success-msg">
                  <CheckCircle size={20} />
                  Booking successful! View it in your dashboard.
                </div>
              )}
              
              {bookingStatus === 'error' && (
                <div className="booking-error-msg">
                  Failed to create booking. Please try again.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrekDetails;

// Detailed trek information and booking integration
