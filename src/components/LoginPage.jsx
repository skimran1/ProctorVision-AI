import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import './LoginPage.css';
import { API_BASE_URL } from '../config';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            // Role-based redirection
            const role = data.user.role;
            localStorage.setItem('user', JSON.stringify(data.user)); // Save user session

            if (role === 'hr') {
                navigate('/dashboard/hr');
            } else if (role === 'employee') {
                navigate('/dashboard/employee');
            } else if (role === 'candidate') {
                navigate('/dashboard/candidate');
            } else {
                // Fallback
                navigate('/dashboard/candidate');
            }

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

            <div className="login-card">
                <div className="brand-header">
                    <div className="brand-logo">
                        <div className="logo-icon">PV</div>
                    </div>
                    <h1>ProctorVision AI</h1>
                    <p className="brand-tagline">Secure. Intelligent. Reliable.</p>
                </div>

                <div className="login-header">
                    <h2>Welcome Back</h2>
                    <p>Please sign in to your account</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={20} />
                            <input
                                type="email"
                                placeholder="Email Address"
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

                    <button type="submit" className="login-button" disabled={isLoading}>
                        {isLoading ? 'Signing in...' : 'Sign In'}
                        {!isLoading && <ArrowRight size={20} />}
                    </button>
                </form>

                <div className="forgot-password">
                    <a href="/forgot-password">Forgot your password?</a>
                </div>

                <div className="admin-login-link" style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <a href="/admin/login" style={{ color: '#64748b', fontSize: '0.8rem', textDecoration: 'none' }}>Admin Login</a>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
