import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Award, AlertTriangle, Calendar, Download } from 'lucide-react';
import { API_BASE_URL } from '../config';
import './DashboardPage.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const AdvancedAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('all'); // 'all', 'week', 'month'

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/reports/dashboard`);
            const data = await response.json();
            setAnalytics(data);
        } catch (error) {
            console.error("Error loading analytics:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <div style={{ color: '#fff', textAlign: 'center', padding: '2rem' }}>Loading Analytics...</div>;
    }

    if (!analytics) {
        return <div style={{ color: '#ef4444', textAlign: 'center' }}>Failed to load analytics.</div>;
    }

    const { stats, recentTests } = analytics;

    // Process data for charts
    const performanceData = recentTests
        .filter(t => t.status === 'Completed')
        .map(t => ({
            name: t.employeeName?.split(' ')[0] || 'Unknown',
            score: Math.round((t.obtainedMarks / t.totalMarks) * 100),
            marks: t.obtainedMarks
        }))
        .slice(0, 10);

    const violationData = recentTests.map(t => ({
        name: t.employeeName?.split(' ')[0] || 'Unknown',
        tabSwitches: t.proctoringLogs?.filter(l => l.logType === 'TAB_SWITCH').length || 0,
        faceIssues: t.proctoringLogs?.filter(l => l.logType === 'FACE_ISSUE').length || 0,
        noiseDetected: t.proctoringLogs?.filter(l => l.logType === 'NOISE_DETECTED').length || 0
    })).slice(0, 10);

    const statusDistribution = [
        { name: 'Completed', value: stats.completedTests, color: '#10b981' },
        { name: 'Pending', value: stats.pendingTests, color: '#f59e0b' }
    ];

    // Calculate trends
    const completedByDate = recentTests
        .filter(t => t.status === 'Completed')
        .reduce((acc, test) => {
            const date = new Date(test.assignedDate).toLocaleDateString();
            acc[date] = (acc[date] || 0) + 1;
            return acc;
        }, {});

    const trendData = Object.entries(completedByDate)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-7);

    // Department-wise analytics (if available)
    const departmentData = recentTests.reduce((acc, test) => {
        // Assuming we can extract department from employee data
        const dept = 'General'; // Placeholder - would need employee data
        if (!acc[dept]) {
            acc[dept] = { completed: 0, pending: 0, totalScore: 0, count: 0 };
        }
        if (test.status === 'Completed') {
            acc[dept].completed++;
            acc[dept].totalScore += (test.obtainedMarks / test.totalMarks) * 100;
            acc[dept].count++;
        } else {
            acc[dept].pending++;
        }
        return acc;
    }, {});

    const departmentChartData = Object.entries(departmentData).map(([name, data]) => ({
        name,
        completed: data.completed,
        pending: data.pending,
        avgScore: data.count > 0 ? Math.round(data.totalScore / data.count) : 0
    }));

    return (
        <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ color: '#f8fafc', margin: 0 }}>Advanced Analytics Dashboard</h1>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        style={{
                            padding: '0.5rem 1rem',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px',
                            color: '#fff',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="all">All Time</option>
                        <option value="week">Last Week</option>
                        <option value="month">Last Month</option>
                    </select>
                    <button
                        onClick={() => window.print()}
                        style={{
                            padding: '0.5rem 1rem',
                            background: '#6366f1',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <Download size={18} /> Export
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="stat-card" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <TrendingUp size={24} color="#818cf8" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Total Tests</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{stats?.totalTests || 0}</p>
                </div>

                <div className="stat-card" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <Award size={24} color="#10b981" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Avg Score</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{stats?.avgScore || 0}%</p>
                </div>

                <div className="stat-card" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <Users size={24} color="#f59e0b" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Participants</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>{new Set(recentTests.map(t => t.employeeId)).size}</p>
                </div>

                <div className="stat-card" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <AlertTriangle size={24} color="#ef4444" />
                        <h3 style={{ color: '#cbd5e1', margin: 0, fontSize: '0.9rem' }}>Violations</h3>
                    </div>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', margin: 0 }}>
                        {recentTests.reduce((sum, t) => sum + (t.proctoringLogs?.length || 0), 0)}
                    </p>
                </div>
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Performance Chart */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Top Performers</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={performanceData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip 
                                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                labelStyle={{ color: '#f8fafc' }}
                            />
                            <Legend />
                            <Bar dataKey="score" fill="#6366f1" name="Score %" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Status Distribution */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Test Status Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={statusDistribution}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {statusDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Trend Chart */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Completion Trends</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="date" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip 
                                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                labelStyle={{ color: '#f8fafc' }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} name="Completed Tests" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Violations Chart */}
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Proctoring Violations</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={violationData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip 
                                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                labelStyle={{ color: '#f8fafc' }}
                            />
                            <Legend />
                            <Bar dataKey="tabSwitches" fill="#ef4444" name="Tab Switches" />
                            <Bar dataKey="faceIssues" fill="#f59e0b" name="Face Issues" />
                            <Bar dataKey="noiseDetected" fill="#8b5cf6" name="Noise Detected" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Department Analytics */}
            {departmentChartData.length > 0 && (
                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '2rem' }}>
                    <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Department Performance</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={departmentChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip 
                                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                labelStyle={{ color: '#f8fafc' }}
                            />
                            <Legend />
                            <Bar dataKey="completed" fill="#10b981" name="Completed" />
                            <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
                            <Bar dataKey="avgScore" fill="#6366f1" name="Avg Score %" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default AdvancedAnalytics;
