import React, { useState, useEffect } from 'react';
import { Search, Filter, CheckSquare, Square, Users, X, Plus, Trash2, List } from 'lucide-react';
import EmployeeDetailModal from './EmployeeDetailModal';
import AssignTestForm from './AssignTestForm';
import ScheduleTestForm from './ScheduleTestForm';
import './DashboardPage.css';
import { API_BASE_URL } from '../config';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [isAssigningBulk, setIsAssigningBulk] = useState(false);
    const [isSchedulingBulk, setIsSchedulingBulk] = useState(false);
    const [viewMode, setViewMode] = useState('employees'); // 'employees' or 'groups'
    const [groups, setGroups] = useState([]);
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        if (viewMode === 'groups') {
            fetchGroups();
        }
    }, [viewMode]);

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
            const response = await fetch(`${API_BASE_URL}/api/employees`);
            const data = await response.json();
            setEmployees(data);
            setFilteredEmployees(data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchGroups = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/groups`);
            if (response.ok) {
                const data = await response.json();
                setGroups(data);
            }
        } catch (error) {
            console.error("Error fetching groups:", error);
        }
    };

    const handleCreateGroup = async () => {
        if (!newGroupName.trim()) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/groups`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newGroupName,
                    members: Array.from(selectedIds)
                })
            });

            if (response.ok) {
                alert("Group created successfully!");
                setNewGroupName('');
                setIsCreatingGroup(false);
                setSelectedIds(new Set());
                setViewMode('groups');
            }
        } catch (error) {
            console.error("Error creating group:", error);
        }
    };

    const handleDeleteGroup = async (groupId) => {
        if (!window.confirm("Are you sure you want to delete this group?")) return;
        try {
            await fetch(`${API_BASE_URL}/api/groups/${groupId}`, { method: 'DELETE' });
            fetchGroups();
        } catch (error) {
            console.error("Error deleting group:", error);
        }
    };

    const toggleSelection = (id, e) => {
        e.stopPropagation();
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredEmployees.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredEmployees.map(e => e._id)));
        }
    };

    const getSelectedEmployees = () => {
        return employees.filter(e => selectedIds.has(e._id));
    };

    return (
        <div className="employee-list-container">
            <div className="list-header">
                <h2>Candidates / Employees</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="search-wrapper">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="view-toggle" style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '0.2rem', display: 'flex' }}>
                        <button
                            onClick={() => setViewMode('employees')}
                            style={{
                                background: viewMode === 'employees' ? '#6366f1' : 'transparent',
                                color: viewMode === 'employees' ? 'white' : '#94a3b8',
                                border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem'
                            }}
                        >
                            <Users size={16} /> All Employees
                        </button>
                        <button
                            onClick={() => setViewMode('groups')}
                            style={{
                                background: viewMode === 'groups' ? '#6366f1' : 'transparent',
                                color: viewMode === 'groups' ? 'white' : '#94a3b8',
                                border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem'
                            }}
                        >
                            <List size={16} /> Groups
                        </button>
                    </div>
                </div>
            </div>

            {viewMode === 'employees' ? (
                <>
                    <div className="actions-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1rem 0' }}>
                        <button onClick={toggleSelectAll} className="action-btn" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.05)', color: '#cbd5e1' }}>
                            {selectedIds.size === filteredEmployees.length && filteredEmployees.length > 0 ? <CheckSquare size={18} /> : <Square size={18} />}
                            {selectedIds.size === filteredEmployees.length ? 'Deselect All' : 'Select All'}
                        </button>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {selectedIds.size > 0 && (
                                <>
                                    <button
                                        className="action-btn"
                                        style={{ background: '#10b981', color: 'white', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                                        onClick={() => setIsCreatingGroup(true)}
                                    >
                                        <Plus size={18} />
                                        Create Group ({selectedIds.size})
                                    </button>
                                    <button
                                        className="action-btn"
                                        style={{ background: '#6366f1', color: 'white', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                                        onClick={() => setIsAssigningBulk(true)}
                                    >
                                        <Users size={18} />
                                        Assign Test
                                    </button>
                                    <button
                                        className="action-btn"
                                        style={{ background: '#f59e0b', color: 'white', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                                        onClick={() => setIsSchedulingBulk(true)}
                                    >
                                        <Users size={18} />
                                        Schedule Test
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="loading-state">Loading...</div>
                    ) : (
                        <div className="employees-grid">
                            {filteredEmployees.map(emp => (
                                <div key={emp._id} className={`employee-card ${selectedIds.has(emp._id) ? 'selected' : ''}`} onClick={() => setSelectedEmployee(emp)} style={{ position: 'relative', border: selectedIds.has(emp._id) ? '1px solid #6366f1' : '' }}>
                                    <div
                                        className="selection-checkbox"
                                        onClick={(e) => toggleSelection(emp._id, e)}
                                        style={{ position: 'absolute', top: '10px', right: '10px', cursor: 'pointer', zIndex: 10 }}
                                    >
                                        {selectedIds.has(emp._id) ? <CheckSquare size={20} color="#6366f1" /> : <Square size={20} color="#64748b" />}
                                    </div>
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
                </>
            ) : (
                <div className="groups-container">
                    {groups.length === 0 ? (
                        <div className="empty-state" style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>No groups created yet. Select employees to create one.</div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {groups.map(group => (
                                <div key={group._id} style={{
                                    background: 'rgba(30, 41, 59, 0.4)',
                                    padding: '1.5rem',
                                    borderRadius: '12px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <h3 style={{ color: '#f8fafc', margin: '0 0 0.5rem 0' }}>{group.name}</h3>
                                        <p style={{ color: '#94a3b8', margin: 0 }}>{group.members?.length || 0} Members</p>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                            {group.members?.slice(0, 5).map(m => (
                                                <span key={m._id} style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#cbd5e1' }}>
                                                    {m.fullName}
                                                </span>
                                            ))}
                                            {(group.members?.length > 5) && <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>+{group.members.length - 5} more</span>}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button
                                            onClick={() => {
                                                // Override selection with group members for assignment
                                                // Note: existing selectedIds are just IDs.
                                                // We must ensure 'employees' list in AssignTestForm is populated correctly.
                                                // We'll set selectedIds to group members IDs and open modal.
                                                if (group.members && group.members.length > 0) {
                                                    const newSet = new Set(group.members.map(m => m._id));
                                                    setSelectedIds(newSet);
                                                    setIsAssigningBulk(true);
                                                } else {
                                                    alert("This group has no members.");
                                                }
                                            }}
                                            className="action-btn"
                                            style={{ background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                        >
                                            <Users size={18} /> Assign Test
                                        </button>
                                        <button
                                            onClick={() => handleDeleteGroup(group._id)}
                                            className="action-btn"
                                            style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '0.5rem' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {selectedEmployee && (
                <EmployeeDetailModal
                    employee={selectedEmployee}
                    onClose={() => setSelectedEmployee(null)}
                />
            )}

            {isCreatingGroup && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '400px' }}>
                        <div className="modal-header">
                            <h2>Create New Group</h2>
                            <button className="close-btn" onClick={() => setIsCreatingGroup(false)}><X size={24} /></button>
                        </div>
                        <div style={{ padding: '1.5rem' }}>
                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1' }}>Group Name</label>
                                <input
                                    type="text"
                                    value={newGroupName}
                                    onChange={(e) => setNewGroupName(e.target.value)}
                                    placeholder="e.g. Java Developers, Q1 Interns"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                                />
                            </div>
                            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button onClick={() => setIsCreatingGroup(false)} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', background: 'transparent', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>Cancel</button>
                                <button onClick={handleCreateGroup} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', background: '#6366f1', color: 'white', border: 'none', cursor: 'pointer' }}>Create Group</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {isAssigningBulk && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Bulk Test Assignment</h2>
                            <button className="close-btn" onClick={() => setIsAssigningBulk(false)}><X size={24} /></button>
                        </div>
                        <AssignTestForm
                            employees={viewMode === 'groups' ?
                                employees.filter(e => selectedIds.has(e._id))
                                : getSelectedEmployees()
                            }
                            onClose={() => {
                                setIsAssigningBulk(false);
                                setSelectedIds(new Set());
                            }}
                        />
                    </div>
                </div>
            )}

            {isSchedulingBulk && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Schedule Bulk Test</h2>
                            <button className="close-btn" onClick={() => setIsSchedulingBulk(false)}><X size={24} /></button>
                        </div>
                        <ScheduleTestForm
                            employees={viewMode === 'groups' ?
                                employees.filter(e => selectedIds.has(e._id))
                                : getSelectedEmployees()
                            }
                            onClose={() => {
                                setIsSchedulingBulk(false);
                                setSelectedIds(new Set());
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeList;
