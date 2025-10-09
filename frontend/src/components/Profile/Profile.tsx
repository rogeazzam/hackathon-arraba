import React from 'react';
import './Profile.css';

const Profile: React.FC = () => {
  return (
    <div className="profile-container">
      <h2>Jane Doe - Plumber</h2>
      <div className="profile-details">
        <p>⭐ 4.8 | Verified</p>
        <p>Available Now</p>
        <p>Contact: jane.doe@email.com</p>
      </div>
      <div className="profile-reviews">
        <h3>Reviews</h3>
        <ul>
          <li>"Quick and professional!" - Alex</li>
          <li>"Solved my issue in no time." - Sam</li>
        </ul>
      </div>
    </div>
  );
};

export default Profile;
