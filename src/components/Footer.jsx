import React from 'react';
import { Mountain, Mail, MessageCircle, Globe } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="footer-brand">
          <div className="footer-logo">
            <Mountain size={32} />
            <span>Treak</span>
          </div>
          <p className="footer-desc">
            Discover the world's most breathtaking trails. Book your next adventure with expert guides.
          </p>
        </div>
        
        <div className="footer-links">
          <div className="footer-column">
            <h4>Explore</h4>
            <ul>
              <li><a href="/treks">All Treks</a></li>
              <li><a href="#">Popular Routes</a></li>
              <li><a href="#">Guides</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h4>Company</h4>
            <ul>
              <li><a href="#">About Us</a></li>
              <li><a href="#">Contact</a></li>
              <li><a href="#">Terms & Privacy</a></li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom container">
        <p>&copy; {new Date().getFullYear()} Treak. All rights reserved.</p>
        <div className="social-links">
          <a href="#"><Globe size={20} /></a>
          <a href="#"><MessageCircle size={20} /></a>
          <a href="#"><Mail size={20} /></a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

// Footer component with links and social media
