import React, { useState } from 'react';
import { Calendar, Clock, Save, X, CheckCircle, AlertCircle } from 'lucide-react';
import './DashboardPage.css';
import { API_BASE_URL } from '../config';

const ScheduleTestForm = ({ employee, employees, onClose }) => {
    // Normalize target employees similar to AssignTestForm
    const hasEmployeesArray = Array.isArray(employees) && employees.length > 0;
    const hasSingleEmployee = !!employee;
    const targetEmployees = hasEmployeesArray ? employees : (hasSingleEmployee ? [employee] : []);
    const isBulk = targetEmployees.length > 1;
    const primaryEmployee = targetEmployees[0] || null;

    const [formData, setFormData] = useState({
        topic: '',
        level: '',
        testType: '',
        totalMarks: '',
        passingMarks: '',
        numberOfQuestions: '',
        timeDuration: '',
        scheduledDate: '',
        scheduledTime: ''
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isLoading, setIsLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        // Validate scheduled date/time
        const scheduledDateTime = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`);
        if (scheduledDateTime <= new Date()) {
            setMessage({ type: 'error', text: 'Scheduled date and time must be in the future' });
            setIsLoading(false);
            return;
        }

        // Safety check: ensure we actually have employees to schedule for
        if (!targetEmployees.length) {
            setMessage({ type: 'error', text: 'No employees selected for test scheduling.' });
            setIsLoading(false);
            return;
        }

        const payload = isBulk
            ? {
                employees: targetEmployees.map(emp => ({
                    employeeId: emp?.employeeId,
                    fullName: emp?.fullName,
                    email: emp?.email,
                    phone: emp?.phone
                })),
                ...formData,
                isScheduled: true,
                scheduledDate: scheduledDateTime
            }
            : {
                employeeId: primaryEmployee?.employeeId,
                employeeName: primaryEmployee?.fullName,
                email: primaryEmployee?.email,
                phone: primaryEmployee?.phone,
                ...formData,
                isScheduled: true,
                scheduledDate: scheduledDateTime
            };

        try {
            const response = await fetch(`${API_BASE_URL}/api/tests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to schedule test');
            }

            setMessage({ type: 'success', text: isBulk ? `Test scheduled for ${targetEmployees.length} employees!` : 'Test scheduled successfully!' });
            setTimeout(() => {
                onClose();
            }, 2000);

        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    // Get minimum date (today)
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="assign-test-form">
            <div className="form-header">
                <h2>{isBulk ? 'Schedule Bulk Test' : 'Schedule Test'}</h2>
                <p>
                    {isBulk
                        ? `Scheduling test for ${targetEmployees.length} employees.`
                        : primaryEmployee
                            ? `Schedule a test for ${primaryEmployee.fullName}`
                            : 'Schedule a test'}
                </p>
            </div>

            {message.text && (
                <div className={`message-box ${message.type}`} style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                    color: message.type === 'success' ? '#10b981' : '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {!isBulk && primaryEmployee && (
                    <div className="form-section">
                        <h3>Employee Details (Read-Only)</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Name</label>
                                <input type="text" value={primaryEmployee.fullName} readOnly className="readonly-input" />
                            </div>
                            <div className="form-group">
                                <label>Employee ID</label>
                                <input type="text" value={primaryEmployee.employeeId} readOnly className="readonly-input" />
                            </div>
                        </div>
                    </div>
                )}

                <div className="form-section">
                    <h3>Test Details</h3>
                    <div className="form-group">
                        <label>Topic *</label>
                        <input type="text" name="topic" value={formData.topic} onChange={handleInputChange} required placeholder="e.g. React JS Basics" />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Level *</label>
                            <select name="level" value={formData.level} onChange={handleInputChange} required>
                                <option value="">Select Level</option>
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Test Type *</label>
                            <select name="testType" value={formData.testType} onChange={handleInputChange} required>
                                <option value="">Select Type</option>
                                <option value="MCQ">MCQ</option>
                                <option value="Coding">Coding</option>
                                <option value="Mixed">Mixed</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Total Marks *</label>
                            <input type="number" name="totalMarks" value={formData.totalMarks} onChange={handleInputChange} required placeholder="e.g. 100" />
                        </div>
                        <div className="form-group">
                            <label>Passing Marks *</label>
                            <input type="number" name="passingMarks" value={formData.passingMarks} onChange={handleInputChange} required placeholder="e.g. 40" />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>No. of Questions *</label>
                            <input type="number" name="numberOfQuestions" value={formData.numberOfQuestions} onChange={handleInputChange} required placeholder="e.g. 20" />
                        </div>
                        <div className="form-group">
                            <label>Duration (mins) *</label>
                            <input type="number" name="timeDuration" value={formData.timeDuration} onChange={handleInputChange} required placeholder="e.g. 45" />
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={20} /> Schedule Information
                    </h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Schedule Date *</label>
                            <input 
                                type="date" 
                                name="scheduledDate" 
                                value={formData.scheduledDate} 
                                onChange={handleInputChange} 
                                required 
                                min={today}
                            />
                        </div>
                        <div className="form-group">
                            <label>Schedule Time *</label>
                            <input 
                                type="time" 
                                name="scheduledTime" 
                                value={formData.scheduledTime} 
                                onChange={handleInputChange} 
                                required 
                            />
                        </div>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                        The test will be automatically assigned to employees at the scheduled time. Email reminders will be sent 1 hour before.
                    </p>
                </div>

                <div className="form-actions">
                    <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
                    <button type="submit" className="submit-btn" disabled={isLoading}>
                        {isLoading ? 'Scheduling...' : 'Schedule Test'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ScheduleTestForm;
