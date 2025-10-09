// src/modules/customer/CustomerProfile.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';

const CustomerProfile: React.FC = () => {
    const { token } = useAuth();
    const [profile, setProfile] = useState<any>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        // console.log('Token in CustomerProfile:', token);
        // fetch('/api/customers/me', {
        //     headers: token ? { Authorization: token } : {}
        // })
        //     .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch profile'))
        //     .then(setProfile)
        //     .catch(() => setError('Could not load profile'));
    }, [token]);

    if (error) return <div>{error}</div>;
    if (!profile) return <div>Loading...</div>;

    return (
        <div>
            <h2>Customer Profile</h2>
            <p>Name: {profile.fullName}</p>
            <p>Email: {profile.email}</p>
            {/* Add more fields as needed */}
        </div>
    );
};

export default CustomerProfile;