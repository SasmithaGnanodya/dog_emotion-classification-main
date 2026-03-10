import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import gsap from 'gsap';

const ResultDisplay = ({ result }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (result && containerRef.current) {
      // Stagger animate all children of the result-card
      gsap.fromTo(containerRef.current.children,
        { y: 30, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.15, ease: "back.out(1.5)" }
      );
    }
  }, [result]);

  if (!result) return null;

  const { emotion, confidence, analysis } = result;

  // Choose emoji based on emotion
  const getEmoji = (emotion) => {
    const lower = emotion.toLowerCase();
    if (lower.includes('happy') || lower.includes('joy')) return '✨';
    if (lower.includes('sad') || lower.includes('frown')) return '🌧️';
    if (lower.includes('angry') || lower.includes('aggressive')) return '⚡';
    if (lower.includes('relax') || lower.includes('calm')) return '🌿';
    if (lower.includes('alert') || lower.includes('excited')) return '🔥';
    return '🐕';
  };

  return (
    <div className="result-card" ref={containerRef}>
      <div className="result" style={{ opacity: 0 }}>
        <span style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.3))' }}>{getEmoji(emotion)}</span> 
        {emotion}
      </div>
      
      <div className="confidence" style={{ opacity: 0 }}>
        Neural Match: {(confidence * 100).toFixed(1)}%
      </div>

      {analysis && (
        <div className="analysis-card" style={{ opacity: 0 }}>
          <h3>AI Behavioral Analysis</h3>
          <div className="markdown-content">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;
