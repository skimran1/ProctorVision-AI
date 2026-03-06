import React, { useState, useEffect } from 'react';
import './DashboardPage.css';
import { CheckSquare, Calendar, LogOut, Clock, CheckCircle, Play, X, AlertCircle, BookOpen, TrendingUp, Award, User, Mail, Phone, MapPin, Briefcase, Menu, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const EmployeeDashboard = () => {
    const [activeTab, setActiveTab] = useState('pending');
    const [tests, setTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [employee, setEmployee] = useState(null);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [showProfile, setShowProfile] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Notifications State
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const unreadCount = notifications.filter(n => !n.isRead).length;

    const navigate = useNavigate();

    // Stats Calculation
    const totalTests = tests.length;
    const completedTests = tests.filter(t => t.status === 'Completed');
    const pendingTests = tests.filter(t => t.status === 'Pending');
    const completedCount = completedTests.length;
    const pendingCount = pendingTests.length;
    const completionRate = totalTests > 0 ? Math.round((completedCount / totalTests) * 100) : 0;

    const totalObtained = completedTests.reduce((sum, test) => sum + (test.obtainedMarks || 0), 0);
    const totalMax = completedTests.reduce((sum, test) => sum + (test.totalMarks || 100), 0);
    const avgScore = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

    // Simple performance insights (real-world style)
    const topicStats = completedTests.reduce((acc, test) => {
        const key = test.topic || 'Other';
        const obtained = test.obtainedMarks || 0;
        const total = test.totalMarks || 100;
        if (!acc[key]) {
            acc[key] = { obtained: 0, total: 0, count: 0 };
        }
        acc[key].obtained += obtained;
        acc[key].total += total;
        acc[key].count += 1;
        return acc;
    }, {});

    const topicEntries = Object.entries(topicStats).map(([topic, s]) => ({
        topic,
        percentage: s.total > 0 ? Math.round((s.obtained / s.total) * 100) : 0,
        attempts: s.count
    }));

    const bestTopic = topicEntries.length
        ? topicEntries.reduce((best, current) =>
            current.percentage > best.percentage ? current : best
        )
        : null;

    const weakestTopic = topicEntries.length
        ? topicEntries.reduce((worst, current) =>
            current.percentage < worst.percentage ? current : worst
        )
        : null;

    const totalProctorAlerts = completedTests.reduce(
        (sum, test) => sum + (Array.isArray(test.proctoringLogs) ? test.proctoringLogs.length : 0),
        0
    );

    useEffect(() => {
        if (user && user.email) {
            fetchTests(user.email);
            fetchEmployeeDetails(user.email);
        } else {
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        if (employee && employee.employeeId) {
            fetchNotifications(employee.employeeId);
        }
    }, [employee]);

    const fetchTests = async (email) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/tests?email=${email}`);
            const data = await response.json();
            setTests(data);
        } catch (error) {
            console.error('Error fetching tests:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchEmployeeDetails = async (email) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/employees`);
            if (response.ok) {
                const employees = await response.json();
                const matchedEmployee = employees.find(e => e.email === email);
                if (matchedEmployee) setEmployee(matchedEmployee);
            }
        } catch (error) {
            console.error('Error fetching employee details:', error);
        }
    };

    const fetchNotifications = async (empId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/notifications/${empId}`);
            if (response.ok) {
                const data = await response.json();
                setNotifications(data);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    const markAsRead = async (id) => {
        try {
            await fetch(`${API_BASE_URL}/api/notifications/${id}/read`, { method: 'PUT' });
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (error) { console.error("Error marking read:", error); }
    };

    const handleStartTest = (testId) => {
        const test = tests.find(t => t._id === testId);
        if (!test) return;

        // Navigate to test page with test details to handle generation there
        navigate(`/test/${testId}`, {
            state: {
                testDetails: {
                    topic: test.topic,
                    level: test.level,
                    testType: test.testType,
                    totalMarks: test.totalMarks,
                    passingMarks: test.passingMarks,
                    numberOfQuestions: test.numberOfQuestions,
                    timeDuration: test.timeDuration
                }
            }
        });
    };

    return (
        <div className="dashboard-container">
            <div className={`mobile-overlay ${isMobileMenuOpen ? 'open' : ''}`} onClick={() => setIsMobileMenuOpen(false)} />
            <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
                <div className="logo"><h2>Employee Portal</h2></div>
                <nav className="nav-links">
                    <a href="#" className="nav-item active"><CheckSquare size={20} /><span>My Tests</span></a>
                    <button onClick={() => setShowProfile(true)} className="nav-item" style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: 'inherit', fontSize: 'inherit', fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}>
                        <User size={20} /><span>My Profile</span>
                    </button>
                    {/* <a href="#" className="nav-item"><Calendar size={20} /><span>Schedule</span></a> */}
                </nav>
                <div className="logout-section">
                    <a href="/" className="nav-item logout" onClick={() => localStorage.removeItem('user')}>
                        <LogOut size={20} /><span>Logout</span>
                    </a>
                </div>
            </aside>
            <main className="main-content">
                <div className="content-area">
                    <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="header-left">
                            <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center' }}>
                                <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(true)}>
                                    <Menu size={24} />
                                </button>
                                <div>
                                    <h1>Welcome, {user?.email?.split('@')[0] || 'Employee'}</h1>
                                    <p>Manage your assigned tests and track your progress.</p>
                                </div>
                            </div>
                        </div>
                        {/* Notification Bell */}
                        <div style={{ position: 'relative', marginRight: '1rem' }}>
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', padding: '0.75rem', borderRadius: '50%', color: 'white', cursor: 'pointer', position: 'relative' }}
                            >
                                <Bell size={20} />
                                {unreadCount > 0 && (
                                    <span style={{
                                        position: 'absolute', top: '0', right: '0', background: '#ef4444', color: 'white',
                                        fontSize: '0.7rem', width: '18px', height: '18px', borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                                    }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Notification Dropdown */}
                            {showNotifications && (
                                <div style={{
                                    position: 'absolute', top: '50px', right: '0', width: '320px',
                                    background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.5)', zIndex: 1000, overflow: 'hidden'
                                }}>
                                    <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h3 style={{ margin: 0, fontSize: '1rem', color: '#f8fafc' }}>Notifications</h3>
                                        <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={16} /></button>
                                    </div>
                                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                        {notifications.length > 0 ? (
                                            notifications.map(note => (
                                                <div
                                                    key={note._id}
                                                    onClick={() => !note.isRead && markAsRead(note._id)}
                                                    style={{
                                                        padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)',
                                                        background: note.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.1)',
                                                        cursor: !note.isRead ? 'pointer' : 'default',
                                                        transition: 'background 0.2s'
                                                    }}
                                                >
                                                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#e2e8f0' }}>{note.message}</p>
                                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(note.date).toLocaleDateString()} • {new Date(note.date).toLocaleTimeString()}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>No notifications</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </header>

                    {/* Stats Grid */}
                    <div className="stats-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1.5rem',
                        marginTop: '2rem'
                    }}>
                        <div className="stat-card" style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' }}><BookOpen size={24} /></div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#f8fafc' }}>{totalTests}</h3>
                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>Total Assignments</p>
                            </div>
                        </div>
                        <div className="stat-card" style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#34d399' }}><TrendingUp size={24} /></div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#f8fafc' }}>{completionRate}%</h3>
                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>Completion Rate</p>
                            </div>
                        </div>
                        <div className="stat-card" style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24' }}><Award size={24} /></div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#f8fafc' }}>{avgScore}%</h3>
                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>Average Score</p>
                            </div>
                        </div>
                        <div className="stat-card" style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(148, 163, 184, 0.1)', color: '#cbd5e1' }}><Clock size={24} /></div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#f8fafc' }}>{pendingCount}</h3>
                                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>Pending Actions</p>
                            </div>
                        </div>
                    </div>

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
                                                <span>{test.timeDuration || 45} Mins</span>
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
                                completedTests.map(test => {
                                const percentage = test.totalMarks ? Math.round(((test.obtainedMarks || 0) / test.totalMarks) * 100) : 0;
                                const passed = (test.obtainedMarks || 0) >= (test.passingMarks || 0);
                                return (
                                <div key={test._id} className="test-card" onClick={() => setSelectedTest(test)} style={{
                                        background: 'rgba(30, 41, 59, 0.5)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '16px',
                                        padding: '1.5rem',
                                        opacity: '0.9',
                                        cursor: 'pointer'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                            <span style={{
                                                background: passed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: passed ? '#10b981' : '#ef4444',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem'
                                            }}>{passed ? 'Passed' : 'Failed'}</span>
                                        </div>
                                        <h3 style={{ color: '#f8fafc', margin: '0 0 0.5rem 0' }}>{test.topic}</h3>
                                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                            Score: {test.obtainedMarks ?? '-'} / {test.totalMarks ?? '-'} ({isNaN(percentage) ? '-' : `${percentage}%`})
                                        </p>
                                        <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
                                            Completed on:{' '}
                                            {test.completedDate
                                                ? new Date(test.completedDate).toLocaleString()
                                                : test.assignedDate
                                                    ? new Date(test.assignedDate).toLocaleString()
                                                    : '-'}
                                        </p>
                                    </div>
                                )})
                            ) : (
                                <p style={{ color: '#94a3b8' }}>No completed tests found.</p>
                            )
                        )}
                    </div>
                </div>
            </main>

            {/* Test Detail Modal */}
            {
                selectedTest && (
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
                                        <span>Duration: {selectedTest.timeDuration || 45} Mins</span>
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
                                        <span>
                                            Assigned: {selectedTest.assignedDate ? new Date(selectedTest.assignedDate).toLocaleString() : '-'}
                                        </span>
                                    </div>
                                    {selectedTest.status === 'Completed' && (
                                        <>
                                            <div className="detail-item">
                                                <Award size={18} />
                                                <span>
                                                    Score:{' '}
                                                    {selectedTest.obtainedMarks ?? '-'} / {selectedTest.totalMarks ?? '-'} (
                                                    {selectedTest.totalMarks
                                                        ? `${Math.round(((selectedTest.obtainedMarks || 0) / selectedTest.totalMarks) * 100)}%`
                                                        : '-'}
                                                    )
                                                </span>
                                            </div>
                                            <div className="detail-item">
                                                <CheckCircle size={18} />
                                                <span>
                                                    Result:{' '}
                                                    {(selectedTest.obtainedMarks || 0) >= (selectedTest.passingMarks || 0)
                                                        ? 'Passed'
                                                        : 'Failed'}
                                                </span>
                                            </div>
                                            <div className="detail-item">
                                                <Calendar size={18} />
                                                <span>
                                                    Completed:{' '}
                                                    {selectedTest.completedDate
                                                        ? new Date(selectedTest.completedDate).toLocaleString()
                                                        : '-'}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {selectedTest.status === 'Completed' && Array.isArray(selectedTest.proctoringLogs) && selectedTest.proctoringLogs.length > 0 && (
                                <div className="detail-section" style={{ marginTop: '1.5rem' }}>
                                    <h3 style={{ color: '#f8fafc', marginBottom: '0.75rem', fontSize: '1rem' }}>Proctoring Alerts</h3>
                                    <div style={{ maxHeight: '200px', overflowY: 'auto', borderRadius: '8px', background: 'rgba(15,23,42,0.6)', padding: '0.75rem' }}>
                                        {selectedTest.proctoringLogs.map((log, idx) => (
                                            <div key={idx} style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(148,163,184,0.2)' }}>
                                                <p style={{ margin: 0, color: '#e2e8f0', fontSize: '0.85rem' }}>{log.message}</p>
                                                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                    {log.logType} • {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedTest.status === 'Pending' && (
                                <div className="modal-actions">
                                    <button
                                        className="action-btn test-btn"
                                        onClick={() => handleStartTest(selectedTest._id)}
                                        style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        <Play size={20} />
                                        Start Test Now
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }

            {/* Profile Modal */}
            {
                showProfile && employee && (
                    <div className="modal-overlay" onClick={() => setShowProfile(false)}>
                        <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                            <button className="close-btn" onClick={() => setShowProfile(false)}>
                                <X size={24} />
                            </button>

                            <div className="modal-header" style={{ paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        width: '60px', height: '60px',
                                        borderRadius: '50%',
                                        background: '#6366f1',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1.5rem', fontWeight: 'bold'
                                    }}>
                                        {employee.fullName ? employee.fullName.charAt(0) : 'E'}
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, color: '#f8fafc' }}>{employee.fullName || 'Employee'}</h2>
                                        <p style={{ margin: 0, color: '#94a3b8' }}>{employee.designation || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section" style={{ marginTop: '1.5rem' }}>
                                <h3 style={{ color: '#f8fafc', marginBottom: '1rem', fontSize: '1.1rem' }}>Personal Information</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="detail-item">
                                        <Mail size={16} />
                                        <span>{employee.email}</span>
                                    </div>
                                    <div className="detail-item">
                                        <Phone size={16} />
                                        <span>{employee.phone || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <User size={16} />
                                        <span>{employee.gender || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <MapPin size={16} />
                                        <span>{employee.address || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section" style={{ marginTop: '1.5rem' }}>
                                <h3 style={{ color: '#f8fafc', marginBottom: '1rem', fontSize: '1.1rem' }}>Work Details</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="detail-item">
                                        <Briefcase size={16} />
                                        <span>ID: {employee.employeeId || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <Briefcase size={16} />
                                        <span>Dept: {employee.department || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <MapPin size={16} />
                                        <span>Loc: {employee.workLocation || 'N/A'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <Calendar size={16} />
                                        <span>Joined: {employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString() : 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            {employee.emergencyContact && (
                                <div className="detail-section" style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
                                    <h3 style={{ color: '#f8fafc', marginBottom: '0.5rem', fontSize: '1rem' }}>Emergency Contact</h3>
                                    <div style={{ display: 'flex', gap: '2rem' }}>
                                        <span style={{ color: '#cbd5e1' }}>Name: {employee.emergencyContact.name}</span>
                                        <span style={{ color: '#cbd5e1' }}>Phone: {employee.emergencyContact.number}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default EmployeeDashboard;
