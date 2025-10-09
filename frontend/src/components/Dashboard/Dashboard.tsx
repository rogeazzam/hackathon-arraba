import React, { useEffect, useState } from 'react';
import '@/App.css';
import './Dashboard.css';
import ProfessionalCard from './ProfessionalCard';
import type { Professional } from './ProfessionalCard';
import Chat from '../Chat/Chat';
import Navbar from '../Navbar/Navbar';
import { useAuth } from '@/modules/auth/AuthContext';

const Dashboard: React.FC = () => {
    const [professionals, setProfessionals] = useState<Professional[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();
    const [showChatPopup, setShowChatPopup] = useState(false);

    useEffect(() => {
        // Show popup only for first-time users
        const hasSeenChatPopup = localStorage.getItem('hasSeenChatPopup');
        if (!hasSeenChatPopup) {
            setShowChatPopup(true);
        }
    }, []);
    useEffect(() => {
        const fetchProfessionals = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetch('/api/professionals');
                if (!res.ok) throw new Error('Failed to fetch professionals');
                const data = await res.json();
                setProfessionals(data);
                console.log(data)
            } catch (err: any) {
                setError(err.message || 'Error fetching professionals');
            } finally {
                setLoading(false);
            }
        };
        // if (role === 'PROFESSIONAL') {
            // console.log(res)
            // const res2 = await fetch('/api/professionals/profile', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({ fullName: fullname, description, type: profession })
            // });
        // }
        fetchProfessionals();
    }, []);

    return (
        <>
            <Navbar />
            <div className="dashboard-container">
                {/* Friendly popup for first-time users */}
                {showChatPopup && (
                    <div className="dashboard-chat-popup" style={{
                        position: 'fixed',
                        bottom: '70px',
                        right: '32px',
                        background: 'rgba(255,255,255,0.97)',
                        border: '1px solid #e0e0e0',
                        borderRadius: '12px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                        padding: '1.1rem 1.5rem',
                        zIndex: 1000,
                        maxWidth: '320px',
                        fontSize: '1rem',
                        color: '#333',
                        animation: 'fadeIn 0.7s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.7rem',
                    }}>
                        <span role="img" aria-label="lightbulb" style={{fontSize: '1.5rem'}}>💡</span>
                        <span>
                            <strong>Need a quick fix or advice?</strong><br />
                            Try our <b>AI Assistant</b> for instant DIY help, tips, and answers.<br />
                            <button
                                style={{marginTop: '0.7rem', background: '#007bff', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.4rem 0.9rem', cursor: 'pointer', fontWeight: 500}}
                                onClick={() => {
                                    setShowChatPopup(false);
                                    localStorage.setItem('hasSeenChatPopup', 'true');
                                }}
                            >Got it!</button>
                        </span>
                    </div>
                )}
                <header className="dashboard-header">
                    <h1>Your Personal Dashboard</h1>
                    <p>
                      Welcome! Here you can manage your account, book trusted professionals, and discover community-powered solutions. Everything is designed to make your life easier—whether you need a pro or want to learn from others.
                    </p>
                    <div style={{marginTop: '1.5rem', color: '#555', fontSize: '1.05rem'}}>
                      <strong>What you can do here:</strong>
                      <ul style={{textAlign: 'left', maxWidth: 600, margin: '1rem auto', paddingLeft: 20}}>
                        <li>Browse and book available specialists for your needs.</li>
                        <li>See your bookings and manage appointments.</li>
                        <li>Explore community fixes and share your own tips.</li>
                        <li>Get instant help from our AI Assistant.</li>
                      </ul>
                    </div>
                </header>
                <section className="dashboard-specialists">
                    <h2>🔎 Find a Specialist</h2>
                    <p style={{color: '#555', marginBottom: '1rem'}}>Browse top-rated professionals and book instantly if available:</p>
                    {loading && <p>Loading specialists...</p>}
                    {error && <p className="error">{error}</p>}
                    <div className="specialists-list">
                        {!loading && !error && professionals.length === 0 && (
                            <p>No specialists found.</p>
                        )}

                        {professionals.map((prof) => (
                            <ProfessionalCard key={prof.id} professional={prof} />
                        ))}
                    </div>
                </section>
                <section className="dashboard-actions">
                    <h2>⚡ Quick Actions</h2>
                    <ul>
                        <li>View your profile and bookings</li>
                        <li>Upload a fix to help others</li>
                        <li>Browse community solutions</li>
                        <li>Chat with the AI Assistant</li>
                    </ul>
                </section>
                <div style={{marginTop: '2.5rem', textAlign: 'center', color: '#888', fontSize: '1.05rem'}}>
                  <strong>Tip:</strong> You can always return here to manage everything in one place.
                </div>
                <div className="chat-fab">
                    <button className="chat-icon">Chatbot</button>
                    <div className="popup-chat">
                        <Chat />
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
