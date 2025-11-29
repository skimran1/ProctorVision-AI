import React, { useState } from 'react';
import './DashboardPage.css'; // Reusing styles
import { Users, FileText, Settings, LogOut, UserPlus } from 'lucide-react';
import AddEmployeeForm from './AddEmployeeForm';
import EmployeeList from './EmployeeList';

const HRDashboard = () => {
    const [activeTab, setActiveTab] = useState('employees');

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="logo"><h2>HR Portal</h2></div>
                <nav className="nav-links">
                    <a href="#" className={`nav-item ${activeTab === 'employees' ? 'active' : ''}`} onClick={() => setActiveTab('employees')}>
                        <UserPlus size={20} /><span>Add Employee</span>
                    </a>
                    <a href="#" className={`nav-item ${activeTab === 'candidates' ? 'active' : ''}`} onClick={() => setActiveTab('candidates')}>
                        <Users size={20} /><span>Candidates</span>
                    </a>
                    <a href="#" className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
                        <FileText size={20} /><span>Reports</span>
                    </a>
                    <a href="#" className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
                        <Settings size={20} /><span>Settings</span>
                    </a>
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout"><LogOut size={20} /><span>Logout</span></a>
                </div>
            </aside>
            <main className="main-content">
                <div className="content-area">
                    {activeTab === 'employees' && (
                        <AddEmployeeForm />
                    )}
                    {activeTab === 'candidates' && (
                        <EmployeeList />
                    )}
                    {activeTab === 'reports' && (
                        <div>
                            <h1>Reports</h1>
                            <p>View recruitment reports and analytics.</p>
                        </div>
                    )}
                    {activeTab === 'settings' && (
                        <div>
                            <h1>Settings</h1>
                            <p>Configure HR portal settings.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};
export default HRDashboard;
