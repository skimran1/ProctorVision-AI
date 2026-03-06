import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import io from 'socket.io-client';
import { API_BASE_URL } from '../config';
import './DashboardPage.css';

const LiveChat = ({ testId, userRole, userName, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        // Connect to socket
        const socketConnection = io(API_BASE_URL);
        setSocket(socketConnection);

        // Join test room
        socketConnection.emit('join-test', testId);

        // Listen for messages
        socketConnection.on('new-message', (data) => {
            setMessages(prev => [...prev, data]);
        });

        return () => {
            socketConnection.disconnect();
        };
    }, [testId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        socket.emit('send-message', {
            testId,
            message: newMessage,
            sender: userName,
            senderRole: userRole
        });

        setNewMessage('');
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px', height: '600px', display: 'flex', flexDirection: 'column' }}>
                <div className="modal-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MessageCircle size={20} color="#6366f1" />
                        <h2 style={{ margin: 0, color: '#f8fafc' }}>Live Chat Support</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {messages.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                            No messages yet. Start the conversation!
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <div
                                key={idx}
                                style={{
                                    alignSelf: msg.senderRole === userRole ? 'flex-end' : 'flex-start',
                                    maxWidth: '70%'
                                }}
                            >
                                <div style={{
                                    background: msg.senderRole === userRole ? '#6366f1' : 'rgba(255,255,255,0.1)',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '12px',
                                    color: '#f8fafc'
                                }}>
                                    <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                                        {msg.sender} ({msg.senderRole})
                                    </div>
                                    <div>{msg.message}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                                        {new Date(msg.timestamp).toLocaleTimeString()}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '0.5rem' }}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#fff'
                        }}
                    />
                    <button
                        type="submit"
                        className="action-btn"
                        style={{ background: '#6366f1', color: 'white', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Send size={18} /> Send
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LiveChat;
