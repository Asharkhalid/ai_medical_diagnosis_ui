import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, FileText, CheckCircle, Activity, Info, History } from 'lucide-react';

const PatientDashboard = () => {
  const [activeTab, setActiveTab] = useState('new');
  const [symptoms, setSymptoms] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [results, setResults] = useState(null);

  // Mock History Data
  const diagnosisHistory = [
    { id: '1', date: '2026-07-10', symptoms: 'Fever, sore throat', prediction: 'Viral Pharyngitis', confidence: 88.5, status: 'Validated' },
    { id: '2', date: '2026-06-22', symptoms: 'Stomach ache, nausea', prediction: 'Gastroenteritis', confidence: 91.2, status: 'Validated' },
  ];

  const handleDiagnose = (e) => {
    e.preventDefault();
    if (!symptoms) return;
    setIsDiagnosing(true);
    
    // Simulate API delay
    setTimeout(() => {
      setResults({
        disease: "Acute Migraine",
        confidence: 92.5,
        extractedSymptoms: ["headache", "sensitivity to light", "nausea"],
        influentialFactors: [
          { name: "headache (severity high)", impact: 85 },
          { name: "light sensitivity", impact: 60 },
          { name: "nausea", impact: 40 }
        ],
        precautions: "Rest in a dark, quiet room. Stay hydrated.",
        remedies: "Over-the-counter pain relievers if approved by doctor.",
        isCritical: false
      });
      setIsDiagnosing(false);
    }, 1500);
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
                  <select className="input-field">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Duration</label>
                  <select className="input-field">
                    <option>Hours</option>
                    <option>Days</option>
                    <option>Weeks</option>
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
          {results && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card glass"
            >
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={20} color="var(--color-secondary)" />
                Diagnosis Results
              </h3>
              
              <div style={{ marginBottom: '1.5rem', padding: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Predicted Condition</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{results.disease}</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Confidence Score: {results.confidence}%</div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>Extracted Symptoms</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {results.extractedSymptoms.map((sym, i) => (
                    <span key={i} style={{ padding: '0.25rem 0.75rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', fontSize: '0.875rem', border: '1px solid var(--color-border)' }}>
                      {sym}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--color-text-muted)' }}>Explainable AI (Influencing Factors)</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {results.influentialFactors.map((factor, i) => (
                    <div key={i}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                        <span>{factor.name}</span>
                        <span style={{ fontWeight: 600 }}>{factor.impact}%</span>
                      </div>
                      <div style={{ height: '6px', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${factor.impact}%`, background: 'var(--gradient-primary)' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div style={{ marginBottom: '1.5rem' }}>
                 <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>Recommendations</h4>
                 <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>Precautions:</strong> {results.precautions}</p>
                 <p style={{ fontSize: '0.9rem' }}><strong>Remedies:</strong> {results.remedies}</p>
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
                <tr key={record.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem' }}>{record.date}</td>
                  <td style={{ padding: '1rem' }}>{record.symptoms}</td>
                  <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--color-primary)' }}>{record.prediction} ({record.confidence}%)</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.25rem 0.5rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
                      {record.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>
                      <FileText size={16} /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
};

export default PatientDashboard;
