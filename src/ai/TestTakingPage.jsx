import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, Play, Check, X, ArrowLeft } from 'lucide-react';
import '../components/DashboardPage.css';

const TestTakingPage = () => {
    const { testId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // States: 'GENERATING', 'INSTRUCTIONS', 'TAKING', 'SUBMITTED', 'REVIEW'
    const [viewState, setViewState] = useState('GENERATING');
    const [testData, setTestData] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [obtainedMarks, setObtainedMarks] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 1. Generate Test on Mount
    useEffect(() => {
        const generateTest = async () => {
            // Check if we already have test data (e.g. from a previous session or if passed directly)
            // For now, we assume we always generate new if coming from dashboard

            const details = location.state?.testDetails;
            if (!details) {
                // If no details passed, maybe try to load from local storage or redirect
                const storedTest = localStorage.getItem('currentTest');
                if (storedTest) {
                    setTestData(JSON.parse(storedTest));
                    setViewState('INSTRUCTIONS');
                } else {
                    alert("Invalid test session. Redirecting...");
                    navigate('/dashboard/employee');
                }
                return;
            }

            try {
                const response = await fetch('http://localhost:5001/api/tests/start', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(details)
                });

                if (!response.ok) throw new Error('Failed to generate test');

                const data = await response.json();
                setTestData(data);
                // Artificial delay for animation effect
                setTimeout(() => {
                    setViewState('INSTRUCTIONS');
                }, 2000);
            } catch (error) {
                console.error("Generation error:", error);
                alert("Failed to generate test. Please try again.");
                navigate('/dashboard/employee');
            }
        };

        if (viewState === 'GENERATING') {
            generateTest();
        }
    }, [location.state, navigate, viewState]);

    // 2. Timer Logic
    useEffect(() => {
        let timer;
        if (viewState === 'TAKING' && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [viewState, timeLeft]);

    const startTest = () => {
        const duration = location.state?.testDetails?.timeDuration || 45;
        setTimeLeft(duration * 60);
        setViewState('TAKING');
    };

    const handleAnswerSelect = (questionId, option) => {
        setAnswers({ ...answers, [questionId]: option });
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);

        // Calculate Score
        let score = 0;
        testData.questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) {
                score += q.marks;
            }
        });
        setObtainedMarks(score);

        try {
            const response = await fetch('http://localhost:5001/api/tests/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    testId: testId,
                    obtainedMarks: score
                })
            });

            if (!response.ok) throw new Error('Failed to submit');

            setViewState('SUBMITTED');
        } catch (error) {
            console.error("Submission error:", error);
            alert("Failed to submit test. Please check your connection.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    // --- RENDER FUNCTIONS ---

    if (viewState === 'GENERATING') {
        return (
            <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="loader" style={{
                        border: '4px solid rgba(255,255,255,0.1)',
                        borderTop: '4px solid #6366f1',
                        borderRadius: '50%',
                        width: '50px',
                        height: '50px',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 1.5rem'
                    }}></div>
                    <h2 style={{ color: '#f8fafc' }}>Generating Your Test...</h2>
                    <p style={{ color: '#94a3b8' }}>Our AI is crafting unique questions for you.</p>
                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                </div>
            </div>
        );
    }

    if (viewState === 'INSTRUCTIONS') {
        return (
            <div className="dashboard-container">
                <main className="main-content" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
                    <div className="card" style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h1 style={{ color: '#f8fafc', marginBottom: '1rem' }}>{testData.title}</h1>
                        <p style={{ color: '#cbd5e1', marginBottom: '2rem' }}>{testData.description}</p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                <h3 style={{ color: '#818cf8', margin: '0 0 0.5rem' }}>Total Questions</h3>
                                <p style={{ color: '#f8fafc', fontSize: '1.2rem', fontWeight: 'bold' }}>{testData.questions.length}</p>
                            </div>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                <h3 style={{ color: '#818cf8', margin: '0 0 0.5rem' }}>Duration</h3>
                                <p style={{ color: '#f8fafc', fontSize: '1.2rem', fontWeight: 'bold' }}>{location.state?.testDetails?.timeDuration || 45} Minutes</p>
                            </div>
                        </div>

                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '8px', marginBottom: '2rem' }}>
                            <h3 style={{ color: '#10b981', margin: '0 0 0.5rem' }}>Instructions</h3>
                            <ul style={{ color: '#cbd5e1', paddingLeft: '1.5rem', margin: 0 }}>
                                <li>Ensure you have a stable internet connection.</li>
                                <li>Do not refresh the page during the test.</li>
                                <li>All questions are mandatory.</li>
                                <li>Click "Submit" when you are finished.</li>
                            </ul>
                        </div>

                        <button onClick={startTest} className="action-btn" style={{ width: '100%', background: '#6366f1', color: 'white', padding: '1rem', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                            <Play size={20} /> Start Test Now
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    if (viewState === 'SUBMITTED') {
        return (
            <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <div style={{ textAlign: 'center', background: 'rgba(30, 41, 59, 0.5)', padding: '3rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', maxWidth: '500px' }}>
                    <div style={{ background: 'rgba(16, 185, 129, 0.2)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <CheckCircle size={40} color="#10b981" />
                    </div>
                    <h2 style={{ color: '#f8fafc', marginBottom: '0.5rem' }}>Test Submitted Successfully!</h2>
                    <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>Your answers have been recorded.</p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/dashboard/employee')} className="action-btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                            Back to Dashboard
                        </button>
                        <button onClick={() => setViewState('REVIEW')} className="action-btn" style={{ background: '#6366f1', color: 'white' }}>
                            Check Result
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (viewState === 'REVIEW') {
        return (
            <div className="dashboard-container">
                <main className="main-content" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', overflowY: 'auto' }}>
                    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <h1 style={{ color: '#f8fafc', margin: 0 }}>Test Results</h1>
                            <button onClick={() => navigate('/dashboard/employee')} className="action-btn" style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', color: '#cbd5e1' }} title="Go to Dashboard">
                                <ArrowLeft size={20} />
                            </button>
                        </div>
                        <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                            <span style={{ color: '#94a3b8' }}>Score: </span>
                            <span style={{ color: '#818cf8', fontWeight: 'bold', fontSize: '1.2rem' }}>{obtainedMarks} / {testData.questions.reduce((acc, q) => acc + q.marks, 0)}</span>
                        </div>
                    </header>

                    {testData.questions.map((q, idx) => {
                        const isCorrect = answers[q.id] === q.correctAnswer;
                        return (
                            <div key={q.id} style={{
                                background: 'rgba(30, 41, 59, 0.5)',
                                padding: '1.5rem',
                                borderRadius: '16px',
                                marginBottom: '1.5rem',
                                border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: '#94a3b8' }}>Question {idx + 1}</span>
                                    {isCorrect ?
                                        <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Check size={16} /> Correct</span> :
                                        <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><X size={16} /> Incorrect</span>
                                    }
                                </div>
                                <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>{q.question}</h3>
                                <div style={{ display: 'grid', gap: '0.5rem' }}>
                                    {q.options.map((opt, i) => {
                                        let bg = 'rgba(255,255,255,0.05)';
                                        let border = 'transparent';

                                        if (opt === q.correctAnswer) {
                                            bg = 'rgba(16, 185, 129, 0.2)'; // Green for correct
                                            border = '#10b981';
                                        } else if (opt === answers[q.id] && opt !== q.correctAnswer) {
                                            bg = 'rgba(239, 68, 68, 0.2)'; // Red for wrong user selection
                                            border = '#ef4444';
                                        }

                                        return (
                                            <div key={i} style={{
                                                padding: '0.75rem',
                                                borderRadius: '8px',
                                                background: bg,
                                                border: `1px solid ${border}`,
                                                color: '#cbd5e1'
                                            }}>
                                                {opt} {opt === q.correctAnswer && "(Correct Answer)"}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    <button onClick={() => navigate('/dashboard/employee')} className="action-btn" style={{ background: '#6366f1', color: 'white', marginTop: '1rem' }}>
                        <ArrowLeft size={18} style={{ marginRight: '0.5rem' }} /> Back to Dashboard
                    </button>
                </main>
            </div>
        );
    }

    // Default: TAKING State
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
