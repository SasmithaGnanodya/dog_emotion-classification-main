import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { History as HistoryIcon, Clock, Filter } from 'lucide-react';
import { fetchHistory } from '../api';

const History = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const containerRef = useRef(null);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const data = await fetchHistory();
                setRecords(data);
                
                if (containerRef.current) {
                    gsap.fromTo('.history-card',
                        { y: 30, opacity: 0 },
                        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" }
                    );
                }
            } catch (err) {
                setError('Failed to load history data');
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, []);

    return (
        <div className="history-container" ref={containerRef}>
            <div className="history-header">
                <h2><HistoryIcon color="var(--primary)" size={28} style={{ marginRight: '10px', verticalAlign: 'bottom' }} /> Analysis History</h2>
                <p>Review the past emotions detected by your Neural Engines.</p>
            </div>

            {loading ? (
                <div className="loader-container">
                    <div className="loader"></div>
                    <p>Fetching Brain Logs...</p>
                </div>
            ) : error ? (
                <div className="auth-error" style={{ textAlign: 'center' }}>{error}</div>
            ) : records.length === 0 ? (
                <div className="empty-state">
                    <Clock size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                    <h3>No Logs Found</h3>
                    <p>You haven't classified any images or audio clips yet.</p>
                </div>
            ) : (
                <div className="history-grid">
                    {records.map(record => (
                        <div key={record.id} className="history-card feature-card">
                            <div className="history-card-header">
                                <span className={`type-badge ${record.input_type}`}>{record.input_type.toUpperCase()}</span>
                                <span className="timestamp">{new Date(record.timestamp).toLocaleString()}</span>
                            </div>
                            <h3>{record.prediction}</h3>
                            <div className="confidence-meter">
                                <span>Confidence:</span>
                                <div className="meter-bg">
                                    <div className="meter-fill" style={{ width: `${record.confidence * 100}%` }}></div>
                                </div>
                                <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{(record.confidence * 100).toFixed(1)}%</span>
                            </div>
                            {record.advice && (
                                <div className="history-advice">
                                    <p className="advice-preview">{record.advice.slice(0, 100)}...</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default History;
