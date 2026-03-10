import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X, Lock, User, LogIn, UserPlus } from 'lucide-react';
import { registerUser, loginUser } from '../api';
import { useAuth } from '../AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth();
    const modalRef = useRef(null);
    const contentRef = useRef(null);

    useEffect(() => {
        if (isOpen && modalRef.current) {
            gsap.fromTo(modalRef.current, 
                { opacity: 0 },
                { opacity: 1, duration: 0.3, ease: 'power2.out' }
            );
            gsap.fromTo(contentRef.current,
                { y: 50, opacity: 0, scale: 0.95 },
                { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.2)', delay: 0.1 }
            );
        }
    }, [isOpen]);

    const handleClose = () => {
        gsap.to(modalRef.current, {
            opacity: 0,
            duration: 0.3,
            onComplete: onClose
        });
        gsap.to(contentRef.current, {
            y: 30, opacity: 0, scale: 0.95, duration: 0.3
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            if (isLogin) {
                const data = await loginUser(username, password);
                login(data.access_token);
                handleClose();
            } else {
                const data = await registerUser(username, password);
                login(data.access_token);
                handleClose();
            }
        } catch (err) {
            setError(err.message || 'Authentication failed');
            gsap.fromTo(contentRef.current,
                { x: -10 },
                { x: 10, duration: 0.1, yoyo: true, repeat: 3, onComplete: () => gsap.set(contentRef.current, {x: 0}) }
            );
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay auth-modal-overlay" ref={modalRef} onClick={(e) => e.target === modalRef.current && handleClose()}>
            <div className="auth-modal-content" ref={contentRef}>
                <button className="close-btn" onClick={handleClose}><X size={24} /></button>
                
                <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    {isLogin ? <><LogIn color="var(--accent)" /> Welcome Back</> : <><UserPlus color="var(--primary)" /> Join Us</>}
                </h2>

                <div className="tab-container" style={{ marginBottom: '2rem' }}>
                    <button className={isLogin ? 'active-tab' : ''} onClick={() => { setIsLogin(true); setError(''); }}>Login</button>
                    <button className={!isLogin ? 'active-tab' : ''} onClick={() => { setIsLogin(false); setError(''); }}>Sign Up</button>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <User size={18} className="input-icon" />
                        <input 
                            type="text" 
                            placeholder="Username" 
                            required 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    
                    <div className="input-group">
                        <Lock size={18} className="input-icon" />
                        <input 
                            type="password" 
                            placeholder="Password" 
                            required 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    <button type="submit" className="action-btn" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                        {loading ? 'Processing...' : (isLogin ? 'Login to Account' : 'Create Account')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AuthModal;
