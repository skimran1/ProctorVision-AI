import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';
import './LoginPage.css';
import { API_BASE_URL } from '../config';

const SetPasswordPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const t = params.get('token');
        if (t) {
            setToken(t);
        } else {
            setMessage({ type: 'error', text: 'Invalid invitation link. Use the link from your invite.' });
        }
        setReady(true);
    }, [location.search]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (!token) {
            setMessage({ type: 'error', text: 'Invalid or missing token.' });
            return;
        }

        if (password.length < 8) {
            setMessage({ type: 'error', text: 'Password must be at least 8 characters long.' });
            return;
        }

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match.' });
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/complete-invite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Failed to set password.');
            }

            setMessage({ type: 'success', text: data.message || 'Password set successfully. Redirecting to login...' });
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="login-container" style={{ minHeight: '100vh' }}>
            <div className="background-shape shape-1" aria-hidden="true" />
            <div className="background-shape shape-2" aria-hidden="true" />

            <div className="login-card" style={{ position: 'relative', zIndex: 10 }}>
                <div className="brand-header">
                    <div className="brand-logo">
                        <div className="logo-icon">PV</div>
                    </div>
                    <h1 style={{ color: '#f8fafc', margin: 0 }}>ProctorVision AI</h1>
                    <p className="brand-tagline">Secure account activation</p>
                </div>

                <div className="login-header">
                    <h2 style={{ color: '#f8fafc', margin: '0 0 0.5rem 0' }}>Set Your Password</h2>
                    <p style={{ color: '#94a3b8', margin: 0 }}>{ready ? 'Create a strong password to activate your account.' : 'Checking your link...'}</p>
                </div>

                {message.text && (
                    <div className={`message-box ${message.type}`} style={{
                        padding: '1rem',
                        borderRadius: '8px',
                        marginBottom: '1rem',
                        background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                        color: message.type === 'success' ? '#10b981' : '#ef4444',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                placeholder="New Password"
                                className="login-input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                className="login-input"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="login-button" disabled={isSubmitting || !token}>
                        {isSubmitting ? 'Saving...' : 'Set Password'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SetPasswordPage;

