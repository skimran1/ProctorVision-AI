import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, Save } from 'lucide-react';
import '../components/DashboardPage.css'; // Reuse styles

const TestTakingPage = () => {
    const { testId } = useParams(); // In a real app, we'd fetch test details by ID first
    const navigate = useNavigate();
    const [testData, setTestData] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(45 * 60); // 45 minutes in seconds
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // Retrieve generated test data from local storage (passed from dashboard)
        // In a production app, we would fetch this from the backend using testId
        const storedTest = localStorage.getItem('currentTest');
        if (storedTest) {
            setTestData(JSON.parse(storedTest));
        } else {
            // Fallback or error handling
            alert("No test data found. Please start from the dashboard.");
            navigate('/dashboard/employee');
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [navigate]);

    const handleAnswerSelect = (questionId, option) => {
        setAnswers({ ...answers, [questionId]: option });
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);

        // Calculate Score
        let obtainedMarks = 0;
        testData.questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) {
                obtainedMarks += q.marks;
            }
        });

        try {
            const response = await fetch('http://localhost:5001/api/tests/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    testId: testId,
                    obtainedMarks: obtainedMarks
                })
            });

            if (!response.ok) {
                throw new Error('Failed to submit test');
            }

            alert(`Test Submitted! You scored ${obtainedMarks} marks.`);
            localStorage.removeItem('currentTest');
            navigate('/dashboard/employee');
        } catch (error) {
            console.error("Error submitting test:", error);
            alert("Failed to submit test. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    if (!testData) return <div className="loading-state">Loading Test...</div>;

    const currentQuestion = testData.questions[currentQuestionIndex];

    return (
        <div className="dashboard-container">
            <main className="main-content" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
                <header className="test-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem',
                    background: 'rgba(30, 41, 59, 0.5)',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#f8fafc' }}>{testData.title}</h1>
                        <p style={{ color: '#94a3b8', margin: '0.5rem 0 0 0' }}>{testData.description}</p>
                    </div>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'rgba(99, 102, 241, 0.1)',
                        color: '#818cf8',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        fontWeight: 'bold'
                    }}>
                        <Clock size={20} />
                        <span>{formatTime(timeLeft)}</span>
                    </div>
                </header>

                <div className="question-card" style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    padding: '2rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <span style={{ color: '#94a3b8' }}>Question {currentQuestionIndex + 1} of {testData.questions.length}</span>
                        <span style={{ color: '#10b981' }}>{currentQuestion.marks} Marks</span>
                    </div>

                    <h3 style={{ color: '#f8fafc', fontSize: '1.2rem', marginBottom: '1.5rem' }}>{currentQuestion.question}</h3>

                    <div className="options-grid" style={{ display: 'grid', gap: '1rem' }}>
                        {currentQuestion.options.map((option, index) => (
                            <div
                                key={index}
                                onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                                style={{
                                    padding: '1rem',
                                    background: answers[currentQuestion.id] === option ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                                    border: `1px solid ${answers[currentQuestion.id] === option ? '#6366f1' : 'rgba(255, 255, 255, 0.1)'}`,
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    color: '#cbd5e1',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {option}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="test-actions" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button
                        onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                        disabled={currentQuestionIndex === 0}
                        className="action-btn"
                        style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff', opacity: currentQuestionIndex === 0 ? 0.5 : 1 }}
                    >
                        Previous
                    </button>

                    {currentQuestionIndex < testData.questions.length - 1 ? (
                        <button
                            onClick={() => setCurrentQuestionIndex(prev => Math.min(testData.questions.length - 1, prev + 1))}
                            className="action-btn"
                            style={{ background: '#6366f1', color: '#fff' }}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="action-btn"
                            style={{ background: '#10b981', color: '#fff' }}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Test'}
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
};

export default TestTakingPage;
