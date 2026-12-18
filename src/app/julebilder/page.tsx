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

  const fetchSlides = async () => {
    try {
      const res = await fetch('/api/julebilder', { cache: 'no-store' });
      const data = await res.json();
      if (data.slides && Array.isArray(data.slides)) {
        setSlides(data.slides);
      }
    } catch (e) {
      console.error('Kunne ikke laste bilder:', e);
    } finally {
      setLoading(false);
    }
  };

  // Hent bilder ved oppstart, og se etter nye godkjente bilder hvert 20. minutt
  useEffect(() => {
    fetchSlides();
    const refreshInterval = setInterval(fetchSlides, 1200000); // 20 min = 1 200 000 ms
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
      <div className="h-screen w-screen bg-slate-950 flex items-center justify-center text-white text-2xl font-light tracking-wide">
        Laster julebilder fra Eiksenteret Sortland...
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center text-white text-center p-8">
        <h1 className="text-4xl font-semibold mb-4">❄️ Del ditt julebilde med oss! 🎄</h1>
        <p className="text-2xl text-slate-300 font-light">
          Ingen godkjente bilder ennå – send inn ditt bidrag!
        </p>
      </div>
    );
  }

  const current = slides[index % slides.length];
  // Vis merknad bare hvis den er fylt ut og ikke er lik tittelen
  const harEkstraTekst =
    current.bildetekst && current.bildetekst.trim() !== current.tittel.trim();

  return (
    <main className="relative h-screen w-screen bg-slate-950 overflow-hidden select-none">
      {/* Uskarp bakgrunn så stående mobilbilder også fyller hele skjermen pent */}
      <img
        src={current.imageUrl}
        alt=""
        className="absolute inset-0 h-full w-full object-cover blur-3xl opacity-40 scale-110 transition-all duration-1000"
      />

      {/* Selve bildet */}
      <div className="relative z-10 h-full w-full flex items-center justify-center p-6 md:p-10">
        <img
          key={current.id}
          src={current.imageUrl}
          alt={current.tittel}
          className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl"
        />
      </div>

      {/* Myk mørk overgang nederst slik at teksten alltid er krystallklar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent z-10" />

      {/* Navn på bildet + diskret kreditering nederst til venstre */}
      <div className="absolute bottom-10 left-10 z-20 max-w-4xl text-white">
        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight drop-shadow-md mb-2">
          {current.tittel}
        </h2>

        {harEkstraTekst && (
          <p className="text-xl md:text-2xl text-slate-200 font-light mb-3 drop-shadow">
            {current.bildetekst}
          </p>
        )}

        <div className="flex items-center gap-3 text-lg md:text-xl text-slate-300/90 font-normal">
          <span>Foto: {current.navn}</span>
          {current.sted && (
            <>
              <span className="opacity-40">•</span>
              <span>{current.sted}</span>
            </>
          )}
        </div>
      </div>

      {/* Diskret teller + merke nede til høyre */}
      <div className="absolute bottom-10 right-10 z-20 flex items-center gap-4 text-sm md:text-base text-slate-300/80 bg-slate-950/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
        <span>🎄 Eiksenteret Sortland</span>
        {slides.length > 1 && (
          <>
            <span className="opacity-30">|</span>
            <span className="tabular-nums">
              {(index % slides.length) + 1} / {slides.length}
            </span>
          </>
        )}
      </div>
    </main>
  );
}