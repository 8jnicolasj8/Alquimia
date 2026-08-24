import React, { useEffect, useState } from 'react';
import { cmsStore } from './services/cmsStore';
import Hero from './components/Hero';
import BackgroundEffect from './components/BackgroundEffect';
import EventSection from './components/EventSection';
import InteractiveGallery from './components/InteractiveGallery';
import GlitchSection from './components/GlitchSection';
import AdminDashboard from './components/AdminDashboard';
import { Shield } from 'lucide-react';
import confetti from 'canvas-confetti';

const App: React.FC = () => {
  const [, setConfig] = useState(cmsStore.getConfig());
  const [isAdminView, setIsAdminView] = useState(() => {
    return (
      window.location.pathname.includes('/admin') ||
      window.location.search.includes('admin=true') ||
      window.location.hash.includes('admin')
    );
  });

  useEffect(() => {
    const unsubscribe = cmsStore.subscribe(() => {
      setConfig(cmsStore.getConfig());
    });

    const handlePopState = () => {
      setIsAdminView(
        window.location.pathname.includes('/admin') ||
        window.location.search.includes('admin=true') ||
        window.location.hash.includes('admin')
      );
    };

    window.addEventListener('popstate', handlePopState);

    // Initial confetti effect
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E60000', '#FFFFFF', '#050505']
      });
    }, 1000);

    return () => {
      unsubscribe();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  if (isAdminView) {
    return <AdminDashboard onClose={() => setIsAdminView(false)} />;
  }

  return (
    <>
      <BackgroundEffect />
      <main style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <GlitchSection>
          <Hero />
        </GlitchSection>

        <GlitchSection>
          <EventSection />
        </GlitchSection>

        <GlitchSection>
          <InteractiveGallery />
        </GlitchSection>

        {/* Discrete Footer Admin link */}
        <footer style={{
          padding: '2rem 1.5rem 3rem 1.5rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <span>© 2026 Fiesta Alquimia. Todos los derechos reservados.</span>
          <button
            onClick={() => setIsAdminView(true)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255,255,255,0.3)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.75rem'
            }}
          >
            <Shield size={12} /> Admin
          </button>
        </footer>
      </main>
    </>
  );
};

export default App;
