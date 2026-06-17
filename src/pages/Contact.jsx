import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import './Contact.css';

const Contact = () => {
  const [formStatus, setFormStatus] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormStatus('sending');
    setTimeout(() => {
      setFormStatus('success');
    }, 1500);
  };

  return (
    <div className="contact-page animate-fade-in">
      <div className="container page-container">
        <div className="contact-grid">
          <div className="contact-info">
            <h1>Get in Touch</h1>
            <p>Have questions about a trek? Our team is here to help you plan your next adventure.</p>
            
            <div className="contact-methods mt-4">
              <div className="contact-method card">
                <Mail className="method-icon" />
                <div>
                  <h3>Email Us</h3>
                  <p>hello@treak.com</p>
                </div>
              </div>
              <div className="contact-method card">
                <Phone className="method-icon" />
                <div>
                  <h3>Call Us</h3>
                  <p>+1 (555) 000-0000</p>
                </div>
              </div>
              <div className="contact-method card">
                <MapPin className="method-icon" />
                <div>
                  <h3>Visit Us</h3>
                  <p>123 Mountain View, Nepal</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-container card glass-panel">
            {formStatus === 'success' ? (
              <div className="success-message text-center">
                <h2>Message Sent!</h2>
                <p>Thank you for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={() => setFormStatus(null)} className="btn btn-primary mt-3">Send Another Message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" required placeholder="John Doe" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-control" required placeholder="john@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input type="text" className="form-control" required placeholder="Question about Annapurna Trek" />
                </div>
                <div className="form-group">
                  <label className="form-label">Your Message</label>
                  <textarea className="form-control" rows="5" required placeholder="How can we help?"></textarea>
                </div>
                <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={formStatus === 'sending'}>
                  {formStatus === 'sending' ? 'Sending...' : (
                    <>
                      <Send size={18} className="mr-2" /> Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
