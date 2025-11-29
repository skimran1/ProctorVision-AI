import React from 'react';
import { X, Calendar, MapPin, Mail, Phone, Briefcase, User } from 'lucide-react';
import './DashboardPage.css';

const EmployeeDetailModal = ({ employee, onClose }) => {
    if (!employee) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="close-btn" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="modal-header">
                    <div className="modal-avatar">
                        {employee.profilePhoto ? (
                            <img src={`http://localhost:5000/${employee.profilePhoto}`} alt={employee.fullName} />
                        ) : (
                            <div className="avatar-placeholder">{employee.fullName.charAt(0)}</div>
                        )}
                    </div>
                    <div className="modal-title">
                        <h2>{employee.fullName}</h2>
                        <span className="badge">{employee.designation}</span>
                    </div>
                </div>

                <div className="modal-body">
                    <div className="detail-section">
                        <h3>Personal Information</h3>
                        <div className="detail-grid">
                            <div className="detail-item">
                                <User size={16} />
                                <span>ID: {employee.employeeId}</span>
                            </div>
                            <div className="detail-item">
                                <Mail size={16} />
                                <span>{employee.email}</span>
                            </div>
                            <div className="detail-item">
                                <Phone size={16} />
                                <span>{employee.phone}</span>
                            </div>
                            <div className="detail-item">
                                <MapPin size={16} />
                                <span>{employee.workLocation}</span>
                            </div>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Employment Details</h3>
                        <div className="detail-grid">
                            <div className="detail-item">
                                <Briefcase size={16} />
                                <span>{employee.department}</span>
                            </div>
                            <div className="detail-item">
                                <Calendar size={16} />
                                <span>Joined: {new Date(employee.joiningDate).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="action-btn test-btn">Add Test</button>
                    <button className="action-btn interview-btn">Add Interview</button>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDetailModal;
