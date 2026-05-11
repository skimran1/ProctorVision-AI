import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, Play, Check, X, ArrowLeft, Camera, Mic, AlertTriangle } from 'lucide-react';
import '../components/DashboardPage.css';
import { API_BASE_URL, PYTHON_API_BASE_URL } from '../config';

import { puterAIService } from '../services/puterAIService';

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

    // Proctoring States
    const [stream, setStream] = useState(null);
    const videoRef = useRef(null);
    const [proctoringLogs, setProctoringLogs] = useState([]);
    const [isTabActive, setIsTabActive] = useState(true);
    const [audioLevel, setAudioLevel] = useState(0);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const dataArrayRef = useRef(null);
    
    // Video Recording States
    const mediaRecorderRef = useRef(null);
    const recordedChunksRef = useRef([]);
    const [isRecording, setIsRecording] = useState(false);
    
    // Screen Recording States
    const screenRecorderRef = useRef(null);
    const screenChunksRef = useRef([]);
    const [isScreenRecording, setIsScreenRecording] = useState(false);
    const screenStreamRef = useRef(null);

    // 1. Generate Test on Mount
    useEffect(() => {
        const generateTest = async () => {
            const details = location.state?.testDetails;
            if (!details) {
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
                const response = await fetch(`${API_BASE_URL}/api/tests/start`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(details)
                });
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error || `Failed with status ${response.status}`);
                }

                const data = await response.json();

                setTestData(data);
                // Save to local storage for persistence
                localStorage.setItem('currentTest', JSON.stringify(data));

                setTimeout(() => {
                    setViewState('INSTRUCTIONS');
                }, 2000);
            } catch (error) {
                console.error("Generation error:", error);
                alert(`Failed to generate test. Reason: ${error.message}`);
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

    // 3. Proctoring Logic (Camera & Mic & Face)
    const startProctoring = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }

            // Audio Analysis
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = audioContext.createAnalyser();
            const microphone = audioContext.createMediaStreamSource(mediaStream);
            microphone.connect(analyser);
            analyser.fftSize = 256;
            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            audioContextRef.current = audioContext;
            analyserRef.current = analyser;
            dataArrayRef.current = dataArray;

            // Explicitly resume audio context
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }

            checkAudioLevel();

            // Start Video Recording
            startVideoRecording(mediaStream);

            // Start sending frames to Python backend
            const intervalId = setInterval(captureAndSendFrame, 2000);
            return () => clearInterval(intervalId);

        } catch (error) {
            console.error("Proctoring Error:", error);
            alert("Camera and Microphone access is required for this test.");
        }
    };

    // Video Recording Functions
    const startVideoRecording = async (mediaStream) => {
        try {
            // Start webcam recording
            const options = { mimeType: 'video/webm;codecs=vp9' };
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                options.mimeType = 'video/webm;codecs=vp8';
                if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                    options.mimeType = 'video/webm';
                }
            }

            const mediaRecorder = new MediaRecorder(mediaStream, options);
            recordedChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    recordedChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                await uploadVideoRecording(blob, 'webcam');
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start(1000); // Collect data every second
            setIsRecording(true);

            // Start screen recording
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: { mediaSource: 'screen' },
                    audio: true
                });
                screenStreamRef.current = screenStream;

                const screenRecorder = new MediaRecorder(screenStream, options);
                screenChunksRef.current = [];

                screenRecorder.ondataavailable = (event) => {
                    if (event.data && event.data.size > 0) {
                        screenChunksRef.current.push(event.data);
                    }
                };

                screenRecorder.onstop = async () => {
                    const blob = new Blob(screenChunksRef.current, { type: 'video/webm' });
                    await uploadVideoRecording(blob, 'screen');
                };

                screenRecorderRef.current = screenRecorder;
                screenRecorder.start(1000);
                setIsScreenRecording(true);

                // Handle screen share stop
                screenStream.getVideoTracks()[0].addEventListener('ended', () => {
                    stopScreenRecording();
                    logProctoringEvent('SECURITY_VIOLATION', 'Screen sharing stopped - possible external device detected');
                });
            } catch (screenError) {
                console.warn("Screen recording not available:", screenError);
                // Screen recording is optional, continue without it
            }
        } catch (error) {
            console.error("Video recording error:", error);
        }
    };

    const stopScreenRecording = () => {
        if (screenRecorderRef.current && screenRecorderRef.current.state !== 'inactive') {
            screenRecorderRef.current.stop();
            setIsScreenRecording(false);
        }
        if (screenStreamRef.current) {
            screenStreamRef.current.getTracks().forEach(track => track.stop());
        }
    };

    const stopVideoRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
        stopScreenRecording();
    };

    const uploadVideoRecording = async (blob, type = 'webcam') => {
        try {
            const formData = new FormData();
            formData.append('video', blob, `test_${testId}_${type}_${Date.now()}.webm`);
            formData.append('testId', testId);
            formData.append('videoType', type);

            const response = await fetch(`${API_BASE_URL}/api/tests/upload-video`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                console.error("Failed to upload video");
            }
        } catch (error) {
            console.error("Video upload error:", error);
        }
    };

    // Ensure video stream is attached when state updates
    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream, viewState]);

    const captureAndSendFrame = async () => {
        if (!videoRef.current || viewState !== 'TAKING') return;

        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

        const imageData = canvas.toDataURL('image/jpeg', 0.5);

        try {
            const response = await fetch(`${PYTHON_API_BASE_URL}/process_frame`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData, testId: testId })
            });

            if (!response.ok) {
                console.warn("Python Backend Error:", response.statusText);
                return;
            }

            const data = await response.json();

            if (data.status === 'NO_FACE') {
                logProctoringEvent('FACE_ISSUE', 'Face not visible in camera feed.');
            } else if (data.status === 'MULTIPLE_FACES') {
                logProctoringEvent('FACE_ISSUE', 'Multiple faces detected.');
            } else if (data.status === 'FACE_MISMATCH') {
                logProctoringEvent('FACE_ISSUE', 'Face does not match registered face - possible impersonation.');
            }

        } catch (error) {
            console.error("Python Backend Connection Failed:", error);
        }
    };

    const checkAudioLevel = () => {
        if (!analyserRef.current || viewState !== 'TAKING') return;

        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        const average = dataArrayRef.current.reduce((a, b) => a + b) / dataArrayRef.current.length;
        setAudioLevel(average);

        if (average > 10) {
            logProctoringEvent('NOISE_DETECTED', `High audio level detected: ${Math.round(average)}`);
        }

        requestAnimationFrame(checkAudioLevel);
    };

    // 4. Tab Switching Logic
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setIsTabActive(false);
                logProctoringEvent('TAB_SWITCH', 'User switched tabs or minimized window.');
                alert("Warning: Tab switching is monitored and recorded!");
            } else {
                setIsTabActive(true);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, []);

    // 5. Browser Lockdown Mode - Prevent cheating
    useEffect(() => {
        if (viewState !== 'TAKING') return;

        // Disable right-click
        const handleContextMenu = (e) => {
            e.preventDefault();
            logProctoringEvent('SECURITY_VIOLATION', 'Right-click attempted');
            return false;
        };

        // Disable keyboard shortcuts
        const handleKeyDown = (e) => {
            // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U, Ctrl+S, Ctrl+P
            if (e.key === 'F12' || 
                (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) ||
                (e.ctrlKey && (e.key === 'u' || e.key === 'U' || e.key === 's' || e.key === 'S' || e.key === 'p' || e.key === 'P'))) {
                e.preventDefault();
                logProctoringEvent('SECURITY_VIOLATION', `Blocked keyboard shortcut: ${e.key}`);
                return false;
            }
            
            // Block Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+A
            if (e.ctrlKey && (e.key === 'c' || e.key === 'C' || e.key === 'v' || e.key === 'V' || 
                              e.key === 'x' || e.key === 'X' || e.key === 'a' || e.key === 'A')) {
                e.preventDefault();
                logProctoringEvent('SECURITY_VIOLATION', `Blocked copy/paste: ${e.key}`);
                return false;
            }
        };

        // Disable text selection
        const handleSelectStart = (e) => {
            e.preventDefault();
            return false;
        };

        // Disable drag and drop
        const handleDragStart = (e) => {
            e.preventDefault();
            return false;
        };

        // Monitor dev tools opening
        let devToolsOpen = false;
        const checkDevTools = () => {
            const widthThreshold = window.outerWidth - window.innerWidth > 160;
            const heightThreshold = window.outerHeight - window.innerHeight > 160;
            if (widthThreshold || heightThreshold) {
                if (!devToolsOpen) {
                    devToolsOpen = true;
                    logProctoringEvent('SECURITY_VIOLATION', 'Developer tools detected');
                    alert("Warning: Developer tools are not allowed during the test!");
                }
            } else {
                devToolsOpen = false;
            }
        };

        const devToolsInterval = setInterval(checkDevTools, 500);

        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('selectstart', handleSelectStart);
        document.addEventListener('dragstart', handleDragStart);

        return () => {
            clearInterval(devToolsInterval);
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('selectstart', handleSelectStart);
            document.removeEventListener('dragstart', handleDragStart);
        };
    }, [viewState]);

    const logProctoringEvent = (type, message) => {
        // Debounce logs to avoid spamming
        setProctoringLogs(prev => {
            const lastLog = prev[prev.length - 1];
            if (lastLog && lastLog.logType === type && (Date.now() - new Date(lastLog.timestamp).getTime() < 5000)) {
                return prev;
            }
            return [...prev, { timestamp: new Date(), logType: type, message }];
        });
    };

    const stopProctoring = () => {
        stopVideoRecording();
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
    };

    const startTest = async () => {
        await startProctoring();
        
        // Register reference face
        if (videoRef.current && stream) {
            await registerReferenceFace();
        }
        
        const duration = location.state?.testDetails?.timeDuration || 45;
        setTimeLeft(duration * 60);
        setViewState('TAKING');
    };

    const registerReferenceFace = async () => {
        if (!videoRef.current) return;
        
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        
        try {
            await fetch(`${PYTHON_API_BASE_URL}/register_face`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData, testId: testId })
            });
        } catch (error) {
            console.error("Face registration error:", error);
        }
    };

    const handleAnswerSelect = (questionId, option) => {
        setAnswers({ ...answers, [questionId]: option });
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        stopProctoring();

        // Wait a bit for video recording to finish
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Calculate Score
        let score = 0;
        testData.questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) {
                score += q.marks;
            }
        });
        setObtainedMarks(score);

        try {
            const response = await fetch(`${API_BASE_URL}/api/tests/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    testId: testId,
                    obtainedMarks: score,
                    proctoringLogs: proctoringLogs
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
                                <li style={{ color: '#f59e0b', fontWeight: 'bold' }}>Camera and Microphone access is required.</li>
                                <li style={{ color: '#f59e0b', fontWeight: 'bold' }}>Switching tabs will be recorded as suspicious activity.</li>
                            </ul>
                        </div>

                        <button onClick={startTest} className="action-btn" style={{ width: '100%', background: '#6366f1', color: 'white', padding: '1rem', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                            <Play size={20} /> Start Test & Enable Proctoring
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
                    <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>Your answers and proctoring logs have been recorded.</p>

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
                </main>
            </div>
        );
    }

    // Default: TAKING State
    const currentQuestion = testData.questions[currentQuestionIndex];
    return (
        <div className="dashboard-container">
            <main className="main-content" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>

                {/* Left Column: Test Content */}
                <div>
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
                </div>

                {/* Right Column: Proctoring Panel */}
                <div className="proctoring-panel">
                    <div style={{
                        background: 'rgba(30, 41, 59, 0.8)',
                        borderRadius: '16px',
                        padding: '1rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        position: 'sticky',
                        top: '2rem'
                    }}>
                        <h3 style={{ color: '#f8fafc', fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div className="live-indicator" style={{ width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', boxShadow: '0 0 10px #ef4444' }}></div>
                            Proctoring Active
                            {isRecording && <span style={{ fontSize: '0.75rem', color: '#ef4444', marginLeft: '0.5rem' }}>● Recording</span>}
                            {isScreenRecording && <span style={{ fontSize: '0.75rem', color: '#10b981', marginLeft: '0.5rem' }}>● Screen</span>}
                        </h3>

                        {/* Video Feed */}
                        <div style={{
                            width: '100%',
                            height: '200px',
                            background: '#000',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            marginBottom: '1rem',
                            position: 'relative'
                        }}>
                            <video
                                id="videoElement"
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <canvas
                                id="faceCanvas"
                                width="300"
                                height="200"
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%'
                                }}
                            />
                        </div>

                        {/* Status Indicators */}
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.9rem', color: '#cbd5e1' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Camera size={16} /> Camera</span>
                                <span style={{ color: '#10b981' }}>Active</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.9rem', color: '#cbd5e1' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mic size={16} /> Microphone</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ width: '50px', height: '6px', background: '#334155', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ width: `${Math.min(audioLevel * 2, 100)}%`, height: '100%', background: audioLevel > 20 ? '#10b981' : '#334155', transition: 'width 0.1s' }}></div>
                                    </div>
                                    <span style={{ color: audioLevel > 20 ? '#10b981' : '#94a3b8', fontSize: '0.8rem' }}>{audioLevel > 20 ? 'Active' : 'Silent'}</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.9rem', color: '#cbd5e1' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={16} /> Warnings</span>
                                <span style={{ color: proctoringLogs.length > 0 ? '#f59e0b' : '#10b981' }}>{proctoringLogs.length}</span>
                            </div>
                        </div>

                        {/* Logs Preview */}
                        {proctoringLogs.length > 0 && (
                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                <h4 style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.5rem' }}>Recent Alerts</h4>
                                <div style={{ maxHeight: '100px', overflowY: 'auto', fontSize: '0.8rem', color: '#f59e0b' }}>
                                    {proctoringLogs.slice(-3).map((log, i) => (
                                        <div key={i} style={{ marginBottom: '0.25rem' }}>• {log.message}</div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TestTakingPage;
