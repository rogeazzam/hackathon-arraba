import React, { useState } from 'react';
import './SignIn.css';

const SignUp: React.FC = () => {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [fullname, setFullname] = useState('');
    const [description, setDescription] = useState('');
    const [profile, setProfile] = useState<any>(null);
    const [profession, setProfession] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        if (!role) {
            setError('Please select a role.');
            return;
        }
        try {
            const res = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, username, password, role })
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Signup failed');
            }
            // After signup, fetch user info based on role
            setSuccess('Account created! You can now sign in.');
            setEmail('');
            setUsername('');
            setPassword('');
            setRole('');
        } catch (err: any) {
            setError(err.message || 'Signup failed');
        }
    };

    return (
        <div className="signin-container">
            <form className="signin-form" onSubmit={handleSubmit}>
                <h2>Sign Up</h2>
                {error && <div className="error">{error}</div>}
                {success && <div className="success">{success}</div>}
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />
                <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    required
                >
                    <option value="">Select Role</option>
                    <option value="CUSTOMER">Customer</option>
                    <option value="PROFESSIONAL">Professional</option>
                </select>
                {role === 'PROFESSIONAL' && (
                    <><input
                        type="text"
                        placeholder="Full Name"
                        value={fullname}
                        onChange={e => setFullname(e.target.value)}
                        required />
                        <input
                            type="description"
                            placeholder="Description"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            required />
                        <select
                            value={profession}
                            onChange={e => setProfession(e.target.value)}
                            required
                        >
                            <option value="">Select Profession</option>
                            <option value="PLUMBER">Plumber</option>
                            <option value="CARPENTER">Carpenter</option>
                        </select>
                    </>
                )
                }
                <button type="submit">Sign Up</button>
            </form>
        </div>
    );
};

export default SignUp;
