import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import EmployeeDetailModal from './EmployeeDetailModal';
import './DashboardPage.css';
import { API_BASE_URL } from '../config';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        const results = employees.filter(emp => {
            const name = emp.fullName ? emp.fullName.toLowerCase() : '';
            const id = emp.employeeId ? emp.employeeId.toLowerCase() : '';
            const dept = emp.department ? emp.department.toLowerCase() : '';
            const term = searchTerm.toLowerCase();

            return name.includes(term) || id.includes(term) || dept.includes(term);
        });
        setFilteredEmployees(results);
    }, [searchTerm, employees]);

    const fetchEmployees = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/employees');
            const data = await response.json();
            setEmployees(data);
            setFilteredEmployees(data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="employee-list-container">
            <div className="list-header">
                <h2>Candidates / Employees</h2>
                <div className="search-wrapper">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name, ID, or department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="loading-state">Loading...</div>
            ) : (
                <div className="employees-grid">
                    {filteredEmployees.map(emp => (
                        <div key={emp._id} className="employee-card" onClick={() => setSelectedEmployee(emp)}>
                            <div className="card-avatar">
                                {emp.profilePhoto ? (
                                    <img src={`${API_BASE_URL}/${emp.profilePhoto}`} alt={emp.fullName || 'Employee'} />
                                ) : (
                                    <div className="avatar-placeholder">{(emp.fullName && emp.fullName.charAt(0)) || '?'}</div>
                                )}
                            </div>
                            <div className="card-info">
                                <h3>{emp.fullName || 'Unknown Name'}</h3>
                                <span className="emp-id">{emp.employeeId || 'No ID'}</span>
                                <span className="emp-role">{emp.designation || 'No Role'}</span>
                            </div>
                            <div className="card-footer">
                                <span className="dept-badge">{emp.department || 'No Dept'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedEmployee && (
                <EmployeeDetailModal
                    employee={selectedEmployee}
                    onClose={() => setSelectedEmployee(null)}
                />
            )}
        </div>
    );
};

export default EmployeeList;
