import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, Users, Shield, LineChart, Upload, Book, Trash2, Plus, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('datasets');
  const [synonyms, setSynonyms] = useState({});
  const [datasets, setDatasets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  // Form State
  const [newPhrase, setNewPhrase] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [editingPhrase, setEditingPhrase] = useState(null);
  const [editPhrase, setEditPhrase] = useState('');
  const [editTarget, setEditTarget] = useState('');

  useEffect(() => {
    if (activeTab === 'synonyms') {
      fetchSynonyms();
    } else if (activeTab === 'datasets') {
      fetchDatasets();
    } else if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchSynonyms = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:8000/api/admin/synonyms', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.status === 403) {
        throw new Error('Access Denied. You must have Admin privileges.');
      }
      
      if (!response.ok) throw new Error('Failed to fetch synonyms');
      
      const data = await response.json();
      setSynonyms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDatasets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/admin/datasets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDatasets(data.datasets);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setError(null);
    setSuccess(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ role: parseInt(newRole) })
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to update role');
      }
      
      setSuccess("User role updated successfully!");
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setError(null);
    setSuccess(null);
    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/admin/datasets/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Upload failed');
      }
      
      setSuccess("Dataset uploaded successfully!");
      fetchDatasets();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTrainModel = async () => {
    setError(null);
    setSuccess(null);
    setTraining(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/admin/datasets/train', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Training failed');
      }
      
      const data = await response.json();
      setSuccess(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setTraining(false);
    }
  };

  const handleAddSynonym = async (e) => {
    e.preventDefault();
    if (!newPhrase || !newTarget) return;
    
    setError(null);
    setSuccess(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/admin/synonyms', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ phrase: newPhrase, target: newTarget })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to add synonym');
      }
      
      const result = await response.json();
      setSuccess(result.message);
      setNewPhrase('');
      setNewTarget('');
      fetchSynonyms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteSynonym = async (phrase) => {
    setError(null);
    setSuccess(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/admin/synonyms/${phrase}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Failed to delete synonym');
      
      setSuccess(`Synonym '${phrase}' removed successfully.`);
      fetchSynonyms();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveEdit = async (originalPhrase) => {
    if (!editPhrase || !editTarget) return;
    setError(null);
    setSuccess(null);
    
    try {
      const token = localStorage.getItem('token');
      
      // If the phrase changed, delete the old one first
      if (originalPhrase !== editPhrase) {
        const deleteResponse = await fetch(`http://localhost:8000/api/admin/synonyms/${originalPhrase}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!deleteResponse.ok) {
          console.warn("Failed to delete old synonym before update");
        }
      }
      
      const response = await fetch('http://localhost:8000/api/admin/synonyms', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ phrase: editPhrase, target: editTarget })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update synonym');
      }
      
      setSuccess(`Synonym '${editPhrase}' updated successfully.`);
      setEditingPhrase(null);
      fetchSynonyms();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Admin Console</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('synonyms')} className={`btn ${activeTab === 'synonyms' ? 'btn-primary' : 'btn-secondary'}`}>
          <Book size={18} /> Medical Ontology (Synonyms)
        </button>
        <button onClick={() => setActiveTab('datasets')} className={`btn ${activeTab === 'datasets' ? 'btn-primary' : 'btn-secondary'}`}>
          <Database size={18} /> Datasets
        </button>
        <button onClick={() => setActiveTab('users')} className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}>
          <Users size={18} /> Users
        </button>
        <button onClick={() => setActiveTab('performance')} className={`btn ${activeTab === 'performance' ? 'btn-primary' : 'btn-secondary'}`}>
          <LineChart size={18} /> Model Performance
        </button>
      </div>

      {error && (
        <div style={{ padding: '1rem', marginBottom: '2rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={20} /> {error}
        </div>
      )}
      
      {success && (
        <div style={{ padding: '1rem', marginBottom: '2rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-secondary)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield size={20} /> {success}
        </div>
      )}

      {activeTab === 'synonyms' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Book size={20} color="var(--color-primary)" />
            Manage Medical Ontology Synonyms
          </h3>
          
          <form onSubmit={handleAddSynonym} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem', padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
            <div className="input-group" style={{ flex: 1, margin: 0 }}>
              <label className="input-label">Patient Phrase (Typo or Synonym)</label>
              <input type="text" className="input-field" value={newPhrase} onChange={(e) => setNewPhrase(e.target.value)} placeholder="e.g. tummy hurt" required />
            </div>
            <div className="input-group" style={{ flex: 1, margin: 0 }}>
              <label className="input-label">Standard Medical Target</label>
              <input type="text" className="input-field" value={newTarget} onChange={(e) => setNewTarget(e.target.value)} placeholder="e.g. abdominal_pain" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              <Plus size={18} /> Add
            </button>
          </form>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading ontology data...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem' }}>Patient Phrase</th>
                  <th style={{ padding: '1rem' }}>Target Extracted Term</th>
                  <th style={{ padding: '1rem', width: '100px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(synonyms).map(([phrase, target]) => (
                  <tr key={phrase} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontStyle: 'italic' }}>
                      {editingPhrase === phrase ? (
                        <input 
                          type="text" 
                          className="input-field" 
                          value={editPhrase} 
                          onChange={(e) => setEditPhrase(e.target.value)} 
                          style={{ padding: '0.35rem', margin: 0, width: '100%' }}
                        />
                      ) : (
                        `"${phrase}"`
                      )}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                      {editingPhrase === phrase ? (
                        <input 
                          type="text" 
                          className="input-field" 
                          value={editTarget} 
                          onChange={(e) => setEditTarget(e.target.value)} 
                          style={{ padding: '0.35rem', margin: 0, width: '100%' }}
                        />
                      ) : (
                        target
                      )}
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      {editingPhrase === phrase ? (
                        <>
                          <button onClick={() => handleSaveEdit(phrase)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Save</button>
                          <button onClick={() => setEditingPhrase(null)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => { setEditingPhrase(phrase); setEditPhrase(phrase); setEditTarget(target); }} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', padding: '0.5rem' }} title="Edit mapping">
                            Edit
                          </button>
                          <button onClick={() => handleDeleteSynonym(phrase)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }} title="Remove mapping">
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      )}

      {activeTab === 'datasets' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Dataset Validation & Import</h3>
          
          <div style={{ border: '2px dashed var(--color-border)', padding: '3rem', textAlign: 'center', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
            <Upload size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p style={{ marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Upload a new CSV dataset for ML training</p>
            
            <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-block' }}>
              Browse Files
              <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} disabled={loading || training} />
            </label>
            {loading && <div style={{ marginTop: '1rem', color: 'var(--color-primary)' }}>Uploading...</div>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2.5rem', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1.1rem', margin: 0 }}>Active Datasets</h4>
            <button onClick={handleTrainModel} disabled={training || datasets.length === 0} className="btn btn-primary">
              {training ? 'Training Model...' : 'Retrain Random Forest Model'}
            </button>
          </div>
          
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
              {datasets.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No datasets found on server.</td>
                </tr>
              ) : (
                datasets.map(ds => (
                  <tr key={ds.name} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{ds.name}</td>
                    <td style={{ padding: '1rem' }}>{ds.records.toLocaleString()} rows</td>
                    <td style={{ padding: '1rem' }}>{ds.last_updated}</td>
                    <td style={{ padding: '1rem', color: 'var(--color-secondary)', fontWeight: 600 }}>{ds.status}</td>
                  </tr>
                ))
              )}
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
          </div>
        </motion.div>
      )}
      
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} color="var(--color-primary)" />
            User Management & Roles
          </h3>
          
          {loading && users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading users...</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                    <th style={{ padding: '1rem' }}>Full Name</th>
                    <th style={{ padding: '1rem' }}>Email Address</th>
                    <th style={{ padding: '1rem' }}>Registered On</th>
                    <th style={{ padding: '1rem' }}>Access Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.user_id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{user.full_name}</td>
                      <td style={{ padding: '1rem' }}>{user.email}</td>
                      <td style={{ padding: '1rem' }}>
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <select 
                          value={user.role} 
                          onChange={(e) => handleRoleChange(user.user_id, e.target.value)}
                          style={{
                            padding: '0.35rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border)',
                            background: 'var(--color-surface)',
                            color: 'var(--color-text)',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="1">Patient</option>
                          <option value="2">Doctor</option>
                          <option value="3">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
