import React from 'react';
import './DashboardPage.css';
import { CheckSquare, Calendar, LogOut } from 'lucide-react';

const EmployeeDashboard = () => {
    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="logo"><h2>Employee Portal</h2></div>
                <nav className="nav-links">
                    <a href="#" className="nav-item active"><CheckSquare size={20} /><span>Tasks</span></a>
                    <a href="#" className="nav-item"><Calendar size={20} /><span>Schedule</span></a>
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout"><LogOut size={20} /><span>Logout</span></a>
                </div>
            </aside>
            <main className="main-content">
                <div className="content-area">
                    <h1>Employee Dashboard</h1>
                    <p>Welcome. View your assigned tasks and schedule.</p>
                    {/* Employee specific content */}
                </div>
            </main>
        </div>
    );
};
export default EmployeeDashboard;
