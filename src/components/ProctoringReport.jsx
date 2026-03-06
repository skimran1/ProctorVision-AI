import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, Camera, Mic, Monitor, X, Download, Calendar } from 'lucide-react';
import { API_BASE_URL } from '../config';
import './DashboardPage.css';

const ProctoringReport = ({ testId, onClose }) => {
    const [test, setTest] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [riskScore, setRiskScore] = useState(0);

    useEffect(() => {
        fetchTestDetails();
    }, [testId]);

    const fetchTestDetails = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/tests?testId=${testId}`);
            if (response.ok) {
                const tests = await response.json();
                const testData = tests.find(t => t._id === testId) || tests[0];
                setTest(testData);
                calculateRiskScore(testData);
            }
        } catch (error) {
            console.error("Error fetching test details:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const calculateRiskScore = (testData) => {
        if (!testData || !testData.proctoringLogs) {
            setRiskScore(0);
            return;
        }

        let score = 0;
        const logs = testData.proctoringLogs;

        // Tab switches: 30 points each
        const tabSwitches = logs.filter(l => l.logType === 'TAB_SWITCH').length;
        score += tabSwitches * 30;

        // Face issues: 25 points each
        const faceIssues = logs.filter(l => l.logType === 'FACE_ISSUE').length;
        score += faceIssues * 25;

        // Noise detected: 10 points each
        const noiseDetected = logs.filter(l => l.logType === 'NOISE_DETECTED').length;
        score += noiseDetected * 10;

        // Security violations: 50 points each
        const securityViolations = logs.filter(l => l.logType === 'SECURITY_VIOLATION').length;
        score += securityViolations * 50;

        // Cap at 100
        score = Math.min(score, 100);
        setRiskScore(score);
    };

    if (isLoading) {
        return (
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px' }}>
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>Loading report...</div>
                </div>
            </div>
        );
    }

    if (!test) {
        return (
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px' }}>
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>Test not found</div>
                </div>
            </div>
        );
    }

    const logs = test.proctoringLogs || [];
    const groupedLogs = logs.reduce((acc, log) => {
        const date = new Date(log.timestamp).toLocaleTimeString();
        if (!acc[date]) acc[date] = [];
        acc[date].push(log);
        return acc;
    }, {});

    const getRiskLevel = (score) => {
        if (score >= 70) return { level: 'High', color: '#ef4444' };
        if (score >= 40) return { level: 'Medium', color: '#f59e0b' };
        return { level: 'Low', color: '#10b981' };
    };

    const riskLevel = getRiskLevel(riskScore);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto' }}>
                <div className="modal-header" style={{ position: 'sticky', top: 0, background: '#1e293b', zIndex: 10, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#f8fafc' }}>Proctoring Report</h2>
                        <p style={{ margin: '0.5rem 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
                            {test.employeeName} - {test.topic}
                        </p>
                    </div>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <div style={{ padding: '1.5rem' }}>
                    {/* Risk Score Card */}
                    <div style={{
                        background: `rgba(${riskLevel.color === '#ef4444' ? '239, 68, 68' : riskLevel.color === '#f59e0b' ? '245, 158, 11' : '16, 185, 129'}, 0.1)`,
                        border: `1px solid ${riskLevel.color}`,
                        borderRadius: '12px',
                        padding: '1.5rem',
                        marginBottom: '2rem',
                        textAlign: 'center'
                    }}>
                        <h3 style={{ color: '#94a3b8', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Risk Score</h3>
                        <div style={{ fontSize: '3rem', fontWeight: 'bold', color: riskLevel.color, marginBottom: '0.5rem' }}>
                            {riskScore}
                        </div>
                        <div style={{
                            display: 'inline-block',
                            padding: '0.5rem 1rem',
                            background: riskLevel.color,
                            color: 'white',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                            fontWeight: '600'
                        }}>
                            {riskLevel.level} Risk
                        </div>
                    </div>

                    {/* Summary Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                            <Monitor size={24} color="#ef4444" style={{ marginBottom: '0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                {logs.filter(l => l.logType === 'TAB_SWITCH').length}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Tab Switches</div>
                        </div>
                        <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                            <Camera size={24} color="#f59e0b" style={{ marginBottom: '0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                {logs.filter(l => l.logType === 'FACE_ISSUE').length}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Face Issues</div>
                        </div>
                        <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                            <Mic size={24} color="#8b5cf6" style={{ marginBottom: '0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                {logs.filter(l => l.logType === 'NOISE_DETECTED').length}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Noise Events</div>
                        </div>
                        <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                            <AlertTriangle size={24} color="#ef4444" style={{ marginBottom: '0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                {logs.filter(l => l.logType === 'SECURITY_VIOLATION').length}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Security Violations</div>
                        </div>
                    </div>

                    {/* Timeline View */}
                    <div>
                        <h3 style={{ color: '#f8fafc', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={20} /> Event Timeline
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {Object.entries(groupedLogs).map(([time, timeLogs]) => (
                                <div key={time} style={{
                                    background: 'rgba(30, 41, 59, 0.5)',
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    borderLeft: '3px solid #6366f1'
                                }}>
                                    <div style={{ color: '#818cf8', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '600' }}>
                                        {time}
                                    </div>
                                    {timeLogs.map((log, idx) => {
                                        const getIcon = () => {
                                            switch (log.logType) {
                                                case 'TAB_SWITCH': return <Monitor size={16} color="#ef4444" />;
                                                case 'FACE_ISSUE': return <Camera size={16} color="#f59e0b" />;
                                                case 'NOISE_DETECTED': return <Mic size={16} color="#8b5cf6" />;
                                                case 'SECURITY_VIOLATION': return <AlertTriangle size={16} color="#ef4444" />;
                                                default: return <AlertTriangle size={16} />;
                                            }
                                        };
                                        return (
                                            <div key={idx} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                padding: '0.5rem',
                                                background: 'rgba(255,255,255,0.05)',
                                                borderRadius: '4px',
                                                marginTop: '0.5rem',
                                                color: '#cbd5e1'
                                            }}>
                                                {getIcon()}
                                                <span style={{ fontSize: '0.9rem' }}>{log.message}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                            {logs.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                                    No proctoring events recorded
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Video Recording */}
                    {test.videoRecordingPath && (
                        <div style={{ marginTop: '2rem' }}>
                            <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Recorded Session</h3>
                            <video
                                controls
                                src={`${API_BASE_URL}/${test.videoRecordingPath}`}
                                style={{ width: '100%', borderRadius: '8px', background: '#000' }}
                            >
                                Your browser does not support video playback.
                            </video>
                        </div>
                    )}

                    {/* Test Details */}
                    <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(30, 41, 59, 0.5)', borderRadius: '8px' }}>
                        <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Test Information</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', color: '#cbd5e1' }}>
                            <div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Score</div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                    {test.obtainedMarks} / {test.totalMarks}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Status</div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: test.status === 'Completed' ? '#10b981' : '#f59e0b' }}>
                                    {test.status}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Assigned Date</div>
                                <div style={{ fontSize: '1rem', color: '#f8fafc' }}>
                                    {new Date(test.assignedDate).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProctoringReport;
