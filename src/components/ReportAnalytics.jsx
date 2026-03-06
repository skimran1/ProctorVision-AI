import React, { useEffect, useState } from 'react';
import { BarChart, Clock, CheckCircle, Search, Filter, MessageCircle, X, Send, Eye, Download } from 'lucide-react';
import { API_BASE_URL } from '../config';
import ProctoringReport from './ProctoringReport';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import './DashboardPage.css';

const ReportAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [showCompleted, setShowCompleted] = useState(true);
    const [showPending, setShowPending] = useState(true);

    // Message Modal State
    const [showMessageModal, setShowMessageModal] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [messageText, setMessageText] = useState('');
    
    // Proctoring Report State
    const [showProctoringReport, setShowProctoringReport] = useState(false);
    const [selectedTestId, setSelectedTestId] = useState(null);

    // Export functions
    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Test Analytics Report', 14, 22);
        doc.setFontSize(12);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
        
        let y = 40;
        doc.setFontSize(14);
        doc.text('Summary Statistics', 14, y);
        y += 10;
        doc.setFontSize(10);
        doc.text(`Total Tests: ${stats?.totalTests || 0}`, 14, y);
        y += 7;
        doc.text(`Completed: ${stats?.completedTests || 0}`, 14, y);
        y += 7;
        doc.text(`Pending: ${stats?.pendingTests || 0}`, 14, y);
        y += 7;
        doc.text(`Average Score: ${stats?.avgScore || 0}%`, 14, y);
        y += 15;

        doc.setFontSize(14);
        doc.text('Recent Tests', 14, y);
        y += 10;
        doc.setFontSize(10);
        
        recentTests.slice(0, 20).forEach((test, idx) => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(`${idx + 1}. ${test.employeeName} - ${test.topic}`, 14, y);
            y += 7;
            doc.text(`   Score: ${test.obtainedMarks}/${test.totalMarks} | Status: ${test.status}`, 20, y);
            y += 7;
        });

        doc.save(`test-report-${Date.now()}.pdf`);
    };

    const exportToExcel = () => {
        const worksheetData = recentTests.map(test => ({
            'Employee Name': test.employeeName,
            'Email': test.email,
            'Topic': test.topic,
            'Level': test.level,
            'Score': `${test.obtainedMarks}/${test.totalMarks}`,
            'Percentage': test.totalMarks > 0 ? Math.round((test.obtainedMarks / test.totalMarks) * 100) : 0,
            'Status': test.status,
            'Assigned Date': new Date(test.assignedDate).toLocaleString(),
            'Violations': test.proctoringLogs?.length || 0
        }));

        const worksheet = XLSX.utils.json_to_sheet(worksheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Results');
        XLSX.writeFile(workbook, `test-report-${Date.now()}.xlsx`);
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/reports/dashboard`);
            const data = await response.json();
            setAnalytics(data);
        } catch (error) {
            console.error("Error loading reports:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div style={{ color: '#fff', textAlign: 'center', padding: '2rem' }}>Loading Reports...</div>;
    if (!analytics) return <div style={{ color: '#ef4444', textAlign: 'center' }}>Failed to load reports.</div>;



    const { stats, recentTests } = analytics;

    // Filter Logic
    const filteredTests = recentTests.filter(test => {
        const matchesSearch = (test.employeeName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (test.topic?.toLowerCase() || '').includes(searchTerm.toLowerCase());

        const isCompleted = test.status === 'Completed';
        const isPending = test.status === 'Pending';

        if (showCompleted && showPending) return matchesSearch;
        if (showCompleted && isCompleted) return matchesSearch;
        if (showPending && isPending) return matchesSearch;
        return false;
    });

    const handleSendMessage = async () => {
        if (!messageText.trim() || !selectedStudent) return;
        try {
            const recipientId = selectedStudent.employeeId; // Assuming test object has employeeId or we can fetch it? 
            // The recentTests object might not have employeeId populated directly if not requested.
            // Let's check backend: app.get("/api/reports/dashboard") does NOT populate explicit employeeId but test schema stores it.
            // Wait, Test schema has employeeId field.

            await fetch(`${API_BASE_URL}/api/notifications`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    recipientId: selectedStudent.employeeId, // Ensure backend provides this in reports
                    message: messageText,
                    type: 'info'
                })
            });
            alert("Message sent successfully!");
            setShowMessageModal(false);
            setMessageText('');
            setSelectedStudent(null);
        } catch (error) {
            console.error("Error sending message:", error);
            alert("Failed to send message.");
        }
    };

    return (
        <div style={{ padding: '1rem' }}>
            <h1 style={{ color: '#f8fafc', marginBottom: '1.5rem' }}>Recruitment Analytics</h1>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <BarChart size={24} color="#818cf8" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Total Tests</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{stats?.totalTests || 0}</p>
                </div>

                <div className="card" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <CheckCircle size={24} color="#10b981" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Completed</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{stats?.completedTests || 0}</p>
                </div>

                <div className="card" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <Clock size={24} color="#f59e0b" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Pending</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{stats?.pendingTests || 0}</p>
                </div>

                <div className="card" style={{ background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <BarChart size={24} color="#ec4899" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Avg Score</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{stats?.avgScore || 0}%</p>
                </div>
            </div>

            {/* Filters and Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h2 style={{ color: '#f8fafc', margin: 0, fontSize: '1.2rem' }}>Recent Student Performance</h2>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {/* Search Bar */}
                    <div style={{ position: 'relative' }}>
                        <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                            type="text"
                            placeholder="Search student or topic..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                padding: '0.5rem 0.5rem 0.5rem 2.5rem',
                                borderRadius: '8px',
                                color: '#fff',
                                width: '250px'
                            }}
                        />
                    </div>

                    {/* Checkbox Filters */}
                    <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={showCompleted}
                                onChange={(e) => setShowCompleted(e.target.checked)}
                                style={{ accentColor: '#10b981' }}
                            />
                            Completed
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={showPending}
                                onChange={(e) => setShowPending(e.target.checked)}
                                style={{ accentColor: '#f59e0b' }}
                            />
                            Pending
                        </label>
                    </div>
                </div>
            </div>

            {/* Recent Activity Table */}
            <div className="table-container" style={{ background: 'rgba(30, 41, 59, 0.5)', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', color: '#cbd5e1' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255, 255, 255, 0.05)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem' }}>Candidate</th>
                            <th style={{ padding: '1rem' }}>Topic</th>
                            <th style={{ padding: '1rem' }}>Score</th>
                            <th style={{ padding: '1rem' }}>Tab Switches</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Date</th>
                            <th style={{ padding: '1rem' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTests.length > 0 ? (
                            filteredTests.map((test) => (
                                <tr key={test._id} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                                    <td style={{ padding: '1rem', color: '#f8fafc' }}>{test.employeeName}</td>
                                    <td style={{ padding: '1rem' }}>{test.topic}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {test.status === 'Completed' ? (
                                            <span style={{
                                                color: (test.obtainedMarks / test.totalMarks) > 0.7 ? '#10b981' :
                                                    (test.obtainedMarks / test.totalMarks) > 0.4 ? '#f59e0b' : '#ef4444',
                                                fontWeight: 'bold'
                                            }}>
                                                {test.obtainedMarks} / {test.totalMarks}
                                            </span>
                                        ) : (
                                            <span style={{ color: '#94a3b8' }}>-</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                                        <span style={{
                                            color: (test.proctoringLogs?.filter(l => l.logType === 'TAB_SWITCH').length || 0) > 0 ? '#ef4444' : '#94a3b8',
                                            fontWeight: (test.proctoringLogs?.filter(l => l.logType === 'TAB_SWITCH').length || 0) > 0 ? 'bold' : 'normal'
                                        }}>
                                            {test.proctoringLogs?.filter(l => l.logType === 'TAB_SWITCH').length || 0}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            background: test.status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                            color: test.status === 'Completed' ? '#10b981' : '#f59e0b'
                                        }}>
                                            {test.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                                        {new Date(test.assignedDate).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => { setSelectedTestId(test._id); setShowProctoringReport(true); }}
                                                style={{ background: 'transparent', border: 'none', color: '#f59e0b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                                title="View Proctoring Report"
                                            >
                                                <Eye size={18} /> Report
                                            </button>
                                            <button
                                                onClick={() => { setSelectedStudent(test); setShowMessageModal(true); }}
                                                style={{ background: 'transparent', border: 'none', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                            >
                                                <MessageCircle size={18} /> Message
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                                    No tests found matching your filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {/* Message Modal */}
            {showMessageModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div style={{
                        background: '#1e293b', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '500px',
                        border: '1px solid rgba(255,255,255,0.1)', color: 'white'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>Message to {selectedStudent?.employeeName}</h2>
                            <button onClick={() => setShowMessageModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={24} /></button>
                        </div>
                        <textarea
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            placeholder="Type your feedback or message here..."
                            rows={5}
                            style={{
                                width: '100%', padding: '1rem', borderRadius: '8px', background: 'rgba(0,0,0,0.2)',
                                border: '1px solid rgba(255,255,255,0.1)', color: 'white', marginBottom: '1.5rem', resize: 'vertical'
                            }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button onClick={() => setShowMessageModal(false)} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={handleSendMessage} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', background: '#6366f1', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Send size={18} /> Send
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Proctoring Report Modal */}
            {showProctoringReport && selectedTestId && (
                <ProctoringReport
                    testId={selectedTestId}
                    onClose={() => {
                        setShowProctoringReport(false);
                        setSelectedTestId(null);
                    }}
                />
            )}
        </div>
    );
};

export default ReportAnalytics;
