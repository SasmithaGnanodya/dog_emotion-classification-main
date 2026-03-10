import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Camera, Mic, Sparkles, UploadCloud, Activity, ArrowRight, Heart } from 'lucide-react';

const Landing = ({ onGetStarted }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      const ctx = gsap.context(() => {
        // Hero Intro Animation
        gsap.fromTo('.hero-anim',
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "power3.out" }
        );

        // Feature Cards Sequence
        gsap.fromTo('.feature-card',
          { scale: 0.9, opacity: 0, y: 30 },
          { scale: 1, opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: "back.out(1.2)", delay: 0.5 }
        );

        // Floating Icons Animation
        gsap.to('.float-icon-slow', {
          y: -15,
          duration: 3,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: 0.4
        });
        
      }, containerRef);
      return () => ctx.revert();
    }
  }, []);

  return (
    <div className="landing-container" ref={containerRef}>
      
      {/* Hero Section */}
      <div className="landing-hero">
        <h1 className="hero-anim landing-title">
          Understand Your Dog's <span className="highlight-text">Emotions</span>
        </h1>
        <p className="hero-anim landing-subtitle">
          Advanced Multi-Modal AI for Canine Behavioral Analysis. Upload a photo or a bark, and let our models decode what your best friend is feeling.
        </p>
      </div>

      {/* Feature Highlights Grid */}
      <div className="feature-grid">
        <div className="feature-card">
          <Camera className="float-icon-slow feature-icon" size={48} color="#3b82f6" />
          <h3>Vision Analysis</h3>
          <p>Scans canine facial expressions, ear positioning, and body posture to detect emotions like happiness, sadness, or anger.</p>
        </div>
        
        <div className="feature-card">
          <Mic className="float-icon-slow feature-icon" size={48} color="#8b5cf6" />
          <h3>Acoustic Engine</h3>
          <p>Extracts audio frequencies and timbral characteristics from barks to differentiate between a playful yip and an angry growl.</p>
        </div>
        
        <div className="feature-card">
          <Sparkles className="float-icon-slow feature-icon" size={48} color="#10b981" />
          <h3>Behavioral Advice</h3>
          <p>Integration with Google Gemini translates raw AI predictions into actionable, empathetic advice for pet care.</p>
        </div>
      </div>

      {/* How To Use Steps */}
      <div className="hero-anim how-to-section">
        <h2>How It Works</h2>
        <div className="steps-container">
          <div className="step-element">
            <div className="step-circle"><UploadCloud size={24} /></div>
            <h4>1. Upload</h4>
            <p>Provide an image or audio file</p>
          </div>
          <div className="step-connector"></div>
          <div className="step-element">
            <div className="step-circle"><Activity size={24} /></div>
            <h4>2. Analyze</h4>
            <p>Neural inference processes data</p>
          </div>
          <div className="step-connector"></div>
          <div className="step-element">
            <div className="step-circle"><Heart size={24} /></div>
            <h4>3. Understand</h4>
            <p>Get results & actionable advice</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="hero-anim cta-container">
        <button className="cta-button" onClick={onGetStarted}>
          Start Classifying Now <ArrowRight style={{ marginLeft: '10px' }} size={20} />
        </button>
      </div>
      
    </div>
  );
};

export default Landing;
