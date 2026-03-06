import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Edit, Trash2, X, Save, CheckCircle, AlertCircle, Search } from 'lucide-react';
import { API_BASE_URL } from '../config';
import './DashboardPage.css';

const QuestionBankManager = () => {
    const [banks, setBanks] = useState([]);
    const [selectedBank, setSelectedBank] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        questions: []
    });
    const [newQuestion, setNewQuestion] = useState({
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        marks: 1,
        difficulty: 'Medium',
        topic: '',
        explanation: ''
    });
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchBanks();
    }, []);

    const fetchBanks = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/question-banks`);
            const data = await response.json();
            setBanks(data);
        } catch (error) {
            console.error('Error fetching banks:', error);
        }
    };

    const handleCreateBank = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/question-banks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!response.ok) throw new Error('Failed to create bank');
            
            setMessage({ type: 'success', text: 'Question bank created successfully!' });
            setIsCreating(false);
            setFormData({ name: '', description: '', category: '', questions: [] });
            fetchBanks();
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        }
    };

    const handleAddQuestion = () => {
        if (!newQuestion.question || !newQuestion.correctAnswer) {
            setMessage({ type: 'error', text: 'Question and correct answer are required' });
            return;
        }

        setFormData({
            ...formData,
            questions: [...formData.questions, { ...newQuestion }]
        });

        setNewQuestion({
            question: '',
            options: ['', '', '', ''],
            correctAnswer: '',
            marks: 1,
            difficulty: 'Medium',
            topic: '',
            explanation: ''
        });
    };

    const handleDeleteBank = async (id) => {
        if (!window.confirm('Are you sure you want to delete this question bank?')) return;
        try {
            await fetch(`${API_BASE_URL}/api/question-banks/${id}`, { method: 'DELETE' });
            fetchBanks();
            if (selectedBank?._id === id) setSelectedBank(null);
        } catch (error) {
            console.error('Error deleting bank:', error);
        }
    };

    const filteredBanks = banks.filter(bank =>
        bank.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bank.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ color: '#f8fafc', margin: 0 }}>Question Bank Management</h1>
                <button
                    onClick={() => setIsCreating(true)}
                    className="action-btn"
                    style={{ background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Plus size={18} /> Create Bank
                </button>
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

            {/* Search */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative', maxWidth: '400px' }}>
                    <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                        type="text"
                        placeholder="Search question banks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#fff'
                        }}
                    />
                </div>
            </div>

            {/* Banks List */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {filteredBanks.map(bank => (
                    <div
                        key={bank._id}
                        onClick={() => setSelectedBank(bank)}
                        style={{
                            background: 'rgba(30, 41, 59, 0.5)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            cursor: 'pointer',
                            transition: 'transform 0.2s'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <BookOpen size={20} color="#6366f1" />
                                <h3 style={{ color: '#f8fafc', margin: 0 }}>{bank.name}</h3>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteBank(bank._id);
                                }}
                                style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{bank.description || 'No description'}</p>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <span style={{
                                background: 'rgba(99, 102, 241, 0.1)',
                                color: '#818cf8',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '20px',
                                fontSize: '0.8rem'
                            }}>
                                {bank.category || 'Uncategorized'}
                            </span>
                            <span style={{
                                background: 'rgba(16, 185, 129, 0.1)',
                                color: '#10b981',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '20px',
                                fontSize: '0.8rem'
                            }}>
                                {bank.questions?.length || 0} Questions
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Bank Modal */}
            {isCreating && (
                <div className="modal-overlay" onClick={() => setIsCreating(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header">
                            <h2>Create Question Bank</h2>
                            <button className="close-btn" onClick={() => setIsCreating(false)}><X size={24} /></button>
                        </div>

                        <div style={{ padding: '1.5rem' }}>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>Bank Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. JavaScript Fundamentals"
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Brief description of this question bank"
                                    rows={3}
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>Category</label>
                                <input
                                    type="text"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    placeholder="e.g. Technical, General, Coding"
                                />
                            </div>

                            <div style={{ marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                                <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Add Questions</h3>

                                <div style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem' }}>
                                    <div className="form-group">
                                        <label>Question *</label>
                                        <textarea
                                            value={newQuestion.question}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                                            placeholder="Enter question text"
                                            rows={2}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                        <div className="form-group">
                                            <label>Difficulty</label>
                                            <select
                                                value={newQuestion.difficulty}
                                                onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                                            >
                                                <option value="Easy">Easy</option>
                                                <option value="Medium">Medium</option>
                                                <option value="Hard">Hard</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Marks</label>
                                            <input
                                                type="number"
                                                value={newQuestion.marks}
                                                onChange={(e) => setNewQuestion({ ...newQuestion, marks: parseInt(e.target.value) || 1 })}
                                                min="1"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                                        <label>Options</label>
                                        {newQuestion.options.map((opt, idx) => (
                                            <input
                                                key={idx}
                                                type="text"
                                                value={opt}
                                                onChange={(e) => {
                                                    const newOptions = [...newQuestion.options];
                                                    newOptions[idx] = e.target.value;
                                                    setNewQuestion({ ...newQuestion, options: newOptions });
                                                }}
                                                placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                                                style={{ marginBottom: '0.5rem' }}
                                            />
                                        ))}
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                                        <label>Correct Answer *</label>
                                        <input
                                            type="text"
                                            value={newQuestion.correctAnswer}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                                            placeholder="Enter the correct answer"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleAddQuestion}
                                        className="action-btn"
                                        style={{ background: '#10b981', color: 'white', width: '100%' }}
                                    >
                                        <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Question
                                    </button>
                                </div>

                                {/* Added Questions List */}
                                {formData.questions.length > 0 && (
                                    <div>
                                        <h4 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Added Questions ({formData.questions.length})</h4>
                                        {formData.questions.map((q, idx) => (
                                            <div key={idx} style={{
                                                background: 'rgba(255,255,255,0.05)',
                                                padding: '1rem',
                                                borderRadius: '8px',
                                                marginBottom: '0.5rem'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                                    <div style={{ flex: 1 }}>
                                                        <p style={{ color: '#f8fafc', margin: '0 0 0.5rem 0' }}>{q.question}</p>
                                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Correct: {q.correctAnswer}</span>
                                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Marks: {q.marks}</span>
                                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{q.difficulty}</span>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            const newQuestions = formData.questions.filter((_, i) => i !== idx);
                                                            setFormData({ ...formData, questions: newQuestions });
                                                        }}
                                                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                                                    >
                                                        <X size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="cancel-btn" onClick={() => setIsCreating(false)}>Cancel</button>
                                <button type="button" className="submit-btn" onClick={handleCreateBank} disabled={!formData.name || formData.questions.length === 0}>
                                    Create Bank
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Bank Detail Modal */}
            {selectedBank && (
                <div className="modal-overlay" onClick={() => setSelectedBank(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header">
                            <div>
                                <h2>{selectedBank.name}</h2>
                                <p style={{ color: '#94a3b8', margin: '0.5rem 0 0 0' }}>{selectedBank.description}</p>
                            </div>
                            <button className="close-btn" onClick={() => setSelectedBank(null)}><X size={24} /></button>
                        </div>

                        <div style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                <span style={{
                                    background: 'rgba(99, 102, 241, 0.1)',
                                    color: '#818cf8',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '20px',
                                    fontSize: '0.9rem'
                                }}>
                                    {selectedBank.category || 'Uncategorized'}
                                </span>
                                <span style={{
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    color: '#10b981',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '20px',
                                    fontSize: '0.9rem'
                                }}>
                                    {selectedBank.questions?.length || 0} Questions
                                </span>
                            </div>

                            <div>
                                <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Questions</h3>
                                {selectedBank.questions && selectedBank.questions.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {selectedBank.questions.map((q, idx) => (
                                            <div key={idx} style={{
                                                background: 'rgba(30, 41, 59, 0.5)',
                                                padding: '1.5rem',
                                                borderRadius: '12px',
                                                border: '1px solid rgba(255,255,255,0.1)'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                    <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Question {idx + 1}</span>
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{q.difficulty}</span>
                                                        <span style={{ fontSize: '0.8rem', color: '#10b981' }}>{q.marks} marks</span>
                                                    </div>
                                                </div>
                                                <p style={{ color: '#f8fafc', marginBottom: '1rem' }}>{q.question}</p>
                                                <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
                                                    {q.options.map((opt, i) => (
                                                        <div key={i} style={{
                                                            padding: '0.75rem',
                                                            background: opt === q.correctAnswer ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)',
                                                            border: `1px solid ${opt === q.correctAnswer ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
                                                            borderRadius: '6px',
                                                            color: '#cbd5e1'
                                                        }}>
                                                            {String.fromCharCode(65 + i)}. {opt} {opt === q.correctAnswer && '✓'}
                                                        </div>
                                                    ))}
                                                </div>
                                                {q.explanation && (
                                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic', marginTop: '0.5rem' }}>
                                                        Explanation: {q.explanation}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>No questions in this bank</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuestionBankManager;
