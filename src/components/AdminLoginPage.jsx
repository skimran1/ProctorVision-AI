import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { Shield, Lock, ArrowRight } from 'lucide-react';
import './LoginPage.css';

const AdminLoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [twoFactorToken, setTwoFactorToken] = useState('');
    const [requires2FA, setRequires2FA] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, twoFactorToken: requires2FA ? twoFactorToken : undefined }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.requires2FA) {
                    setRequires2FA(true);
                    setError('');
                    return;
                }
                throw new Error(data.error || 'Something went wrong');
            }

            navigate('/dashboard/admin');

        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="background-shape shape-1"></div>
            <div className="background-shape shape-2"></div>

            <div className="login-card" style={{ borderColor: '#ec4899' }}>
                <div className="brand-header">
                    <div className="brand-logo">
                        <div className="logo-icon" style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)' }}>
                            <Shield size={32} />
                        </div>
                    </div>
                    <h1>Admin Portal</h1>
                    <p className="brand-tagline">Restricted Access</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <div className="input-wrapper">
                            <Shield className="input-icon" size={20} />
                            <input
                                type="email"
                                placeholder="Admin Email"
                                className="login-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                placeholder="Password"
                                className="login-input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {requires2FA && (
                        <div className="input-group">
                            <div className="input-wrapper">
                                <Shield className="input-icon" size={20} />
                                <input
                                    type="text"
                                    placeholder="Enter 6-digit 2FA code"
                                    className="login-input"
                                    value={twoFactorToken}
                                    onChange={(e) => setTwoFactorToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    maxLength={6}
                                    required
                                    style={{ textAlign: 'center', letterSpacing: '0.5rem', fontSize: '1.2rem' }}
                                />
                            </div>
                            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.5rem', textAlign: 'center' }}>
                                Enter the code from your authenticator app
                            </p>
                        </div>
                    )}

                    <button type="submit" className="login-button" disabled={isLoading} style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)' }}>
                        {isLoading ? 'Authenticating...' : requires2FA ? 'Verify & Login' : 'Admin Login'}
                        {!isLoading && <ArrowRight size={20} />}
                    </button>
                </form>

                <div className="forgot-password">
                    <a href="/login">Return to Main Login</a>
                </div>
            </div>
        </div>
    );
};

export default AdminLoginPage;
