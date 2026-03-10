import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Brain, Camera, Mic, Server, Cpu, Layers, Sparkles, Database, Code, Globe, Info, Lock } from 'lucide-react';

const About = () => {
  const containerRef = useRef(null);
  
  const [activeModel, setActiveModel] = useState(null);
  const [activeTech, setActiveTech] = useState(null);

  useEffect(() => {
    if (containerRef.current) {
      // Create a staggered entrance timeline
      const ctx = gsap.context(() => {
        gsap.fromTo('.stagger-item',
          { y: 50, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.15, ease: "power3.out" }
        );

        // Continuous floating animation for icons
        gsap.to('.float-icon', {
          y: -10,
          duration: 2,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: 0.2
        });
      }, containerRef);
      return () => ctx.revert();
    }
  }, []);

  // Animate the expansion of details when a model is clicked
  useEffect(() => {
    if (activeModel) {
      gsap.fromTo(`.model-details-${activeModel}`,
        { height: 0, opacity: 0, marginTop: 0 },
        { height: 'auto', opacity: 1, marginTop: '1.5rem', duration: 0.5, ease: "power2.out" }
      );
    }
  }, [activeModel]);
  
  // Animate tech reasoning panel
  useEffect(() => {
    if (activeTech) {
      gsap.fromTo('.tech-reasoning',
        { y: -20, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.5)" }
      );
    }
  }, [activeTech]);

  const toggleModel = (model) => {
    setActiveModel(activeModel === model ? null : model);
  };

  const PipelineStep = ({ id, label, Icon, desc, reasoning }) => (
    <div 
        className={`pipeline-step ${activeTech === id ? 'active-step' : ''}`} 
        onClick={() => setActiveTech(activeTech === id ? null : id)}
    >
        <div className="step-icon">
            <Icon size={30} color={activeTech === id ? 'var(--accent)' : 'inherit'} />
            <div className="click-hint"><Info size={14} /></div>
        </div>
        <h4>{label}</h4>
        <span className="step-desc">{desc}</span>
        {activeTech === id && (
            <div className="tech-reasoning">
                <strong>Why we used this:</strong> {reasoning}
            </div>
        )}
    </div>
  );

  return (
    <div className="about-container" ref={containerRef}>
      
      {/* Hero Section */}
      <div className="stagger-item about-hero">
        <h1>System Architecture & AI Models</h1>
        <p className="subtitle">
          Discover the technology powering our multi-modal dog emotion classification engine. Click on any component to dive deeper.
        </p>
      </div>

      {/* Models Grid */}
      <h2 className="stagger-item section-title">Core Intelligence & Storage</h2>
      <div className="models-grid">
        
        {/* Vision Model */}
        <div 
            className={`stagger-item model-card vision-card ${activeModel === 'vision' ? 'expanded-card' : ''}`}
            onClick={() => toggleModel('vision')}
        >
          <div className="card-header">
            <Camera className="float-icon" size={40} color="#3b82f6" />
            <div>
                <h3>Vision Model (CNN)</h3>
                <span className="click-to-expand">Click to expand</span>
            </div>
          </div>
          <p>
            Powered by a Convolutional Neural Network (CNN) specifically fine-tuned for canine facial tracking and posture detection. 
          </p>
          <ul className="tech-details">
            <li><Layers size={16}/> Architecture: MobileNetV2 Base</li>
            <li><Database size={16}/> Parameters: ~3.5 Million</li>
            <li><Cpu size={16}/> Input: 224x224 RGB Images</li>
          </ul>

          {activeModel === 'vision' && (
            <div className="model-details-vision">
                <div className="why-choose">
                    <strong>Why we chose this:</strong> We selected MobileNetV2 as the base architecture because it provides an optimal balance between accuracy and computational footprint. Its depthwise separable convolutions allow it to extract high-level semantic features (like ears, eyes, and snout configurations) without requiring massive computational power, making it perfect for real-time edge processing.
                </div>
                <div className="training-stats">
                    <h4>Training Log Statistics (Emotion_predict.ipynb)</h4>
                    <div className="stats-grid">
                        <div className="stat-box"><span>~7,488</span>Images</div>
                        <div className="stat-box"><span>234</span>Steps / Epoch</div>
                        <div className="stat-box"><span>32</span>Batch Size</div>
                        <div className="stat-box"><span>~54%</span>Validation Acc</div>
                    </div>
                </div>
            </div>
          )}
        </div>

        {/* Audio Model */}
        <div 
            className={`stagger-item model-card audio-card ${activeModel === 'audio' ? 'expanded-card' : ''}`}
            onClick={() => toggleModel('audio')}
        >
          <div className="card-header">
            <Mic className="float-icon" size={40} color="#8b5cf6" />
            <div>
                <h3>Audio Edge Model</h3>
                <span className="click-to-expand">Click to expand</span>
            </div>
          </div>
          <p>
            An acoustic classification network that processes audio waveforms using Librosa to extract Mel-Frequency Cepstral Coefficients (MFCCs).
          </p>
          <ul className="tech-details">
            <li><Brain size={16}/> Features: 40 MFCC bands</li>
            <li><Database size={16}/> Extractor: Librosa STFT</li>
            <li><Cpu size={16}/> Classification: Dense Neural Net</li>
          </ul>

          {activeModel === 'audio' && (
            <div className="model-details-audio">
                <div className="why-choose">
                    <strong>Why we chose this:</strong> Using Librosa to extract 40 MFCC bands significantly reduces the dimensionality of raw audio waveforms into easily digestible frequency envelopes. Instead of a complex RNN, a Dense network with massive Batch Normalization (`512 -&gt; 256 -&gt; 128`) mitigates overfitting on short bark clips while capturing timbral characteristics associated with distress vs playfulness.
                </div>
                <div className="training-stats">
                    <h4>Training Log Statistics (Dog_Bark_Emotion_last.ipynb)</h4>
                    <div className="stats-grid">
                        <div className="stat-box"><span>MFCC</span>Feature space</div>
                        <div className="stat-box"><span>.L2</span>Regularization</div>
                        <div className="stat-box"><span>15</span>Patience (ES)</div>
                        <div className="stat-box"><span>Dense</span>Network</div>
                    </div>
                </div>
            </div>
          )}
        </div>

        {/* Generative AI */}
        <div 
            className={`stagger-item model-card genai-card ${activeModel === 'genai' ? 'expanded-card' : ''}`}
            onClick={() => toggleModel('genai')}
        >
          <div className="card-header">
            <Sparkles className="float-icon" size={40} color="#10b981" />
            <div>
                <h3>Behavioral Analysis</h3>
                <span className="click-to-expand">Click to expand</span>
            </div>
          </div>
          <p>
            Integration with Google's Gemini Large Language Model to translate classification tensors into actionable human-readable pet care advice.
          </p>
          <ul className="tech-details">
            <li><Globe size={16}/> Engine: Google Gemini Pro</li>
            <li><Code size={16}/> Integration: REST API</li>
            <li><Cpu size={16}/> Output: Contextual Markdown</li>
          </ul>

          {activeModel === 'genai' && (
            <div className="model-details-genai">
                <div className="why-choose">
                    <strong>Why we chose this:</strong> Outputting raw probability tensors ("Angry: 82%") isn't always useful to an end user. Passing our local classification inferences along with contextual prompt tuning to Gemini transforms raw labels into compassionate, actionable behavioral advice, creating a highly empathetic user experience.
                </div>
            </div>
          )}
        </div>

        {/* Database & Auth */}
        <div 
            className={`stagger-item model-card database-card ${activeModel === 'database' ? 'expanded-card' : ''}`}
            onClick={() => toggleModel('database')}
            style={{ borderColor: activeModel === 'database' ? 'var(--accent)' : 'transparent' }}
        >
          <div className="card-header">
            <Lock className="float-icon" size={40} color="var(--accent)" />
            <div>
                <h3>Identity & Storage</h3>
                <span className="click-to-expand">Click to expand</span>
            </div>
          </div>
          <p>
            Secure user authentication and persistent history tracking using JSON Web Tokens (JWT) and a NoSQL document store.
          </p>
          <ul className="tech-details">
            <li><Database size={16}/> Engine: Distributed MongoDB</li>
            <li><Lock size={16}/> Security: bcrypt Hashing</li>
            <li><Layers size={16}/> Access: JWT Sessions</li>
          </ul>

          {activeModel === 'database' && (
            <div className="model-details-database" style={{ height: 'auto', opacity: 1, marginTop: '1.5rem' }}>
                <div className="why-choose">
                    <strong>Why we chose this:</strong> MongoDB provides an incredibly flexible BSON document schema, allowing us to easily nest variable-length behavioral advice and metadata (like inference confidence) under a user's ID without strict migrations. Raw bcrypt was chosen to ensure passwords are mathematically secured and salted before ever touching the persistence layer.
                </div>
            </div>
          )}
        </div>

      </div>

      {/* Tech Pipeline */}
      <h2 className="stagger-item section-title" style={{ marginTop: '3rem' }}>End-to-End Pipeline</h2>
      <div className="stagger-item pipeline-container">
        
        <PipelineStep 
            id="react" 
            label="React Frontend" 
            Icon={Globe} 
            desc="GSAP & Vite SPA"
            reasoning="Vite provides extremely fast hot-module-replacement (HMR) during development, while React's component logic paired perfectly with GSAP to mount our complex timeline animations seamlessly across state renders." 
        />
        
        <div className="pipeline-connector">
          <div className="animated-line"></div>
        </div>

        <PipelineStep 
            id="fastapi" 
            label="FastAPI Backend" 
            Icon={Server} 
            desc="Python Routing"
            reasoning="FastAPI is an asynchronous Python framework that effortlessly bridges native Python AI libraries (TensorFlow, Librosa) to standard HTTP endpoints. It's wildly fast and comes with automatic interactive docs." 
        />

        <div className="pipeline-connector">
          <div className="animated-line"></div>
        </div>

        <PipelineStep 
            id="tf" 
            label="TensorFlow" 
            Icon={Brain} 
            desc="Model Inference"
            reasoning="Tensorflow/Keras was chosen because we exported our trained `.ipynb` architectures directly into `.h5` files, which TensorFlow rapidly loads and runs high-performance tensor linear algebra predictions on with very low latency." 
        />
        <div className="pipeline-connector">
          <div className="animated-line"></div>
        </div>

        <PipelineStep 
            id="mongo" 
            label="MongoDB" 
            Icon={Database} 
            desc="Persistence Layer"
            reasoning="MongoDB natively integrates with the asynchronous Motor engine in FastAPI, allowing our backend to stream high-throughput classification history directly into the NoSQL store without blocking the API." 
        />

      </div>
    </div>
  );
};

export default About;
