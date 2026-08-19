import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, Activity, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch('http://localhost:8000/api/users/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
          throw new Error('Failed to load profile data');
        }

        const data = await response.json();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  if (loading) {
    return (
      <div className="container flex-center" style={{ minHeight: '60vh', flexDirection: 'column' }}>
        <Loader2 size={48} className="spin" color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '1.5rem' }}>Loading Profile...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <div className="card glass" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Error Loading Profile</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>{error}</p>
        </div>
      </div>
    );
  }

  // Convert role integer to string
  const getRoleName = (roleId) => {
    switch(roleId) {
      case 1: return 'Patient';
      case 2: return 'Doctor';
      case 3: return 'Admin';
      default: return 'Unknown';
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>My Profile</h2>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '2rem' }}>
          <div style={{ width: '80px', height: '80px', background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <User size={40} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{profile.full_name}</h3>
            <div style={{ color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={16} /> {getRoleName(profile.role)} Account
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          
          <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Mail size={16} /> Email Address
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>{profile.email}</div>
          </div>

          <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Calendar size={16} /> Member Since
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>
              {new Date(profile.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>

          <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Activity size={16} /> Total Diagnoses
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>{profile.diagnosis_count} Processed</div>
          </div>

        </div>

      </motion.div>
    </div>
  );
};

export default Profile;
