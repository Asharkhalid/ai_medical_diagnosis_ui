import { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Users, Shield, LineChart, Upload } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('datasets');

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Admin Console</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('datasets')} className={`btn ${activeTab === 'datasets' ? 'btn-primary' : 'btn-secondary'}`}>
          <Database size={18} /> Datasets
        </button>
        <button onClick={() => setActiveTab('users')} className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}>
          <Users size={18} /> Users
        </button>
        <button onClick={() => setActiveTab('performance')} className={`btn ${activeTab === 'performance' ? 'btn-primary' : 'btn-secondary'}`}>
          <LineChart size={18} /> Model Performance
        </button>
        <button onClick={() => setActiveTab('audit')} className={`btn ${activeTab === 'audit' ? 'btn-primary' : 'btn-secondary'}`}>
          <Shield size={18} /> Audit Logs
        </button>
      </div>

      {activeTab === 'datasets' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Dataset Validation & Import</h3>
          <div style={{ border: '2px dashed var(--color-border)', padding: '3rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
            <Upload size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p style={{ marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Drag and drop CSV/JSON datasets here for ML training</p>
            <button className="btn btn-secondary">Browse Files</button>
          </div>
          
          <h4 style={{ fontSize: '1.1rem', marginTop: '2rem', marginBottom: '1rem' }}>Active Datasets</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '1rem' }}>Dataset Name</th>
                <th style={{ padding: '1rem' }}>Records</th>
                <th style={{ padding: '1rem' }}>Last Updated</th>
                <th style={{ padding: '1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '1rem' }}>symptoms_v2.csv</td>
                <td style={{ padding: '1rem' }}>45,210</td>
                <td style={{ padding: '1rem' }}>2026-07-10</td>
                <td style={{ padding: '1rem', color: 'var(--color-secondary)' }}>Active</td>
              </tr>
            </tbody>
          </table>
        </motion.div>
      )}

      {activeTab === 'performance' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Model Performance (Random Forest v1.2)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>94.2%</div>
              <div style={{ color: 'var(--color-text-muted)' }}>Accuracy</div>
            </div>
            <div style={{ padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>91.5%</div>
              <div style={{ color: 'var(--color-text-muted)' }}>Precision</div>
            </div>
            <div style={{ padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#f59e0b' }}>93.8%</div>
              <div style={{ color: 'var(--color-text-muted)' }}>Recall</div>
            </div>
          </div>
        </motion.div>
      )}
      
      {(activeTab === 'users' || activeTab === 'audit') && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--color-text-muted)' }}>
            Module configuration pending API integration...
          </h3>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
