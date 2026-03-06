import React, { useState, useEffect } from 'react';
import './DashboardPage.css';
import { CheckSquare, Calendar, LogOut, Clock, CheckCircle, Play, X, AlertCircle, BookOpen, TrendingUp, Award, User, Mail, Phone, MapPin, Briefcase, Menu, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

// --- Sub-view components ---

const EmployeeTestsView = ({ tests, onStartTest }) => {
    const [activeTestsTab, setActiveTestsTab] = useState('pending');
    const [selectedTest, setSelectedTest] = useState(null);

    const pendingTests = tests.filter(test => test.status === 'Pending');
    const completedTests = tests.filter(test => test.status === 'Completed');

    return (
        <>
            <div className="tabs-container" style={{ marginTop: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <button
                    className={`tab-btn ${activeTestsTab === 'pending' ? 'active' : ''}`}
                    onClick={() => setActiveTestsTab('pending')}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: activeTestsTab === 'pending' ? '#6366f1' : '#94a3b8',
                        padding: '1rem 2rem',
                        fontSize: '1rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        borderBottom: activeTestsTab === 'pending' ? '2px solid #6366f1' : '2px solid transparent'
                    }}
                >
                    Pending Tests ({pendingTests.length})
                </button>
                <button
                    className={`tab-btn ${activeTestsTab === 'completed' ? 'active' : ''}`}
                    onClick={() => setActiveTestsTab('completed')}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: activeTestsTab === 'completed' ? '#10b981' : '#94a3b8',
                        padding: '1rem 2rem',
                        fontSize: '1rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        borderBottom: activeTestsTab === 'completed' ? '2px solid #10b981' : '2px solid transparent'
                    }}
                >
                    Completed Tests ({completedTests.length})
                </button>
            </div>

            <div className="tests-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
                {activeTestsTab === 'pending' ? (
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
                            );
                        })
                    ) : (
                        <p style={{ color: '#94a3b8' }}>No completed tests found.</p>
                    )
                )}
            </div>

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
                                    onClick={() => {
                                        onStartTest(selectedTest._id);
                                        setSelectedTest(null);
                                    }}
                                    style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                                >
                                    <Play size={20} />
                                    Start Test Now
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

const EmployeeScheduleView = ({ upcomingScheduledTests, nextScheduledTest, formatCountdown }) => {
    return (
        <div style={{
            marginTop: '2rem'
        }}>
            <div style={{
                background: 'rgba(15, 23, 42, 0.9)',
                borderRadius: '16px',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                padding: '1.5rem',
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={18} color="#e5e7eb" />
                        <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem' }}>Upcoming Schedule</h3>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                        {upcomingScheduledTests.length > 0 ? `${upcomingScheduledTests.length} scheduled` : 'No scheduled tests'}
                    </span>
                </div>

                {nextScheduledTest ? (
                    <div style={{
                        padding: '1rem',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, rgba(96,165,250,0.25), rgba(129,140,248,0.2))',
                        border: '1px solid rgba(191, 219, 254, 0.3)',
                        marginBottom: '1.25rem'
                    }}>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#e5e7eb', opacity: 0.9 }}>Next Test</p>
                        <h4 style={{ margin: '0.25rem 0 0.5rem', color: '#f9fafb' }}>{nextScheduledTest.topic}</h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: '#e5e7eb' }}>
                                {nextScheduledTest.scheduledDateTime
                                    ? nextScheduledTest.scheduledDateTime.toLocaleString()
                                    : '-'}
                            </span>
                            <span style={{
                                fontSize: '0.75rem',
                                padding: '0.2rem 0.6rem',
                                borderRadius: '999px',
                                background: 'rgba(15, 23, 42, 0.75)',
                                color: '#bfdbfe',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem'
                            }}>
                                <Clock size={14} />
                                Starts in {formatCountdown(nextScheduledTest.scheduledDateTime)}
                            </span>
                        </div>
                    </div>
                ) : (
                    <p style={{ marginTop: '0.5rem', color: '#9ca3af', fontSize: '0.9rem' }}>
                        You don&apos;t have any scheduled tests. Pending tests are available to start any time.
                    </p>
                )}

                {upcomingScheduledTests.length > 1 && (
                    <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                        {upcomingScheduledTests.slice(1).map(test => (
                            <div key={test._id} style={{
                                padding: '0.75rem 0',
                                borderTop: '1px dashed rgba(55, 65, 81, 0.7)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: '0.75rem',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <p style={{ margin: 0, color: '#e5e7eb', fontSize: '0.9rem' }}>{test.topic}</p>
                                    <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#9ca3af' }}>
                                        {test.scheduledDateTime ? test.scheduledDateTime.toLocaleString() : '-'}
                                    </p>
                                </div>
                                <span style={{
                                    fontSize: '0.75rem',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '999px',
                                    background: 'rgba(17, 24, 39, 0.9)',
                                    color: '#a5b4fc',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {formatCountdown(test.scheduledDateTime)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const EmployeeInsightsView = ({ topicEntries, bestTopic, weakestTopic, recentScoreTrend, totalProctorAlerts }) => {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1.1fr)', gap: '1.5rem', marginTop: '2rem' }}>
            {/* Topic Insights */}
            <div style={{
                background: 'rgba(15, 23, 42, 0.9)',
                borderRadius: '16px',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                padding: '1.25rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <TrendingUp size={18} color="#6ee7b7" />
                        <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem' }}>Topic Insights</h3>
                    </div>
                    {bestTopic && weakestTopic && (
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                            Strong in <span style={{ color: '#22c55e' }}>{bestTopic.topic}</span>, needs work in{' '}
                            <span style={{ color: '#f97316' }}>{weakestTopic.topic}</span>
                        </span>
                    )}
                </div>

                {topicEntries.length > 0 ? (
                    <div style={{ maxHeight: '220px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                        {topicEntries
                            .sort((a, b) => b.percentage - a.percentage)
                            .map(entry => (
                                <div key={entry.topic} style={{ marginBottom: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ color: '#e5e7eb', fontSize: '0.9rem' }}>{entry.topic}</span>
                                        <span style={{
                                            fontSize: '0.8rem',
                                            color: entry.percentage >= 75 ? '#22c55e' :
                                                entry.percentage >= 50 ? '#eab308' : '#f97316'
                                        }}>
                                            {entry.percentage}% ({entry.attempts}x)
                                        </span>
                                    </div>
                                    <div style={{
                                        marginTop: '0.25rem',
                                        width: '100%',
                                        height: '6px',
                                        borderRadius: '999px',
                                        background: '#1f2933',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${entry.percentage}%`,
                                            height: '100%',
                                            background: entry.percentage >= 75
                                                ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                                                : entry.percentage >= 50
                                                    ? 'linear-gradient(90deg, #eab308, #facc15)'
                                                    : 'linear-gradient(90deg, #f97316, #fb923c)'
                                        }} />
                                    </div>
                                </div>
                            ))}
                    </div>
                ) : (
                    <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                        Complete a few tests to see detailed topic-wise performance.
                    </p>
                )}
            </div>

            {/* Recent Scores & Proctoring Summary */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    borderRadius: '16px',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    padding: '1.25rem'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Award size={18} color="#facc15" />
                            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem' }}>Recent Scores</h3>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                            {recentScoreTrend.length > 0 ? 'Last tests' : 'No history yet'}
                        </span>
                    </div>

                    {recentScoreTrend.length > 0 ? (
                        <div style={{ display: 'grid', gap: '0.6rem' }}>
                            {recentScoreTrend.map(test => (
                                <div key={test._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{
                                        width: '7px',
                                        height: '32px',
                                        borderRadius: '999px',
                                        background: test.percentage >= 75
                                            ? 'linear-gradient(180deg, #22c55e, #4ade80)'
                                            : test.percentage >= 50
                                                ? 'linear-gradient(180deg, #facc15, #fbbf24)'
                                                : 'linear-gradient(180deg, #f97316, #fb923c)',
                                    }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                            <span style={{ color: '#e5e7eb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                                                {test.topic}
                                            </span>
                                            <span style={{ color: '#e5e7eb' }}>{isNaN(test.percentage) ? '-' : `${test.percentage}%`}</span>
                                        </div>
                                        <p style={{ margin: '0.1rem 0 0', fontSize: '0.75rem', color: '#9ca3af' }}>
                                            {test.completedDate
                                                ? new Date(test.completedDate).toLocaleDateString()
                                                : test.assignedDate
                                                    ? new Date(test.assignedDate).toLocaleDateString()
                                                    : '-'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>
                            Once you complete tests, your score trend will appear here.
                        </p>
                    )}
                </div>

                <div style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    borderRadius: '16px',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    padding: '1rem'
                }}>
                    <p style={{ margin: 0, color: '#e5e7eb', fontSize: '0.9rem' }}>
                        Total proctoring alerts across completed tests:{' '}
                        <span style={{ color: totalProctorAlerts > 0 ? '#f97316' : '#22c55e', fontWeight: 600 }}>
                            {totalProctorAlerts}
                        </span>
                    </p>
                    <p style={{ margin: '0.35rem 0 0', color: '#9ca3af', fontSize: '0.8rem' }}>
                        Aim to keep this low by staying focused, avoiding tab switches, and ensuring your camera view is clear.
                    </p>
                </div>
            </div>
        </div>
    );
};

const EmployeeAchievementsView = ({ completedTests, totalProctorAlerts }) => {
    const badges = [
        {
            id: 'first-test',
            title: 'First Steps',
            description: 'Complete your first test.',
            unlocked: completedTests.length >= 1
        },
        {
            id: 'high-scorer',
            title: 'High Scorer',
            description: 'Score 90% or above in any test.',
            unlocked: completedTests.some(t => t.totalMarks && ((t.obtainedMarks || 0) / t.totalMarks) * 100 >= 90)
        },
        {
            id: 'consistent-learner',
            title: 'Consistent Learner',
            description: 'Complete 5 or more tests.',
            unlocked: completedTests.length >= 5
        },
        {
            id: 'focused-session',
            title: 'Focused Session',
            description: 'Finish a test with zero proctoring alerts.',
            unlocked: completedTests.some(t => Array.isArray(t.proctoringLogs) && t.proctoringLogs.length === 0)
        }
    ];

    return (
        <div style={{ marginTop: '2rem' }}>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.25rem'
            }}>
                {badges.map(badge => (
                    <div
                        key={badge.id}
                        style={{
                            background: badge.unlocked ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.6)',
                            borderRadius: '16px',
                            border: `1px solid ${badge.unlocked ? 'rgba(34,197,94,0.6)' : 'rgba(148,163,184,0.4)'}`,
                            padding: '1.25rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem',
                            opacity: badge.unlocked ? 1 : 0.6
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Award size={20} color={badge.unlocked ? '#22c55e' : '#9ca3af'} />
                            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem' }}>{badge.title}</h3>
                        </div>
                        <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.85rem' }}>{badge.description}</p>
                        <span style={{
                            marginTop: '0.5rem',
                            alignSelf: 'flex-start',
                            fontSize: '0.8rem',
                            padding: '0.25rem 0.7rem',
                            borderRadius: '999px',
                            background: badge.unlocked ? 'rgba(34,197,94,0.15)' : 'rgba(55,65,81,0.7)',
                            color: badge.unlocked ? '#bbf7d0' : '#9ca3af'
                        }}>
                            {badge.unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                    </div>
                ))}
            </div>
            <p style={{ marginTop: '1.5rem', color: '#9ca3af', fontSize: '0.85rem' }}>
                Keep completing tests with good scores and minimal proctoring alerts to unlock more achievements.
            </p>
        </div>
    );
};

const EmployeeSupportView = ({ employee }) => {
    const [tickets, setTickets] = useState([]);
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isLoadingTickets, setIsLoadingTickets] = useState(true);

    useEffect(() => {
        const fetchTickets = async () => {
            if (!employee?.employeeId) return;
            try {
                const res = await fetch(`${API_BASE_URL}/api/tickets?employeeId=${encodeURIComponent(employee.employeeId)}`);
                const data = await res.json();
                if (res.ok) {
                    setTickets(data);
                }
            } catch (e) {
                // eslint-disable-next-line no-console
                console.error('Error fetching tickets:', e);
            } finally {
                setIsLoadingTickets(false);
            }
        };
        fetchTickets();
    }, [employee]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!employee?.employeeId || !employee?.email) return;
        setIsSubmitting(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await fetch(`${API_BASE_URL}/api/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId: employee.employeeId,
                    email: employee.email,
                    subject,
                    description
                })
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to create ticket');
            }
            setTickets(prev => [data, ...prev]);
            setSubject('');
            setDescription('');
            setMessage({ type: 'success', text: 'Support ticket created successfully.' });
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!employee) {
        return <p style={{ marginTop: '2rem', color: '#9ca3af' }}>Loading profile...</p>;
    }

    return (
        <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '1.5rem', alignItems: 'flex-start' }}>
            <div style={{
                background: 'rgba(15,23,42,0.9)',
                borderRadius: '16px',
                border: '1px solid rgba(148,163,184,0.4)',
                padding: '1.5rem'
            }}>
                <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem', marginBottom: '0.75rem' }}>Create Support Ticket</h3>
                <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Facing an issue with tests, camera, or your account? Raise a ticket and HR/Support will get back to you.
                </p>
                {message.text && (
                    <div style={{
                        marginBottom: '0.75rem',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        background: message.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        border: `1px solid ${message.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                        color: message.type === 'success' ? '#bbf7d0' : '#fecaca'
                    }}>
                        {message.text}
                    </div>
                )}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: '#e5e7eb', marginBottom: '0.25rem' }}>Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '0.6rem 0.75rem',
                                borderRadius: '8px',
                                border: '1px solid rgba(148,163,184,0.5)',
                                background: 'rgba(15,23,42,0.8)',
                                color: '#f8fafc',
                                fontSize: '0.85rem'
                            }}
                            placeholder="e.g. Test page not loading"
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: '#e5e7eb', marginBottom: '0.25rem' }}>Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            rows={4}
                            style={{
                                width: '100%',
                                padding: '0.6rem 0.75rem',
                                borderRadius: '8px',
                                border: '1px solid rgba(148,163,184,0.5)',
                                background: 'rgba(15,23,42,0.8)',
                                color: '#f8fafc',
                                fontSize: '0.85rem',
                                resize: 'vertical'
                            }}
                            placeholder="Describe the issue you are facing..."
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            marginTop: '0.5rem',
                            padding: '0.7rem 1rem',
                            borderRadius: '10px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                            color: '#f9fafb',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            opacity: isSubmitting ? 0.7 : 1
                        }}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                    </button>
                </form>
            </div>

            <div style={{
                background: 'rgba(15,23,42,0.9)',
                borderRadius: '16px',
                border: '1px solid rgba(148,163,184,0.4)',
                padding: '1.5rem'
            }}>
                <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem', marginBottom: '0.75rem' }}>My Tickets</h3>
                {isLoadingTickets ? (
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Loading tickets...</p>
                ) : tickets.length === 0 ? (
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>You have not raised any tickets yet.</p>
                ) : (
                    <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                        {tickets.map(ticket => (
                            <div
                                key={ticket._id}
                                style={{
                                    padding: '0.75rem 0',
                                    borderBottom: '1px solid rgba(55,65,81,0.7)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                    <span style={{ color: '#e5e7eb', fontSize: '0.9rem' }}>{ticket.subject}</span>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        padding: '0.15rem 0.6rem',
                                        borderRadius: '999px',
                                        background:
                                            ticket.status === 'Resolved'
                                                ? 'rgba(22,163,74,0.2)'
                                                : ticket.status === 'In Progress'
                                                    ? 'rgba(234,179,8,0.2)'
                                                    : 'rgba(59,130,246,0.2)',
                                        color:
                                            ticket.status === 'Resolved'
                                                ? '#bbf7d0'
                                                : ticket.status === 'In Progress'
                                                    ? '#fef9c3'
                                                    : '#bfdbfe'
                                    }}>
                                        {ticket.status}
                                    </span>
                                </div>
                                <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                                    {ticket.description.length > 100 ? `${ticket.description.slice(0, 100)}...` : ticket.description}
                                </p>
                                <span style={{ fontSize: '0.7rem', color: '#6b7280' }}>
                                    {new Date(ticket.createdAt).toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const EmployeeDashboard = () => {
    const [mainTab, setMainTab] = useState('tests');
    const [tests, setTests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [employee, setEmployee] = useState(null);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [showProfile, setShowProfile] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Notifications State
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notificationFilter, setNotificationFilter] = useState('all');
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

    // Scheduled / upcoming tests
    const upcomingScheduledTests = tests
        .filter(t => t.status === 'Pending' && (t.isScheduled || t.scheduledDate))
        .map(t => {
            const scheduledDateTime = t.scheduledDate
                ? new Date(t.scheduledDate)
                : t.assignedDate
                    ? new Date(t.assignedDate)
                    : null;
            return { ...t, scheduledDateTime };
        })
        .filter(t => t.scheduledDateTime)
        .sort((a, b) => a.scheduledDateTime - b.scheduledDateTime);

    const nextScheduledTest = upcomingScheduledTests[0] || null;

    // Score trend (most recent completed tests)
    const completedSorted = [...completedTests].sort((a, b) => {
        const dateA = a.completedDate || a.assignedDate || 0;
        const dateB = b.completedDate || b.assignedDate || 0;
        return new Date(dateB) - new Date(dateA);
    });

    const recentScoreTrend = completedSorted.slice(0, 5).map(test => {
        const percentage = test.totalMarks ? Math.round(((test.obtainedMarks || 0) / test.totalMarks) * 100) : 0;
        return { ...test, percentage };
    });

    const formatCountdown = (date) => {
        if (!date) return '-';
        const diffMs = new Date(date) - currentTime;
        if (diffMs <= 0) return 'Now';
        const diffSec = Math.floor(diffMs / 1000);
        const hours = Math.floor(diffSec / 3600);
        const minutes = Math.floor((diffSec % 3600) / 60);
        const seconds = diffSec % 60;
        if (hours > 0) {
            return `${hours}h ${minutes}m ${seconds}s`;
        }
        if (minutes > 0) {
            return `${minutes}m ${seconds}s`;
        }
        return `${seconds}s`;
    };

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

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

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
                    <button
                        className={`nav-item ${mainTab === 'tests' ? 'active' : ''}`}
                        onClick={() => setMainTab('tests')}
                        style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: 'inherit', fontSize: 'inherit', fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}
                    >
                        <CheckSquare size={20} /><span>My Tests</span>
                    </button>
                    <button
                        className={`nav-item ${mainTab === 'schedule' ? 'active' : ''}`}
                        onClick={() => setMainTab('schedule')}
                        style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: 'inherit', fontSize: 'inherit', fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}
                    >
                        <Calendar size={20} /><span>Schedule</span>
                    </button>
                    <button
                        className={`nav-item ${mainTab === 'insights' ? 'active' : ''}`}
                        onClick={() => setMainTab('insights')}
                        style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: 'inherit', fontSize: 'inherit', fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}
                    >
                        <TrendingUp size={20} /><span>Insights</span>
                    </button>
                    <button
                        className={`nav-item ${mainTab === 'achievements' ? 'active' : ''}`}
                        onClick={() => setMainTab('achievements')}
                        style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: 'inherit', fontSize: 'inherit', fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}
                    >
                        <Award size={20} /><span>Achievements</span>
                    </button>
                    <button onClick={() => setShowProfile(true)} className="nav-item" style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: 'inherit', fontSize: 'inherit', fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}>
                        <User size={20} /><span>My Profile</span>
                    </button>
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
                                    <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                            <h3 style={{ margin: 0, fontSize: '1rem', color: '#f8fafc' }}>Notifications</h3>
                                            <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={16} /></button>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                {['all', 'tests', 'hr', 'system'].map(key => {
                                                    const labelMap = { all: 'All', tests: 'Tests', hr: 'HR', system: 'System' };
                                                    const isActive = notificationFilter === key;
                                                    return (
                                                        <button
                                                            key={key}
                                                            onClick={() => setNotificationFilter(key)}
                                                            style={{
                                                                border: 'none',
                                                                borderRadius: '999px',
                                                                padding: '0.15rem 0.6rem',
                                                                fontSize: '0.7rem',
                                                                cursor: 'pointer',
                                                                background: isActive ? 'rgba(59,130,246,0.2)' : 'transparent',
                                                                color: isActive ? '#bfdbfe' : '#9ca3af'
                                                            }}
                                                        >
                                                            {labelMap[key]}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            {unreadCount > 0 && (
                                                <button
                                                    onClick={async () => {
                                                        // Mark all as read by reusing existing endpoint
                                                        const unread = notifications.filter(n => !n.isRead);
                                                        for (const n of unread) {
                                                            try {
                                                                await fetch(`${API_BASE_URL}/api/notifications/${n._id}/read`, { method: 'PUT' });
                                                            } catch (e) {
                                                                // ignore per-notification error
                                                            }
                                                        }
                                                        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                                                    }}
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#60a5fa',
                                                        cursor: 'pointer',
                                                        fontSize: '0.8rem'
                                                    }}
                                                >
                                                    Mark all as read
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                        {notifications.length > 0 ? (
                                            notifications
                                                .filter(note => {
                                                    if (notificationFilter === 'all') return true;
                                                    if (notificationFilter === 'tests') return note.sender === 'System' || note.type === 'alert';
                                                    if (notificationFilter === 'hr') return note.sender === 'HR';
                                                    if (notificationFilter === 'system') return note.sender === 'System';
                                                    return true;
                                                })
                                                .map(note => (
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

                    {/* Schedule and Insights are now separate main tabs; keep this area for quick stats only */}

                    {/* Main tab content */}
                    {mainTab === 'tests' && (
                        <EmployeeTestsView tests={tests} onStartTest={handleStartTest} />
                    )}
                    {mainTab === 'schedule' && (
                        <EmployeeScheduleView
                            upcomingScheduledTests={upcomingScheduledTests}
                            nextScheduledTest={nextScheduledTest}
                            formatCountdown={formatCountdown}
                        />
                    )}
                    {mainTab === 'insights' && (
                        <EmployeeInsightsView
                            topicEntries={topicEntries}
                            bestTopic={bestTopic}
                            weakestTopic={weakestTopic}
                            recentScoreTrend={recentScoreTrend}
                            totalProctorAlerts={totalProctorAlerts}
                        />
                    )}
                    {mainTab === 'achievements' && (
                        <EmployeeAchievementsView
                            completedTests={completedTests}
                            totalProctorAlerts={totalProctorAlerts}
                        />
                    )}
                    {mainTab === 'support' && (
                        <EmployeeSupportView employee={employee} />
                    )}
                </div>
            </main>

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
