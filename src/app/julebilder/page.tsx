'use client';

import { useEffect, useState } from 'react';

interface Slide {
  id: string;
  tittel: string;
  navn: string;
  sted: string;
  bildetekst: string;
  imageUrl: string;
}

export default function JulebilderSkjerm() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSlides = async () => {
    try {
      const res = await fetch('/api/julebilder', { cache: 'no-store' });
      if (!res.ok) {
        setError(`API svarte med status ${res.status}`);
        return;
      }
      const data = await res.json();
      if (data.slides && Array.isArray(data.slides)) {
        setSlides(data.slides);
        setError(null);
      } else {
        setError('Ingen slides-liste funnet i svaret');
      }
    } catch (e) {
      console.error('Kunne ikke laste bilder:', e);
      setError('Kunne ikke kontakte /api/julebilder');
    } finally {
      setLoading(false);
    }
  };

  // Hent bilder ved oppstart, og se etter nye godkjente bilder hvert 20. minutt
  useEffect(() => {
    fetchSlides();
    const refreshInterval = setInterval(fetchSlides, 1200000);
    return () => clearInterval(refreshInterval);
  }, []);

  // Bytt bilde hvert 19. sekund
  useEffect(() => {
    if (slides.length <= 1) return;
    const slideInterval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 19000);
    return () => clearInterval(slideInterval);
  }, [slides.length]);

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          width: '100vw',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          fontFamily: 'sans-serif',
        }}
      >
        Laster julebilder fra Eiksenteret Sortland...
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          height: '100vh',
          width: '100vw',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          fontFamily: 'sans-serif',
          padding: '32px',
          textAlign: 'center',
        }}
      >
        <p style={{ marginBottom: '12px' }}>Kunne ikke laste julebilder</p>
        <p style={{ color: '#94a3b8', fontSize: '18px' }}>{error}</p>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div
        style={{
          height: '100vh',
          width: '100vw',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          padding: '32px',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontSize: '42px', marginBottom: '16px' }}>
          Del ditt julebilde med oss!
        </h1>
        <p style={{ fontSize: '24px', color: '#cbd5e1' }}>
          Ingen godkjente bilder ennå – send inn ditt bidrag!
        </p>
      </div>
    );
  }

  const current = slides[index % slides.length];
  const harEkstraTekst =
    current.bildetekst && current.bildetekst.trim() !== current.tittel.trim();

  return (
    <main
      style={{
        position: 'relative',
        height: '100vh',
        width: '100vw',
        backgroundColor: '#020617',
        overflow: 'hidden',
        userSelect: 'none',
        fontFamily: 'sans-serif',
      }}
    >
      {/* Selve bildet – uten tung blur-bakgrunn som kan krasje eldre WebView */}
      <div
        style={{
          position: 'relative',
          height: '100%',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          boxSizing: 'border-box',
        }}
      >
        <img
          key={current.id}
          src={current.imageUrl}
          alt={current.tittel}
          style={{
            maxHeight: '100%',
            maxWidth: '100%',
            objectFit: 'contain',
            borderRadius: '12px',
          }}
        />
      </div>

      {/* Enkel mørk overgang nederst slik at teksten alltid er lesbar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '220px',
          background:
            'linear-gradient(to top, rgba(2,6,23,0.92), rgba(2,6,23,0.45), rgba(2,6,23,0))',
          pointerEvents: 'none',
        }}
      />

      {/* Tittel og kreditering nederst til venstre */}
      <div
        style={{
          position: 'absolute',
          bottom: '40px',
          left: '40px',
          maxWidth: '70%',
          color: '#ffffff',
        }}
      >
        <h2
          style={{
            fontSize: '44px',
            fontWeight: 600,
            margin: '0 0 8px 0',
          }}
        >
          {current.tittel}
        </h2>

        {harEkstraTekst && (
          <p
            style={{
              fontSize: '24px',
              color: '#e2e8f0',
              margin: '0 0 10px 0',
            }}
          >
            {current.bildetekst}
          </p>
        )}

        <div
          style={{
            fontSize: '20px',
            color: '#cbd5e1',
          }}
        >
          <span>Foto: {current.navn}</span>
          {current.sted && <span> • {current.sted}</span>}
        </div>
      </div>

      {/* Diskret teller nede til høyre */}
      <div
        style={{
          position: 'absolute',
          bottom: '40px',
          right: '40px',
          backgroundColor: 'rgba(2, 6, 23, 0.78)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: '9999px',
          padding: '10px 18px',
          color: '#e2e8f0',
          fontSize: '18px',
        }}
      >
        <span>Eiksenteret Sortland</span>
        {slides.length > 1 && (
          <span>
            {' '}
            | {(index % slides.length) + 1} / {slides.length}
          </span>
        )}
      </div>
    </main>
  );
}