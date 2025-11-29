import React from 'react';
import './DashboardPage.css';
import { PlayCircle, Award, LogOut } from 'lucide-react';

const CandidateDashboard = () => {
    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="logo"><h2>Candidate Portal</h2></div>
                <nav className="nav-links">
                    <a href="#" className="nav-item active"><PlayCircle size={20} /><span>My Exams</span></a>
                    <a href="#" className="nav-item"><Award size={20} /><span>Results</span></a>
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout"><LogOut size={20} /><span>Logout</span></a>
                </div>
            </aside>
            <main className="main-content">
                <div className="content-area">
                    <h1>Candidate Dashboard</h1>
                    <p>Welcome. Access your scheduled exams and view results.</p>
                    {/* Candidate specific content */}
                </div>
            </main>
        </div>
    );
};
export default CandidateDashboard;
