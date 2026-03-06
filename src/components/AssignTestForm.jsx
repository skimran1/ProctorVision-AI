import React, { useState } from 'react';
import { Save, X, CheckCircle, AlertCircle } from 'lucide-react';
import './DashboardPage.css';
import { API_BASE_URL } from '../config';

const AssignTestForm = ({ employee, employees, onClose }) => {
    // Normalize target employees for both single and bulk flows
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
        timeDuration: ''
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

        // Safety check: if we somehow have no target employees, abort gracefully
        if (!targetEmployees.length) {
            setMessage({ type: 'error', text: 'No employees selected for test assignment.' });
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
                ...formData
            }
            : {
                employeeId: primaryEmployee?.employeeId,
                employeeName: primaryEmployee?.fullName,
                email: primaryEmployee?.email,
                phone: primaryEmployee?.phone,
                ...formData
            };

        try {
            const response = await fetch(`${API_BASE_URL}/api/tests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to assign test');
            }

            setMessage({ type: 'success', text: isBulk ? `Test assigned to ${targetEmployees.length} employees!` : 'Test assigned successfully!' });
            setTimeout(() => {
                onClose();
            }, 2000);

        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="assign-test-form">
            <div className="form-header">
                <h2>{isBulk ? 'Bulk Assignment' : 'Assign Test'}</h2>
                <p>
                    {isBulk
                        ? `Assigning new test to ${targetEmployees.length} selected candidates.`
                        : primaryEmployee
                            ? `Assign a new test to ${primaryEmployee.fullName}`
                            : 'Assign a new test'}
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
                        <div className="form-row">
                            <div className="form-group">
                                <label>Email</label>
                                <input type="text" value={primaryEmployee.email} readOnly className="readonly-input" />
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                <input type="text" value={primaryEmployee.phone} readOnly className="readonly-input" />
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

                <div className="form-actions">
                    <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
                    <button type="submit" className="submit-btn" disabled={isLoading}>
                        {isLoading ? 'Assigning...' : 'Assign Test'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AssignTestForm;
