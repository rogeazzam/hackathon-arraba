import React from 'react';
import './Home.css';

const Home: React.FC = () => {
  return (
    <div className="home-container">
      <header className="home-header">
        <h1>Welcome to HandyHub</h1>
        <p>
          Need help with a home repair or project? Discover, rate, and connect with trusted local professionals—carpenters, plumbers, electricians, and more. Or learn from community-shared solutions and fix it yourself!
        </p>
        <input type="text" className="search-bar" placeholder="🔍 Search for a service or professional..." />
        <div style={{marginTop: '1.5rem', color: '#555', fontSize: '1.05rem'}}>
          <strong>How it works:</strong> <br />
          <ul style={{textAlign: 'left', maxWidth: 600, margin: '1rem auto', paddingLeft: 20}}>
            <li>Find skilled tradespeople with verified profiles and community reviews.</li>
            <li>Check real-time availability and book instantly if needed.</li>
            <li>Get AI-powered help for quick fixes—sometimes you don’t need a pro!</li>
            <li>Share your own successful solutions to help others.</li>
          </ul>
        </div>
      </header>
      <section className="featured-tradespeople">
        <h2>⭐ Featured Tradespeople</h2>
        <p style={{color: '#555', marginBottom: '1rem'}}>Professionals highly rated by your neighbors and available now:</p>
        <div className="tradespeople-list">
          {/* Example card */}
          <div className="tradesperson-card">
            <h3>Jane Doe <span style={{fontWeight:400, color:'#888'}}>- Plumber</span></h3>
            <p>⭐ 4.8 | <span style={{color:'#2e7d32'}}>Available Now</span></p>
            <p style={{color:'#444'}}>"Quick, reliable, and friendly!"</p>
          </div>
          <div className="tradesperson-card">
            <h3>John Smith <span style={{fontWeight:400, color:'#888'}}>- Electrician</span></h3>
            <p>⭐ 4.9 | <span style={{color:'#2e7d32'}}>Available Now</span></p>
            <p style={{color:'#444'}}>"Solved my issue in no time."</p>
          </div>
        </div>
      </section>
      <section className="community-highlights">
        <h2>💡 Community Highlights</h2>
        <p>
          <strong>Learn from others:</strong> Browse real fixes and tips shared by residents. Our AI Assistant recommends the best solutions for your problem—save time and money!
        </p>
        <ul style={{textAlign: 'left', maxWidth: 600, margin: '1rem auto', paddingLeft: 20}}>
          <li>"How I fixed a leaky faucet with a $2 part"</li>
          <li>"DIY: Unclogging a drain in 10 minutes"</li>
          <li>"Best way to patch a wall hole"</li>
        </ul>
      </section>
    </div>
  );
};

export default Home;
