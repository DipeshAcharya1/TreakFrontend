import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-page animate-fade-in">
      <div className="about-hero">
        <div className="container hero-content">
          <h1>Our Story</h1>
          <p>Connecting adventurers with the world's most breathtaking trails.</p>
        </div>
      </div>

      <div className="container section-padding">
        <div className="about-grid">
          <div className="about-text">
            <h2>The Treak Mission</h2>
            <p>
              Founded in 2024, Treak was born out of a passion for the great outdoors and a desire to make trekking accessible, safe, and sustainable. We believe that everyone should have the opportunity to experience the raw beauty of nature.
            </p>
            <p>
              Our platform bridges the gap between expert local guides and global explorers, ensuring that every journey is not just a trip, but a life-changing adventure.
            </p>
          </div>
          <div className="about-stats card glass-panel">
            <div className="stat-item">
              <h3>500+</h3>
              <p>Happy Trekkers</p>
            </div>
            <div className="stat-item">
              <h3>50+</h3>
              <p>Expert Guides</p>
            </div>
            <div className="stat-item">
              <h3>100+</h3>
              <p>Unique Trails</p>
            </div>
          </div>
        </div>

        <div className="values-section mt-5">
          <h2 className="text-center mb-4">Our Values</h2>
          <div className="values-grid">
            <div className="value-card card">
              <h3>Sustainability</h3>
              <p>We are committed to Leave No Trace principles and supporting local communities.</p>
            </div>
            <div className="value-card card">
              <h3>Safety</h3>
              <p>Your safety is our top priority. All our guides are certified and highly experienced.</p>
            </div>
            <div className="value-card card">
              <h3>Authenticity</h3>
              <p>We provide genuine experiences that connect you deeply with local cultures.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;

// About page with company information
