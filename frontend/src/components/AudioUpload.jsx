import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';

const AudioUpload = ({ onAudioSelect }) => {
    const [preview, setPreview] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const audioWrapperRef = useRef(null);

    useEffect(() => {
        if (audioUrl && audioWrapperRef.current) {
            gsap.fromTo(audioWrapperRef.current,
                { opacity: 0, y: 15, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }
            );
        }

        return () => {
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
            }
        };
    }, [audioUrl]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPreview(file.name);
            const newAudioUrl = URL.createObjectURL(file);
            setAudioUrl(newAudioUrl);
            onAudioSelect(file);
        }
    };

    return (
        <div className="upload-zone">
            <input
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="audio-input"
            />
            <label htmlFor="audio-input" style={{ cursor: 'pointer', display: 'block' }}>
                {preview ? (
                    <div>
                        <p style={{ color: 'var(--accent)' }}>Selected: {preview}</p>
                        <span style={{ filter: 'drop-shadow(0 0 15px rgba(6, 182, 212, 0.4))' }}>🎵</span>
                        {audioUrl && (
                            <div className="audio-player-wrapper" ref={audioWrapperRef} style={{ opacity: 0 }} onClick={(e) => e.preventDefault()}>
                                <audio controls src={audioUrl}>
                                    Your browser does not support the audio element.
                                </audio>
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        <p>Upload a dog bark recording</p>
                        <span>🎙️</span>
                    </div>
                )}
            </label>
        </div>
    );
};

export default AudioUpload;
