export interface Slide {
  id: string;
  tittel: string;
  navn: string;
  sted: string;
  bildetekst: string;
  imageUrl: string;
}

export default function Karusell({ slides }: { slides: Slide[] }) {
  if (!slides || slides.length === 0) {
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

  // Klassisk ES5 JavaScript som virker i alle eldre WebView-motorer uten React
  const inlineScript = `
    (function() {
      var slides = document.querySelectorAll('.jb-slide');
      if (!slides || slides.length <= 1) return;
      var idx = 0;
      setInterval(function() {
        slides[idx].style.display = 'none';
        idx = (idx + 1) % slides.length;
        slides[idx].style.display = 'block';
      }, 19000);
      setTimeout(function() {
        window.location.reload();
      }, 1200000);
    })();
  `;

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
      {slides.map((slide, i) => {
        const harEkstraTekst =
          slide.bildetekst && slide.bildetekst.trim() !== slide.tittel.trim();

        return (
          <div
            key={slide.id}
            className="jb-slide"
            style={{
              display: i === 0 ? 'block' : 'none',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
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
                src={slide.imageUrl}
                alt={slide.tittel}
                style={{
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  borderRadius: '12px',
                }}
              />
            </div>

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
                {slide.tittel}
              </h2>

              {harEkstraTekst && (
                <p
                  style={{
                    fontSize: '24px',
                    color: '#e2e8f0',
                    margin: '0 0 10px 0',
                  }}
                >
                  {slide.bildetekst}
                </p>
              )}

              <div style={{ fontSize: '20px', color: '#cbd5e1' }}>
                <span>Foto: {slide.navn}</span>
                {slide.sted && <span> • {slide.sted}</span>}
              </div>
            </div>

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
                  | {i + 1} / {slides.length}
                </span>
              )}
            </div>
          </div>
        );
      })}

      <script dangerouslySetInnerHTML={{ __html: inlineScript }} />
    </main>
  );
}