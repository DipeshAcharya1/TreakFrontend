import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, DollarSign, TrendingUp } from 'lucide-react';
import './TrekCard.css';

const TrekCard = ({ trek }) => {
  // Use a placeholder image if not provided
  const imageUrl = trek.image_url || `https://source.unsplash.com/random/800x600/?mountain,trekking&sig=${trek.id}`;
  
  return (
    <div className="card trek-card">
      <div className="trek-card-image">
        <img src={imageUrl} alt={trek.title} />
        {trek.difficulty && (
          <span className={`difficulty-badge diff-${trek.difficulty}`}>
            {trek.difficulty}
          </span>
        )}
      </div>
      
      <div className="trek-card-content">
        <h3 className="trek-title">{trek.title}</h3>
        
        <div className="trek-details-grid">
          {trek.location && (
            <div className="trek-detail-item">
              <MapPin size={16} />
              <span>{trek.location}</span>
            </div>
          )}
          {trek.duration_days && (
            <div className="trek-detail-item">
              <Clock size={16} />
              <span>{trek.duration_days} Days</span>
            </div>
          )}
          {trek.price && (
            <div className="trek-detail-item">
              <DollarSign size={16} />
              <span>${trek.price}</span>
            </div>
          )}
          {trek.max_altitude && (
            <div className="trek-detail-item">
              <TrendingUp size={16} />
              <span>{trek.max_altitude}m</span>
            </div>
          )}
        </div>
        
        <p className="trek-description">
          {trek.description?.substring(0, 100)}...
        </p>
        
        <div className="trek-card-footer">
          <Link to={`/treks/${trek.id}`} className="btn btn-primary w-100">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TrekCard;
