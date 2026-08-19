import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, FileText, CheckCircle, Activity, Info, History, AlertCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const PatientDashboard = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'new');
  const [symptoms, setSymptoms] = useState('');
  const [severity, setSeverity] = useState('2');
  const [duration, setDuration] = useState('2');
  
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const [diagnosisHistory, setDiagnosisHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:8000/api/history', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        cache: 'no-store'
      });
      
      if (!response.ok) throw new Error('Failed to fetch history');
      
      const data = await response.json();
      setDiagnosisHistory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleDiagnose = async (e) => {
    e.preventDefault();
    if (!symptoms) return;
    setIsDiagnosing(true);
    setError(null);
    setResults(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:8000/api/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          input_text: symptoms,
          severity: parseInt(severity),
          duration: parseInt(duration)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to process diagnosis');
      }

      const data = await response.json();
      setResults(data);
      // Refresh history data behind the scenes
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsDiagnosing(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Patient Dashboard</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => setActiveTab('new')} className={`btn ${activeTab === 'new' ? 'btn-primary' : 'btn-secondary'}`}>
          <Activity size={18} /> New Diagnosis
        </button>
        <button onClick={() => setActiveTab('history')} className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}>
          <History size={18} /> Diagnosis History
        </button>
      </div>

      {activeTab === 'new' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          {/* Symptom Input Section */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={20} color="var(--color-primary)" />
              Symptom Evaluation
            </h3>
            
            {error && (
              <div style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}
            
            <form onSubmit={handleDiagnose}>
              <div className="input-group">
                <label className="input-label">Describe your symptoms naturally</label>
                <textarea 
                  className="input-field" 
                  rows="4" 
                  placeholder="e.g. I have had a severe headache and nausea for the past two days..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Severity</label>
                  <select className="input-field" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                    <option value="1">Low</option>
                    <option value="2">Medium</option>
                    <option value="3">High</option>
                  </select>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Duration</label>
                  <select className="input-field" value={duration} onChange={(e) => setDuration(e.target.value)}>
                    <option value="1">Hours</option>
                    <option value="2">Days</option>
                    <option value="3">Weeks</option>
                  </select>
                </div>
              </div>
              
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={isDiagnosing}>
                {isDiagnosing ? 'Processing NLP & ML...' : (
                  <><Send size={18} /> Run Diagnosis</>
                )}
              </button>
            </form>

            <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              <Info size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
              <strong>Disclaimer:</strong> This system is for educational purposes only and does not replace professional medical advice.
            </div>
          </motion.div>

          {/* Results Section */}
          {results && results.predictions && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card glass"
            >
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={20} color="var(--color-secondary)" />
                Diagnosis Results
              </h3>
              
              {results.spell_corrections && Object.keys(results.spell_corrections).length > 0 && (
                <div style={{ marginBottom: '1.5rem', padding: '0.75rem', background: 'rgba(234, 179, 8, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(234, 179, 8, 0.2)' }}>
                  <h4 style={{ fontSize: '0.875rem', color: '#eab308', marginBottom: '0.25rem' }}>Auto-Corrected Terms:</h4>
                  <ul style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    {Object.entries(results.spell_corrections).map(([original, corrected]) => (
                      <li key={original}><em>"{original}"</em> was understood as <strong>{corrected.replace('_', ' ')}</strong></li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div style={{ marginBottom: '1.5rem', padding: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Predicted Condition</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{results.predictions.disease}</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Confidence Score: {results.predictions.confidence}%</div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>Extracted Symptoms</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {results.extracted_symptoms && results.extracted_symptoms.length > 0 ? (
                    results.extracted_symptoms.map((sym, i) => (
                      <span key={i} style={{ padding: '0.25rem 0.75rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', fontSize: '0.875rem', border: '1px solid var(--color-border)', textTransform: 'capitalize' }}>
                        {sym.replace('_', ' ')}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>No standard symptoms mapped.</span>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--color-text-muted)' }}>Explainable AI (Influencing Factors)</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {results.predictions.influentialFactors && results.predictions.influentialFactors.map((factor, i) => (
                    <div key={i}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                        <span style={{ textTransform: 'capitalize' }}>{factor.name.replace('_', ' ')}</span>
                        <span style={{ fontWeight: 600 }}>{factor.impact}%</span>
                      </div>
                      <div style={{ height: '6px', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${factor.impact}%`, background: 'var(--gradient-primary)' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button className="btn btn-secondary" style={{ width: '100%' }}>
                <FileText size={18} />
                Save & Download PDF
              </button>
            </motion.div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Diagnosis History</h3>
          {isLoadingHistory ? (
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>Loading history...</div>
          ) : diagnosisHistory.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>No past diagnoses found. Submit one to get started!</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>Symptoms</th>
                  <th style={{ padding: '1rem' }}>Prediction</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {diagnosisHistory.map((record) => (
                  <React.Fragment key={record.diagnosis_id}>
                    <tr style={{ borderBottom: record.feedback ? 'none' : '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{new Date(record.prediction_timestamp).toLocaleString()}</td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                       {record.extracted_symptoms?.join(', ').replace(/_/g, ' ') || 'None mapped'}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                      {record.predictions?.disease} ({record.predictions?.confidence}%)
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        display: 'inline-flex', alignItems: 'center', padding: '0.25rem 0.5rem', 
                        background: record.validation_status === 0 ? 'rgba(234, 179, 8, 0.1)' : record.validation_status === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                        color: record.validation_status === 0 ? '#eab308' : record.validation_status === 1 ? 'var(--color-secondary)' : '#ef4444', 
                        borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' 
                      }}>
                        {record.validation_status === 0 ? 'Pending' : record.validation_status === 1 ? 'Validated' : 'Rejected'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>
                        <FileText size={16} /> PDF
                      </button>
                    </td>
                  </tr>
                  {record.feedback && (
                    <tr key={`${record.diagnosis_id}-feedback`} style={{ background: 'var(--color-surface)' }}>
                      <td colSpan="5" style={{ padding: '1rem', fontSize: '0.875rem', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                        <strong style={{ color: 'var(--color-primary)' }}>Doctor's Feedback: </strong>
                        {record.feedback}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default PatientDashboard;
