import React from 'react';
import './TradespeopleList.css';

const TradespeopleList: React.FC = () => {
  return (
    <div className="tradespeople-list-container">
      <h2>All Tradespeople</h2>
      <div className="filters">
        <select>
          <option>All</option>
          <option>Carpenters</option>
          <option>Plumbers</option>
          <option>Electricians</option>
          <option>Metalworkers</option>
        </select>
        <input type="text" placeholder="Search by name or skill..." />
      </div>
      <div className="tradespeople-list">
        {/* Example card */}
        <div className="tradesperson-card">
          <h3>John Smith - Carpenter</h3>
          <p>⭐ 4.7 | Available Tomorrow</p>
        </div>
      </div>
    </div>
  );
};

export default TradespeopleList;
