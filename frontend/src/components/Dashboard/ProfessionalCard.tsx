import React, { useState, useEffect } from 'react';
import './ProfessionalCard.css';
import { useAuth } from '@/modules/auth/AuthContext';

export interface Professional {
  id: number;
  fullName: string;
  description: string;
  type: string;
  available: boolean;
  userId: number;
  email: string;
}


const ProfessionalCard: React.FC<{ professional: Professional }> = ({ professional }) => {
  const [bookingStatus, setBookingStatus] = useState<'idle'|'loading'|'success'|'error'>('idle');
  const [message, setMessage] = useState('');
  const [booked, setBooked] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    const checkBooked = async () => {
      if (!token) return;
      try {
        const res = await fetch('/api/bookings/customer', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) {
            return;
        }
        const bookings = await res.json();
        // Check if any booking matches this professional
        const found = bookings.some((b: any) => b.professionalName === professional.fullName);
        setBooked(found);
      } catch {
        // ignore error
      }
    };
    checkBooked();
  }, [token, professional.id]);

  const handleBook = async () => {
    setBookingStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          professionalId: professional.id,
          date: new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error('Booking failed');
      setBookingStatus('success');
      setMessage('Booking request sent!');
      setBooked(true);
    } catch {
      setBookingStatus('error');
      setMessage('Could not book. Try again.');
    }
  };

  return (
    <div className="professional-card">
      <h3>{professional.fullName}</h3>
      <p className="type">{professional.type}</p>
      <p>{professional.description}</p>
      <p>Email: <a href={`mailto:${professional.email}`}>{professional.email}</a></p>
      <p className={professional.available ? 'available' : 'unavailable'}>
        {professional.available ? 'Available Now' : 'Unavailable'}
      </p>
      {professional.available && !booked && (
        <button className="book-btn" onClick={handleBook} disabled={bookingStatus==='loading'}>
          {bookingStatus==='loading' ? 'Booking...' : 'Book Now'}
        </button>
      )}
      {professional.available && booked && (
        <button className="book-btn" disabled style={{background: '#eaffea', color: '#2e7d32', cursor: 'not-allowed'}}>
          Booked
        </button>
      )}
      {message && <div className={`booking-message ${bookingStatus}`}>{message}</div>}
    </div>
  );
};

export default ProfessionalCard;
