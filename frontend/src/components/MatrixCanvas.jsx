import React, { useEffect, useRef, useCallback } from 'react';

function MatrixCanvas({ theme }) {
  const canvasRef = useRef(null);
  const glitchRef = useRef(null);
  const dropsRef = useRef([]);
  const glitchTimerRef = useRef(0);
  const glitchActiveRef = useRef(false);
  const animationRef = useRef(null);

  const FS = 14;

  const themeConfigs = {
    light: {
      chars: '01NETRUNHACKJACK><[]{}|+-=<>',
      colors: ['#00d4ff', '#ff66ff', '#00ffff', '#aa88ff', '#cc88ff'],
      bgAlpha: 0.025,
      speed: 1,
      bgColor: 'rgba(0,0,0,0.03)'
    },
    dark: {
      chars: '01ERROR404FAILSYS?!#$%&REDCODE',
      colors: ['#ff3333', '#ff6666', '#cc0000', '#ff0000', '#ff2244'],
      bgAlpha: 0.03,
      speed: 1.2,
      bgColor: 'rgba(0,0,0,0.03)'
    },
    green: {
      chars: 'アイウエオカキクケコサシスタチ0123456789ABCDEF<>{}[];',
      colors: ['#00ff60', '#00ff41', '#39ff88', '#00dd35', '#00ffcc'],
      bgAlpha: 0.05,
      speed: 0.8,
      bgColor: 'rgba(0,0,0,0.05)'
    }
  };

  const statusMessages = {
    light: ['SYS.ONLINE', 'NETRUNNER ACTIVE', 'ICE DETECTED', 'DAEMON LOADED', 'PORT SCAN OK'],
    dark: ['SYS FAILURE', 'CRITICAL ERROR', 'DATA CORRUPT', 'FATAL: 0x4F2A', 'REBOOT...'],
    green: ['MATRIX ACTIVE', 'TRACE ACTIVE', 'NEURAL LINK OK', 'ACCESS GRANTED', 'SYSTEM ONLINE']
  };

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const glitchCanvas = glitchRef.current;
    if (!canvas || !glitchCanvas) return;

    const W = (canvas.width = glitchCanvas.width = window.innerWidth);
    const H = (canvas.height = glitchCanvas.height = window.innerHeight);
    const cols = Math.floor(W / FS);
    dropsRef.current = Array(cols)
      .fill(1)
      .map(() => Math.random() * -50);
  }, []);

  const getCurrentTheme = useCallback(() => {
    if (document.body.classList.contains('theme-dark')) return 'dark';
    if (document.body.classList.contains('theme-green')) return 'green';
    return 'light';
  }, []);

  const drawMatrix = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const currentTheme = getCurrentTheme();
    const config = themeConfigs[currentTheme];
    const drops = dropsRef.current;

    ctx.fillStyle = config.bgColor || `rgba(0,0,0,${config.bgAlpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `bold ${FS}px 'JetBrains Mono', monospace`;

    for (let i = 0; i < drops.length; i++) {
      const colorIdx = Math.floor(Math.random() * config.colors.length);
      ctx.fillStyle = config.colors[colorIdx];
      
      if (Math.random() > 0.96) {
        ctx.fillStyle = '#00eeff';
        ctx.font = `bold ${FS + 2}px 'JetBrains Mono', monospace`;
      } else {
        ctx.font = `bold ${FS}px 'JetBrains Mono', monospace`;
      }
      
      const char = config.chars[Math.floor(Math.random() * config.chars.length)];
      ctx.fillText(char, i * FS, drops[i] * FS);

      if (drops[i] * FS > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += config.speed * 0.4 + (currentTheme === 'dark' ? Math.random() * 0.8 : 0);
    }
  }, [getCurrentTheme]);

  const drawGlitch = useCallback(() => {
    const canvas = canvasRef.current;
    const glitchCanvas = glitchRef.current;
    if (!canvas || !glitchCanvas) return;

    const gctx = glitchCanvas.getContext('2d');
    const ctx = canvas.getContext('2d');
    const currentTheme = getCurrentTheme();
    const isDark = currentTheme === 'dark';
    const isLight = currentTheme === 'light';
    const glitchFreq = isDark ? 20 : isLight ? 80 : 120;

    glitchTimerRef.current++;
    gctx.clearRect(0, 0, glitchCanvas.width, glitchCanvas.height);

    if (glitchTimerRef.current % glitchFreq === 0) {
      glitchActiveRef.current = true;
      const msgs = statusMessages[currentTheme] || statusMessages.light;
      const statusEl = document.getElementById('matrix-status-text');
      if (statusEl) {
        statusEl.textContent = msgs[Math.floor(Math.random() * msgs.length)];
      }
      setTimeout(() => {
        glitchActiveRef.current = false;
      }, 150);
    }

    if (glitchActiveRef.current && isDark) {
      const intensity = 3;
      for (let i = 0; i < intensity + Math.floor(Math.random() * 3); i++) {
        const gy = Math.random() * glitchCanvas.height;
        const gh = 2 + Math.random() * 20;
        const gx = (Math.random() - 0.5) * 40;
        const imgData = ctx.getImageData(0, gy, glitchCanvas.width, gh);
        gctx.putImageData(imgData, gx, gy);
        gctx.fillStyle = 'rgba(255,0,60,0.1)';
        gctx.fillRect(0, gy, glitchCanvas.width, gh);
      }
      gctx.fillStyle = `rgba(255,0,60,${Math.random() * 0.04})`;
      gctx.fillRect(0, 0, glitchCanvas.width, glitchCanvas.height);
    }

    if (glitchActiveRef.current && isLight) {
      gctx.strokeStyle = `rgba(255,0,255,${Math.random() * 0.3})`;
      gctx.lineWidth = 1;
      const ly = Math.random() * glitchCanvas.height;
      gctx.beginPath();
      gctx.moveTo(0, ly);
      gctx.lineTo(glitchCanvas.width, ly);
      gctx.stroke();
    }

    if (isLight && glitchTimerRef.current % 60 === 0) {
      gctx.strokeStyle = 'rgba(0,212,255,0.04)';
      gctx.lineWidth = 0.5;
      for (let x = 0; x < glitchCanvas.width; x += 40) {
        gctx.beginPath();
        gctx.moveTo(x, 0);
        gctx.lineTo(x, glitchCanvas.height);
        gctx.stroke();
      }
      for (let y = 0; y < glitchCanvas.height; y += 40) {
        gctx.beginPath();
        gctx.moveTo(0, y);
        gctx.lineTo(glitchCanvas.width, y);
        gctx.stroke();
      }
    }
  }, [getCurrentTheme]);

  useEffect(() => {
    initCanvas();
    const animate = () => {
      drawMatrix();
      drawGlitch();
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => initCanvas();
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [initCanvas, drawMatrix, drawGlitch, theme]);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none',
          opacity: theme === 'light' ? 1 : 0.65,
        }}
      />
      <canvas
        ref={glitchRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 2,
          background:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
          pointerEvents: 'none',
          opacity: 0.3,
        }}
      />
      <div
        style={{
          position: 'fixed',
          bottom: '12px',
          left: '16px',
          zIndex: 10,
          fontSize: '9px',
          letterSpacing: '2px',
          color: 'var(--text2)',
          fontFamily: "'JetBrains Mono', monospace",
          pointerEvents: 'none',
        }}
      >
        <span id="matrix-status-text">SYSTEM ONLINE</span>{' '}
        <span className="blink" style={{ animation: 'pulse 1s step-end infinite' }}>
          _
        </span>
      </div>
      {['tl', 'tr', 'bl', 'br'].map((corner) => {
        const posStyles = {
          tl: {
            top: '8px',
            left: '8px',
            borderTop: '1px solid var(--accent)',
            borderLeft: '1px solid var(--accent)',
          },
          tr: {
            top: '8px',
            right: '8px',
            borderTop: '1px solid var(--accent)',
            borderRight: '1px solid var(--accent)',
          },
          bl: {
            bottom: '8px',
            left: '8px',
            borderBottom: '1px solid var(--accent)',
            borderLeft: '1px solid var(--accent)',
          },
          br: {
            bottom: '8px',
            right: '8px',
            borderBottom: '1px solid var(--accent)',
            borderRight: '1px solid var(--accent)',
          },
        };
        return (
          <div
            key={corner}
            style={{
              position: 'fixed',
              width: '20px',
              height: '20px',
              zIndex: 3,
              pointerEvents: 'none',
              ...posStyles[corner],
              opacity: 0.6,
            }}
          />
        );
      })}
    </>
  );
}

export default React.memo(MatrixCanvas);