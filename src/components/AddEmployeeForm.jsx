import React, { useState } from 'react';
import { Upload, Save, X, CheckCircle, AlertCircle } from 'lucide-react';
import './DashboardPage.css';
import { API_BASE_URL } from '../config';

const AddEmployeeForm = ({ onClose, onAdd }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        department: '',
        designation: '',
        roleType: 'Full-time',
        joiningDate: '',
        workLocation: '',
        gender: '',
        address: '',
        emergencyName: '',
        emergencyNumber: '',
        employeeId: '',
        profilePhoto: null
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [createdCreds, setCreatedCreds] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, profilePhoto: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });
        setCreatedCreds(null);

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key === 'profilePhoto' && formData[key]) {
                data.append(key, formData[key]);
            } else if (key !== 'profilePhoto') {
                data.append(key, formData[key]);
            }
        });
        data.append('systemRole', 'employee'); // Hardcoded role

        try {
            const response = await fetch(`${API_BASE_URL}/api/employees`, {
                method: 'POST',
                body: data,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to create employee');
            }

            setMessage({
                type: result.inviteLink ? 'warning' : 'success',
                text: result.message || 'Employee created successfully.',
                inviteLink: result.inviteLink
            });
            setCreatedCreds({
                employeeId: result.employeeId,
                inviteLink: result.inviteLink
            });

            // Reset form (keep minimal reset to avoid losing all context unexpectedly)
            setFormData({
                fullName: '',
                email: '',
                phone: '',
                department: '',
                designation: '',
                roleType: 'Full-time',
                joiningDate: '',
                workLocation: '',
                gender: '',
                address: '',
                emergencyName: '',
                emergencyNumber: '',
                employeeId: '',
                profilePhoto: null
            });

        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="add-employee-form">
            <div className="form-header">
                <h2>Add New Employee</h2>
                <p>Enter employee details to create a new record.</p>
            </div>

            {message.text && (
                <div className={`message-box ${message.type}`} style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : message.type === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : message.type === 'warning' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                    color: message.type === 'success' ? '#10b981' : message.type === 'warning' ? '#f59e0b' : '#ef4444',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '0.5rem'
                }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        {message.text}
                    </span>
                </div>
            )}

            {createdCreds && (
                <div className="creds-box" style={{
                    background: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1.5rem'
                }}>
                    <h4 style={{ color: '#818cf8', margin: '0 0 0.5rem 0' }}>Employee Created</h4>
                    <p style={{ margin: '0.25rem 0', color: '#e2e8f0' }}>
                        <strong>Employee ID:</strong> {createdCreds.employeeId}
                    </p>
                    {createdCreds.inviteLink ? (
                        <>
                            <p style={{ margin: '0.5rem 0 0.25rem 0', color: '#f59e0b' }}>Invite email could not be sent. Share this link so they can set their password:</p>
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                <input type="text" readOnly value={createdCreds.inviteLink} style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#e2e8f0' }} />
                                <button type="button" onClick={() => navigator.clipboard.writeText(createdCreds.inviteLink)} style={{ padding: '0.5rem 0.75rem', background: '#6366f1', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer' }}>Copy link</button>
                            </div>
                        </>
                    ) : (
                        <p style={{ margin: '0.25rem 0', color: '#e2e8f0' }}>
                            An email has been sent to the employee to set their password.
                        </p>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} className="employee-grid-form">
                {/* Personal Details */}
                <div className="form-section">
                    <h3>Personal Details</h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Full Name *</label>
                            <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                            <label>Email *</label>
                            <input type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Phone Number *</label>
                            <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group">
                            <label>Employee ID *</label>
                            <input type="text" name="employeeId" value={formData.employeeId} onChange={handleInputChange} required placeholder="e.g. EMP-001" />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Gender</label>
                            <select name="gender" value={formData.gender} onChange={handleInputChange}>
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Employment Details */}
                <div className="form-section">
                    <h3>Employment Details</h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Department *</label>
                            <select name="department" value={formData.department} onChange={handleInputChange} required>
                                <option value="">Select Department</option>
                                <option value="IT">IT</option>
                                <option value="HR">HR</option>
                                <option value="Sales">Sales</option>
                                <option value="Marketing">Marketing</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Designation *</label>
                            <select name="designation" value={formData.designation} onChange={handleInputChange} required>
                                <option value="">Select Designation</option>
                                <option value="Developer">Developer</option>
                                <option value="Manager">Manager</option>
                                <option value="Analyst">Analyst</option>
                                <option value="Intern">Intern</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Role Type *</label>
                            <select name="roleType" value={formData.roleType} onChange={handleInputChange} required>
                                <option value="">Select Role Type</option>
                                <option value="Full Time">Full Time</option>
                                <option value="Part Time">Part Time</option>
                                <option value="Contract">Contract</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Joining Date *</label>
                            <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleInputChange} required />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Work Location</label>
                            <input type="text" name="workLocation" value={formData.workLocation} onChange={handleInputChange} placeholder="e.g. New York Office" />
                        </div>
                    </div>
                </div>

                {/* Additional Details */}
                <div className="form-section">
                    <h3>Additional Details</h3>
                    <div className="form-group">
                        <label>Address</label>
                        <textarea name="address" value={formData.address} onChange={handleInputChange} rows="3"></textarea>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Emergency Contact Name</label>
                            <input type="text" name="emergencyName" value={formData.emergencyName} onChange={handleInputChange} />
                        </div>
                        <div className="form-group">
                            <label>Emergency Contact Number</label>
                            <input type="tel" name="emergencyNumber" value={formData.emergencyNumber} onChange={handleInputChange} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Profile Photo</label>
                        <div className="file-upload-wrapper">
                            <input type="file" id="profilePhoto" onChange={handleFileChange} accept="image/*" hidden />
                            <label htmlFor="profilePhoto" className="file-upload-label">
                                <Upload size={20} />
                                <span>{formData.profilePhoto ? formData.profilePhoto.name : "Choose File"}</span>
                            </label>
                        </div>
                    </div>
                </div>

                <button type="submit" className="submit-btn" disabled={isLoading}>
                    {isLoading ? 'Creating Record...' : 'Create Employee Record'}
                </button>
            </form>
        </div>
    );
};

export default AddEmployeeForm;
