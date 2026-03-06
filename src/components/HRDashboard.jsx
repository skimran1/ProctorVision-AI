import React, { useState } from 'react';
import './DashboardPage.css';
import { Users, FileText, Settings, LogOut, UserPlus, Menu } from 'lucide-react';
import AddEmployeeForm from './AddEmployeeForm';
import EmployeeList from './EmployeeList';
import ReportAnalytics from './ReportAnalytics';
import AdvancedAnalytics from './AdvancedAnalytics';
import QuestionBankManager from './QuestionBankManager';

const HRDashboard = () => {
    const [activeTab, setActiveTab] = useState('employees');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <div className="dashboard-container">
            <div className={`mobile-overlay ${isMobileMenuOpen ? 'open' : ''}`} onClick={() => setIsMobileMenuOpen(false)} />
            <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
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
                    <a href="#" className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
                        <FileText size={20} /><span>Advanced Analytics</span>
                    </a>
                    <a href="#" className={`nav-item ${activeTab === 'question-bank' ? 'active' : ''}`} onClick={() => setActiveTab('question-bank')}>
                        <FileText size={20} /><span>Question Banks</span>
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
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }} className="mobile-header">
                        <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(true)}>
                            <Menu size={24} />
                        </button>
                    </div>

                    {activeTab === 'employees' && (
                        <AddEmployeeForm />
                    )}
                    {activeTab === 'candidates' && (
                        <EmployeeList />
                    )}
                    {activeTab === 'reports' && (
                        <ReportAnalytics />
                    )}
                    {activeTab === 'analytics' && (
                        <AdvancedAnalytics />
                    )}
                    {activeTab === 'question-bank' && (
                        <QuestionBankManager />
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
