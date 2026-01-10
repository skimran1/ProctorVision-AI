import React, { useState } from 'react';
import { X, Mail, Phone, MapPin, Briefcase, Calendar, Award, FileText } from 'lucide-react';
import './DashboardPage.css';
import AssignTestForm from './AssignTestForm';
import { API_BASE_URL } from '../config';

const EmployeeDetailModal = ({ employee, onClose }) => {
    const [showAssignForm, setShowAssignForm] = useState(false);

    if (!employee) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>
                    <X size={24} />
                </button>

                {showAssignForm ? (
                    <AssignTestForm
                        employee={employee}
                        onClose={() => setShowAssignForm(false)}
                    />
                ) : (
                    <>
                        <div className="modal-header">
                            <div className="modal-avatar">
                                {employee.profilePhoto ? (
                                    <img src={`${API_BASE_URL} /${employee.profilePhoto}`} alt={employee.fullName} />
                                ) : (
                                    <div className="avatar-placeholder" style={{ fontSize: '2.5rem' }}>
                                        {employee.fullName ? employee.fullName.charAt(0) : '?'}
                                    </div>
                                )}
                            </div >
                            <div className="modal-title">
                                <h2>{employee.fullName}</h2>
                                <span className="badge">{employee.designation}</span>
                            </div>
                        </div >

                        <div className="detail-section">
                            <h3>Contact & Work Info</h3>
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <Mail size={18} />
                                    <span>{employee.email}</span>
                                </div>
                                <div className="detail-item">
                                    <Phone size={18} />
                                    <span>{employee.phone || 'N/A'}</span>
                                </div>
                                <div className="detail-item">
                                    <Briefcase size={18} />
                                    <span>{employee.employeeId}</span>
                                </div>
                                <div className="detail-item">
                                    <MapPin size={18} />
                                    <span>{employee.workLocation || 'Remote'}</span>
                                </div>
                                <div className="detail-item">
                                    <Award size={18} />
                                    <span>{employee.department}</span>
                                </div>
                                <div className="detail-item">
                                    <Calendar size={18} />
                                    <span>Joined: {new Date(employee.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="action-btn test-btn" onClick={() => setShowAssignForm(true)}>
                                <FileText size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Assign Test
                            </button>
                            <button className="action-btn interview-btn">
                                <Calendar size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Schedule Interview
                            </button>
                        </div>
                    </>
                )}
            </div >
        </div >
    );
};

export default EmployeeDetailModal;
