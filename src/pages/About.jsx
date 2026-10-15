import { motion } from 'framer-motion';
import { GraduationCap, Brain, Stethoscope, ShieldCheck, Info } from 'lucide-react';

const points = [
  {
    icon: Brain,
    title: 'How a diagnosis is produced',
    body: "Free-text symptoms are parsed by an NLP layer that maps everyday phrasing onto a standard symptom vocabulary, then passed to a trained classifier alongside the severity and duration you select. The result includes a predicted condition, a confidence score, and the factors that influenced it.",
  },
  {
    icon: Stethoscope,
    title: 'A human stays in the loop',
    body: 'Every prediction can be reviewed by a doctor account, marked validated or rejected, and annotated with feedback the patient sees on their own history — the model suggests, it does not have the final word.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    body: 'Patients submit symptoms and view their own history. Doctors review and validate predictions. Admins manage the underlying vocabulary, datasets, and user roles. Each area is only reachable once you are signed in with the matching role.',
  },
];

const About = () => {
  return (
    <div className="container animate-fade-in" style={{ padding: '4rem 2rem', maxWidth: '860px', margin: '0 auto' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: 'center', marginBottom: '3rem' }}
      >
        <div
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.9rem',
            borderRadius: 'var(--radius-full)', background: 'var(--color-surface)', border: '1px solid var(--color-border)',
            fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem',
          }}
        >
          <GraduationCap size={16} /> University coursework project
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.15 }}>
          About Vitality AI
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', maxWidth: '620px', margin: '0 auto' }}>
          Vitality AI is a student-built prototype exploring how natural-language symptom intake, a trained
          machine-learning classifier, and a clinician review workflow can fit together in a single application.
        </p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
        {points.map(({ icon: Icon, title, body }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.1 }}
            className="card glass"
            style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}
          >
            <div
              style={{
                flex: 'none', width: '44px', height: '44px', borderRadius: 'var(--radius-md)',
                background: 'var(--gradient-primary)', color: 'white', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Icon size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>{title}</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>{body}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        style={{
          display: 'flex', gap: '0.75rem', padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-md)',
          background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)',
        }}
      >
        <Info size={20} color="#ef4444" style={{ flex: 'none', marginTop: '0.1rem' }} />
        <p style={{ fontSize: '0.9rem', color: 'var(--color-text)', lineHeight: 1.6 }}>
          <strong>This is an educational demo, not a medical device.</strong> Its predictions are generated for
          coursework purposes and should never be used to make real health decisions. If you are unwell, please
          seek advice from a qualified healthcare professional.
        </p>
      </motion.div>
    </div>
  );
};

export default About;
