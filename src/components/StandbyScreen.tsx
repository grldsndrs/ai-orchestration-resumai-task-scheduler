import React from 'react';

const StandbyScreen: React.FC = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      width: '100vw',
      backgroundColor: '#05080e',
      color: '#fff',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      textAlign: 'center',
      padding: '2rem'
    }}>
      <div style={{
        backgroundColor: '#1e293b',
        padding: '2rem',
        borderRadius: '0.5rem',
        border: '1px solid #334155',
        maxWidth: '500px'
      }}>
        <h1 style={{ color: '#3b82f6', marginBottom: '1rem' }}>🐘 Quota Elephant Standby</h1>
        <p style={{ color: '#94a3b8', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          This application is an Office Add-in. It is currently running in an AI Studio preview environment (<code>.run.app</code>).
        </p>
        <p style={{ color: '#94a3b8', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          To prevent infinite restart loops and quota exhaustion, the standard Office initialization sequence has been halted.
        </p>
        <div style={{
          backgroundColor: '#0f172a',
          padding: '1rem',
          borderRadius: '0.25rem',
          border: '1px solid #1e293b',
          fontSize: '0.9rem',
          color: '#cbd5e1'
        }}>
          <strong>Status:</strong> Standing by. Development server is active.
        </div>
      </div>
    </div>
  );
};

export default StandbyScreen;
