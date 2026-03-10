import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import Landing from './components/Landing';
import ImageUpload from './components/ImageUpload';
import AudioUpload from './components/AudioUpload';
import ResultDisplay from './components/ResultDisplay';
import About from './components/About';
import { predictEmotion, predictAudioEmotion } from './api';
import './index.css';

function App() {
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [inputType, setInputType] = useState('image');
    
    // Simple Navigation routing
    const [currentView, setCurrentView] = useState('landing');

    const containerRef = useRef(null);
    const headerRef = useRef(null);
    const cardRef = useRef(null);

    // Initial load animation
    useEffect(() => {
        const tl = gsap.timeline();
        
        // Navigation fade in
        tl.fromTo('.nav-bar',
            { y: -20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" }
        )
        .fromTo(headerRef.current, 
            { y: -50, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
            "-=0.2"
        );
        
        if (currentView === 'home' && cardRef.current) {
            tl.fromTo(cardRef.current,
                { y: 50, opacity: 0, scale: 0.95 },
                { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.2)" },
                "-=0.4"
            );
        }
    }, [currentView]);

    // Animate tab changes within home view
    useEffect(() => {
        if (currentView === 'home' && cardRef.current) {
            gsap.fromTo(cardRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
            );
        }
    }, [inputType, currentView]);

    const handleFileSelect = (selectedFile) => {
        setFile(selectedFile);
        setResult(null);
        setError(null);
        
        gsap.fromTo(".upload-zone", 
            { scale: 0.98 },
            { scale: 1, duration: 0.3, ease: "bounce.out" }
        );
    };

    const handlePredict = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);

        gsap.to(".action-btn", { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });

        try {
            let data;
            if (inputType === 'image') {
                data = await predictEmotion(file);
            } else {
                data = await predictAudioEmotion(file);
            }
            setResult(data);
        } catch (err) {
            setError(`Failed to classify ${inputType}. Please ensure the backend is running.`);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" ref={containerRef}>
            
            <nav className="nav-bar">
                <button 
                    className={`nav-btn ${currentView === 'landing' ? 'active-nav' : ''}`}
                    onClick={() => setCurrentView('landing')}
                >
                    Home
                </button>
                <button 
                    className={`nav-btn ${currentView === 'home' ? 'active-nav' : ''}`}
                    onClick={() => setCurrentView('home')}
                >
                    Classification Engine
                </button>
                <button 
                    className={`nav-btn ${currentView === 'about' ? 'active-nav' : ''}`}
                    onClick={() => setCurrentView('about')}
                >
                    Architecture & Models
                </button>
            </nav>

            {currentView !== 'landing' && (
                <div ref={headerRef} style={{ width: '100%', marginTop: '2rem' }}>
                    <h1>Dog Emotion Classification</h1>
                    <h2>Understand your best friend</h2>
                </div>
            )}

            {currentView === 'landing' ? (
                <Landing onGetStarted={() => setCurrentView('home')} />
            ) : currentView === 'home' ? (
                <>
                    <div className="tab-container">
                        <button 
                            className={inputType === 'image' ? 'active-tab' : ''}
                            onClick={() => { setInputType('image'); setFile(null); setResult(null); setError(null); }}
                        >
                            🐶 Image Analysis
                        </button>
                        <button 
                            className={inputType === 'audio' ? 'active-tab' : ''}
                            onClick={() => { setInputType('audio'); setFile(null); setResult(null); setError(null); }}
                        >
                            🎤 Bark Analysis
                        </button>
                    </div>

                    <div className="card" ref={cardRef}>
                        {inputType === 'image' ? (
                            <ImageUpload onImageSelect={handleFileSelect} />
                        ) : (
                            <AudioUpload onAudioSelect={handleFileSelect} />
                        )}

                        {file && (
                            <div style={{ marginTop: '1rem' }}>
                                <button className="action-btn" onClick={handlePredict} disabled={loading}>
                                    {loading ? 'Analyzing Neural Data...' : 'Identify Emotion'}
                                </button>
                            </div>
                        )}

                        {loading && (
                            <div className="loader-container">
                                <div className="loader"></div>
                                <p style={{ color: 'var(--accent)', fontWeight: 600 }}>Processing input...</p>
                            </div>
                        )}

                        {error && <p style={{ color: '#ef4444', marginTop: '1rem', fontWeight: 600 }}>{error}</p>}

                        <ResultDisplay result={result} />
                    </div>
                </>
            ) : (
                <About />
            )}

            <footer className="credits">
                Designed & Developed by Wickramarathna H P G K M (IT21234866)
            </footer>
        </div>
    );
}

export default App;
