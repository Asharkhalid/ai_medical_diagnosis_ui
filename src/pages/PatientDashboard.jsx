import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, FileText, CheckCircle, Activity, Info, History, HelpCircle, ShieldAlert, Scale } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { useLocation } from 'react-router-dom';
import { apiRequest, downloadFile, ApiError } from '../utils/api';
import { useToast } from '../context/ToastContext';

const PatientDashboard = () => {
  const location = useLocation();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'new');
  const [symptoms, setSymptoms] = useState('');
  const [severity, setSeverity] = useState('2');
  const [duration, setDuration] = useState('2');

  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [results, setResults] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [diagnosisHistory, setDiagnosisHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState(null);

  const handleDownloadReport = async (diagnosisId) => {
    setDownloadingId(diagnosisId);
    try {
      await downloadFile(`/api/diagnosis/${diagnosisId}/report`, `diagnosis-report-${diagnosisId}.pdf`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to download the report.');
    } finally {
      setDownloadingId(null);
    }
  };

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const data = await apiRequest('/api/history');
      setDiagnosisHistory(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load your diagnosis history.';
      setHistoryError(message);
      toast.error(message);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleDiagnose = async (e) => {
    e.preventDefault();
    if (!symptoms) return;
    setIsDiagnosing(true);
    setResults(null);

    try {
      const data = await apiRequest('/api/diagnose', {
        method: 'POST',
        body: {
          input_text: symptoms,
          severity: parseInt(severity),
          duration: parseInt(duration)
        },
      });

      setResults(data);
      if (data.insufficient_confidence) {
        toast.info('We need more detail to generate a diagnosis.');
      } else {
        toast.success('Diagnosis complete.');
      }
      // Refresh history data behind the scenes
      fetchHistory();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to process diagnosis.';
      toast.error(message);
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

          {/* Insufficient-confidence Section */}
          {results && results.insufficient_confidence && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card glass">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HelpCircle size={20} color="var(--color-primary)" />
                We need a bit more detail
              </h3>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: results.extracted_symptoms?.length ? '1rem' : 0 }}>{results.message}</p>
              {results.appliedRule && (
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: 'var(--radius-md)' }}>
                  <Scale size={18} color="var(--color-primary)" style={{ flex: 'none', marginTop: '0.1rem' }} />
                  <span style={{ fontSize: '0.875rem' }}><strong>Expert rule applied:</strong> "{results.appliedRule.condition}" → {results.appliedRule.action} (priority {results.appliedRule.priority}).</span>
                </div>
              )}
              {results.extracted_symptoms && results.extracted_symptoms.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {results.extracted_symptoms.map((sym, i) => (
                    <span key={i} style={{ padding: '0.25rem 0.75rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', fontSize: '0.875rem', border: '1px solid var(--color-border)', textTransform: 'capitalize' }}>
                      {sym.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )}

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

              {results.predictions.rankedPredictions && results.predictions.rankedPredictions.length > 1 && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>Other Possible Conditions</h4>
                  <div style={{ width: '100%', height: 36 * results.predictions.rankedPredictions.length + 20 }}>
                    <ResponsiveContainer>
                      <BarChart data={results.predictions.rankedPredictions} layout="vertical" margin={{ left: 10, right: 20 }}>
                        <XAxis type="number" domain={[0, 100]} unit="%" stroke="var(--color-text-muted)" fontSize={12} />
                        <YAxis type="category" dataKey="disease" width={120} stroke="var(--color-text-muted)" fontSize={12} />
                        <Tooltip formatter={(value) => `${value}%`} contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                        <Bar dataKey="confidence" radius={[0, 4, 4, 0]}>
                          {results.predictions.rankedPredictions.map((entry, i) => (
                            <Cell key={i} fill={i === 0 ? 'var(--color-secondary)' : 'var(--color-primary)'} fillOpacity={i === 0 ? 1 : 0.5} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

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
                {results.predictions.explanationText && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text)', marginBottom: '1rem', lineHeight: 1.6 }}>{results.predictions.explanationText}</p>
                )}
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

              {results.appliedRule && (
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1.5rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: 'var(--radius-md)' }}>
                  <Scale size={18} color="var(--color-primary)" style={{ flex: 'none', marginTop: '0.1rem' }} />
                  <span style={{ fontSize: '0.875rem' }}><strong>Adjusted by expert rule:</strong> "{results.appliedRule.condition}" → {results.appliedRule.action} (priority {results.appliedRule.priority}).</span>
                </div>
              )}

              {results.recommendation && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--color-text-muted)' }}>Recommendations</h4>
                  {results.recommendation.is_critical && (
                    <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', marginBottom: '0.75rem', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 'var(--radius-md)' }}>
                      <ShieldAlert size={18} color="#ef4444" style={{ flex: 'none', marginTop: '0.1rem' }} />
                      <span style={{ fontSize: '0.875rem' }}><strong>This may be serious.</strong> Please consult a doctor promptly.</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ padding: '0.75rem 1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
                      <strong>Precautions: </strong>{results.recommendation.precautions}
                    </div>
                    <div style={{ padding: '0.75rem 1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
                      <strong>Basic Remedies: </strong>{results.recommendation.remedies}
                    </div>
                  </div>
                </div>
              )}

              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => handleDownloadReport(results.diagnosis_id)} disabled={downloadingId === results.diagnosis_id}>
                <FileText size={18} />
                {downloadingId === results.diagnosis_id ? 'Preparing PDF...' : 'Save & Download PDF'}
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
          ) : historyError ? (
            <div style={{ textAlign: 'center', color: '#ef4444', padding: '2rem' }}>{historyError}</div>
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
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '0.875rem' }}
                        onClick={() => handleDownloadReport(record.diagnosis_id)}
                        disabled={downloadingId === record.diagnosis_id}
                      >
                        <FileText size={16} /> {downloadingId === record.diagnosis_id ? '...' : 'PDF'}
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
