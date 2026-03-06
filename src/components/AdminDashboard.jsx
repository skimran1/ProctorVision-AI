import React, { useState } from 'react';
import './DashboardPage.css';
import { Shield, Users, Settings, LogOut, Database, UserPlus, CheckCircle, AlertCircle, Menu } from 'lucide-react';

import { API_BASE_URL } from '../config';

const AdminDashboard = () => {
    const [newUser, setNewUser] = useState({ email: '', role: 'candidate' });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewUser({ ...newUser, [name]: value });
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await fetch(`${API_BASE_URL}/api/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create user');
            }

            setMessage({
                type: data.inviteLink ? 'warning' : 'success',
                text: data.message || 'User invited successfully.',
                inviteLink: data.inviteLink
            });
            setNewUser({ email: '', role: 'candidate' });
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="dashboard-container">
            <div className={`mobile-overlay ${isMobileMenuOpen ? 'open' : ''}`} onClick={() => setIsMobileMenuOpen(false)} />
            <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
                <div className="logo"><h2>Admin Panel</h2></div>
                <nav className="nav-links">
                    <a href="#" className="nav-item active"><Users size={20} /><span>User Management</span></a>
                    <a href="#" className="nav-item"><Shield size={20} /><span>Overview</span></a>
                    <a href="#" className="nav-item"><Database size={20} /><span>System Logs</span></a>
                    <a href="#" className="nav-item"><Settings size={20} /><span>Settings</span></a>
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout"><LogOut size={20} /><span>Logout</span></a>
                </div>
            </aside>
            <main className="main-content">
                <div className="content-area">
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                        <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(true)}>
                            <Menu size={24} />
                        </button>
                        <h1>User Management</h1>
                    </div>
                    <p>Create and invite users. They will receive an email to set their own password.</p>

                    <div className="card-grid" style={{ gridTemplateColumns: '1fr', maxWidth: '600px', marginTop: '2rem' }}>
                        <div className="stat-card" style={{ cursor: 'default' }}>
                            <div className="card-header">
                                <UserPlus size={24} color="#6366f1" />
                                <h3>Add New User</h3>
                            </div>

                            {message.text && (
                                <div className={`message-box ${message.type}`} style={{
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    marginBottom: '1rem',
                                    background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : message.type === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                    border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : message.type === 'warning' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                                    color: message.type === 'success' ? '#10b981' : message.type === 'warning' ? '#f59e0b' : '#ef4444',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-start',
                                    gap: '0.5rem'
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                        {message.text}
                                    </span>
                                    {message.inviteLink && (
                                        <div style={{ width: '100%', marginTop: '0.5rem' }}>
                                            <label style={{ fontSize: '0.85rem', color: 'inherit', opacity: 0.9 }}>Set-password link (copy and share):</label>
                                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                                <input type="text" readOnly value={message.inviteLink} style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#e2e8f0' }} />
                                                <button type="button" onClick={() => { navigator.clipboard.writeText(message.inviteLink); setMessage(m => ({ ...m, text: 'Link copied to clipboard.' })); }} style={{ padding: '0.5rem 0.75rem', background: '#6366f1', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer', whiteSpace: 'nowrap' }}>Copy</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={newUser.email}
                                        onChange={handleInputChange}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            background: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '8px',
                                            color: '#fff',
                                            outline: 'none'
                                        }}
                                        placeholder="user@example.com"
                                    />
                                </div>

                                <div className="form-group">
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>Role</label>
                                    <select
                                        name="role"
                                        value={newUser.role}
                                        onChange={handleInputChange}
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            background: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '8px',
                                            color: '#fff',
                                            outline: 'none',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <option value="candidate">Candidate</option>
                                        <option value="employee">Employee</option>
                                        <option value="hr">HR Manager</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    style={{
                                        marginTop: '1rem',
                                        padding: '0.75rem',
                                        background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        cursor: isLoading ? 'not-allowed' : 'pointer',
                                        opacity: isLoading ? 0.7 : 1
                                    }}
                                >
                                    {isLoading ? 'Creating User...' : 'Create User'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
export default AdminDashboard;
