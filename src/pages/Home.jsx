import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Map, Compass, Star } from 'lucide-react';
import api from '../services/api';
import TrekCard from '../components/TrekCard';
import './Home.css';

const Home = () => {
  const [featuredTreks, setFeaturedTreks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTreks = async () => {
      try {
        const response = await api.get('/treks');
        // Just take the first 3 for featured section
        setFeaturedTreks(response.data.slice(0, 3));
      } catch (error) {
        console.error("Error fetching featured treks:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTreks();
  }, []);

  return (
    <div className="home-page animate-fade-in">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-title">Discover the Extraordinary</h1>
          <p className="hero-subtitle">
            Embark on unforgettable journeys across the world's most breathtaking landscapes with our expert-guided treks.
          </p>
          <div className="hero-actions">
            <Link to="/treks" className="btn btn-primary btn-lg">
              Explore Treks <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section container">
        <div className="features-grid">
          <div className="feature-card card">
            <Map className="feature-icon" size={40} />
            <h3>Curated Routes</h3>
            <p>Hand-picked trails that offer the best scenic views and authentic experiences.</p>
          </div>
          <div className="feature-card card">
            <Compass className="feature-icon" size={40} />
            <h3>Expert Guides</h3>
            <p>Trek safely with our certified and experienced local guides.</p>
          </div>
          <div className="feature-card card">
            <Star className="feature-icon" size={40} />
            <h3>Top Rated</h3>
            <p>Consistently rated 5 stars by thousands of happy adventurers worldwide.</p>
          </div>
        </div>
      </section>

      {/* Featured Treks Section */}
      <section className="featured-treks-section container">
        <div className="section-header">
          <h2>Featured Treks</h2>
          <Link to="/treks" className="view-all-link">
            View All <ArrowRight size={16} />
          </Link>
        </div>
        
        {loading ? (
          <div className="loading-spinner">Loading amazing treks...</div>
        ) : (
          <div className="treks-grid">
            {featuredTreks.length > 0 ? (
              featuredTreks.map(trek => (
                <TrekCard key={trek.id} trek={trek} />
              ))
            ) : (
              <p>No featured treks available at the moment.</p>
            )}
          </div>
        )}
      </section>
      
      {/* Call to Action Section */}
      <section className="cta-section">
        <div className="container cta-content glass-panel">
          <h2>Ready for your next adventure?</h2>
          <p>Join thousands of trekkers and create memories that will last a lifetime.</p>
          <Link to="/register" className="btn btn-primary">Join Treak Today</Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
