import React, { useState, useEffect } from 'react';
import './DashboardPage.css';
import { CheckSquare, Calendar, LogOut, Clock, CheckCircle, Play, X, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const EmployeeDashboard = () => {
    const [activeTab, setActiveTab] = useState('pending');
    const [tests, setTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            fetchTests(parsedUser.email);
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const fetchTests = async (email) => {
        try {
            const response = await fetch(`http://localhost:5001/api/tests?email=${email}`);
            const data = await response.json();
            setTests(data);
        } catch (error) {
            console.error('Error fetching tests:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const pendingTests = tests.filter(test => test.status === 'Pending');
    const completedTests = tests.filter(test => test.status === 'Completed');

    const handleStartTest = async (testId) => {
        const test = tests.find(t => t._id === testId);
        if (!test) return;

        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:5001/api/tests/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: test.topic,
                    level: test.level,
                    testType: test.testType,
                    totalMarks: test.totalMarks,
                    passingMarks: test.passingMarks
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to start test');
            }

            const testData = await response.json();

            // Store test data in local storage to pass to the test page
            localStorage.setItem('currentTest', JSON.stringify(testData));

            navigate(`/test/${testId}`);
        } catch (error) {
            console.error("Error starting test:", error);
            alert(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="logo"><h2>Employee Portal</h2></div>
                <nav className="nav-links">
                    <a href="#" className="nav-item active"><CheckSquare size={20} /><span>My Tests</span></a>
                    <a href="#" className="nav-item"><Calendar size={20} /><span>Schedule</span></a>
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout" onClick={() => localStorage.removeItem('user')}>
                        <LogOut size={20} /><span>Logout</span>
                    </a>
                </div>
            </aside>
            <main className="main-content">
                <div className="content-area">
                    <header className="dashboard-header">
                        <h1>Welcome, {user?.email?.split('@')[0] || 'Employee'}</h1>
                        <p>Manage your assigned tests and assessments.</p>
                    </header>

                    <div className="tabs-container" style={{ marginTop: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <button
                            className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                            onClick={() => setActiveTab('pending')}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: activeTab === 'pending' ? '#6366f1' : '#94a3b8',
                                padding: '1rem 2rem',
                                fontSize: '1rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                borderBottom: activeTab === 'pending' ? '2px solid #6366f1' : '2px solid transparent'
                            }}
                        >
                            Pending Tests ({pendingTests.length})
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                            onClick={() => setActiveTab('completed')}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: activeTab === 'completed' ? '#10b981' : '#94a3b8',
                                padding: '1rem 2rem',
                                fontSize: '1rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                borderBottom: activeTab === 'completed' ? '2px solid #10b981' : '2px solid transparent'
                            }}
                        >
                            Completed Tests ({completedTests.length})
                        </button>
                    </div>

                    <div className="tests-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
                        {activeTab === 'pending' ? (
                            pendingTests.length > 0 ? (
                                pendingTests.map(test => (
                                    <div key={test._id} className="test-card" onClick={() => setSelectedTest(test)} style={{
                                        background: 'rgba(30, 41, 59, 0.5)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '16px',
                                        padding: '1.5rem',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                            <span style={{
                                                background: 'rgba(99, 102, 241, 0.1)',
                                                color: '#818cf8',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem'
                                            }}>{test.testType}</span>
                                            <span style={{
                                                color: test.level === 'Hard' ? '#ef4444' : test.level === 'Medium' ? '#f59e0b' : '#10b981',
                                                fontSize: '0.8rem',
                                                fontWeight: '600'
                                            }}>{test.level}</span>
                                        </div>
                                        <h3 style={{ color: '#f8fafc', margin: '0 0 0.5rem 0' }}>{test.topic}</h3>
                                        <div style={{ display: 'flex', gap: '1rem', color: '#94a3b8', fontSize: '0.9rem', marginTop: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Clock size={16} />
                                                <span>45 Mins</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <AlertCircle size={16} />
                                                <span>{test.totalMarks} Marks</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: '#94a3b8' }}>No pending tests found.</p>
                            )
                        ) : (
                            completedTests.length > 0 ? (
                                completedTests.map(test => (
                                    <div key={test._id} className="test-card" style={{
                                        background: 'rgba(30, 41, 59, 0.5)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '16px',
                                        padding: '1.5rem',
                                        opacity: '0.8'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                            <span style={{
                                                background: 'rgba(16, 185, 129, 0.1)',
                                                color: '#10b981',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem'
                                            }}>Completed</span>
                                        </div>
                                        <h3 style={{ color: '#f8fafc', margin: '0 0 0.5rem 0' }}>{test.topic}</h3>
                                        <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Completed on: {new Date().toLocaleDateString()}</p>
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: '#94a3b8' }}>No completed tests found.</p>
                            )
                        )}
                    </div>
                </div>
            </main>

            {/* Test Detail Modal */}
            {selectedTest && (
                <div className="modal-overlay" onClick={() => setSelectedTest(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                        <button className="close-btn" onClick={() => setSelectedTest(null)}>
                            <X size={24} />
                        </button>

                        <div className="modal-header" style={{ borderBottom: 'none', paddingBottom: '0' }}>
                            <div className="modal-title">
                                <span style={{
                                    background: 'rgba(99, 102, 241, 0.1)',
                                    color: '#818cf8',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '20px',
                                    fontSize: '0.8rem',
                                    marginBottom: '0.5rem',
                                    display: 'inline-block'
                                }}>{selectedTest.testType}</span>
                                <h2>{selectedTest.topic}</h2>
                            </div>
                        </div>

                        <div className="detail-section" style={{ marginTop: '1rem' }}>
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <Clock size={18} />
                                    <span>Duration: 45 Mins</span>
                                </div>
                                <div className="detail-item">
                                    <AlertCircle size={18} />
                                    <span>Total Marks: {selectedTest.totalMarks}</span>
                                </div>
                                <div className="detail-item">
                                    <CheckCircle size={18} />
                                    <span>Passing Marks: {selectedTest.passingMarks}</span>
                                </div>
                                <div className="detail-item">
                                    <Calendar size={18} />
                                    <span>Assigned: {new Date(selectedTest.assignedDate).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="action-btn test-btn" onClick={() => handleStartTest(selectedTest._id)} style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                                <Play size={20} />
                                Start Test Now
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeDashboard;
