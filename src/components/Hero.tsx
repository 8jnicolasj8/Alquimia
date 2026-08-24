import React from 'react';
import { cmsStore } from '../services/cmsStore';

const Hero: React.FC = () => {
  const config = cmsStore.getConfig();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
      textAlign: 'center'
    }}>
      <h1 className="text-gradient" style={{
        fontSize: 'clamp(3rem, 10vw, 8rem)',
        lineHeight: 1,
        marginBottom: '1rem',
        letterSpacing: '-0.05em'
      }}>
        {config.event_data.title}
      </h1>
      
      <p style={{
        fontSize: '1.5rem',
        textTransform: 'uppercase',
        letterSpacing: '0.2em',
        color: 'var(--brand-red)',
        marginBottom: '3rem'
      }}>
        {config.event_data.subtitle}
      </p>
    </div>
  );
};

export default Hero;
