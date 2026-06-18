import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import api from '../services/api';
import TrekCard from '../components/TrekCard';
import './TrekList.css';

const TrekList = () => {
  const [treks, setTreks] = useState([]);
  const [filteredTreks, setFilteredTreks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  useEffect(() => {
    const fetchTreks = async () => {
      try {
        const response = await api.get('/treks/public');
        setTreks(response.data.data);
        setFilteredTreks(response.data.data);
      } catch (error) {
        console.error("Error fetching treks:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTreks();
  }, []);

  useEffect(() => {
    let result = treks;
    
    if (searchTerm) {
      result = result.filter(trek => 
        trek.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (trek.location && trek.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (filterDifficulty !== 'all') {
      result = result.filter(trek => trek.difficulty === filterDifficulty);
    }
    
    setFilteredTreks(result);
  }, [searchTerm, filterDifficulty, treks]);

  return (
    <div className="trek-list-page page-container animate-fade-in container">
      <div className="page-header">
        <h1>Explore All Treks</h1>
        <p className="page-subtitle">Find your perfect adventure from our curated list of amazing trails.</p>
      </div>

      <div className="filters-container glass-panel">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input 
            type="text" 
            placeholder="Search treks by name or location..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-box">
          <Filter className="filter-icon" size={20} />
          <select 
            value={filterDifficulty} 
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="difficult">Difficult</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">Loading treks...</div>
      ) : (
        <>
          <div className="results-count">
            Showing {filteredTreks.length} {filteredTreks.length === 1 ? 'trek' : 'treks'}
          </div>
          
          <div className="treks-grid">
            {filteredTreks.length > 0 ? (
              filteredTreks.map(trek => (
                <TrekCard key={trek.id} trek={trek} />
              ))
            ) : (
              <div className="no-results card">
                <h3>No treks found</h3>
                <p>Try adjusting your search or filters to find what you're looking for.</p>
                <button 
                  className="btn btn-secondary mt-3"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterDifficulty('all');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default TrekList;

// Trek listing with filters and search functionality
