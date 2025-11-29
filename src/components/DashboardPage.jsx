import React from 'react';
import './DashboardPage.css';
import { LayoutDashboard, Users, Settings, LogOut, Bell, Search } from 'lucide-react';

const DashboardPage = () => {
    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="logo">
                    <h2>ProctorVision</h2>
                </div>
                <nav className="nav-links">
                    <a href="#" className="nav-item active">
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </a>
                    <a href="#" className="nav-item">
                        <Users size={20} />
                        <span>Candidates</span>
                    </a>
                    <a href="#" className="nav-item">
                        <Settings size={20} />
                        <span>Settings</span>
                    </a>
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout">
                        <LogOut size={20} />
                        <span>Logout</span>
                    </a>
                </div>
            </aside>

            <main className="main-content">
                <header className="top-bar">
                    <div className="search-bar">
                        <Search size={20} className="search-icon" />
                        <input type="text" placeholder="Search..." />
                    </div>
                    <div className="user-profile">
                        <button className="icon-btn">
                            <Bell size={20} />
                        </button>
                        <div className="avatar">JD</div>
                    </div>
                </header>

                <div className="content-area">
                    <h1>Dashboard Overview</h1>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <h3>Total Exams</h3>
                            <p className="stat-value">124</p>
                        </div>
                        <div className="stat-card">
                            <h3>Active Sessions</h3>
                            <p className="stat-value">12</p>
                        </div>
                        <div className="stat-card">
                            <h3>Alerts</h3>
                            <p className="stat-value warning">5</p>
                        </div>
                    </div>

                    <div className="recent-activity">
                        <h2>Recent Activity</h2>
                        <div className="activity-list">
                            <div className="activity-item">
                                <div className="activity-icon"></div>
                                <div className="activity-details">
                                    <h4>Exam #1023 Started</h4>
                                    <p>2 minutes ago</p>
                                </div>
                            </div>
                            <div className="activity-item">
                                <div className="activity-icon"></div>
                                <div className="activity-details">
                                    <h4>New User Registered</h4>
                                    <p>1 hour ago</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DashboardPage;
