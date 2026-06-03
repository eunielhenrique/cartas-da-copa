export default function AppLoading() {
  return (
    <div className="loading-container">
      <div className="loading-wrapper">
        <div className="loading-logo-glow"></div>
        <div className="loading-pulse-ring"></div>
        <div className="loading-text">Carregando...</div>
      </div>

      <style>{`
        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          position: fixed;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 100%;
          max-width: 480px;
          height: 100vh;
          background: #05020A;
          z-index: 150;
        }

        .loading-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
        }

        .loading-pulse-ring {
          width: 56px;
          height: 56px;
          border: 3px solid rgba(204, 255, 0, 0.08);
          border-top: 3px solid #CCFF00;
          border-radius: 50%;
          animation: loading-spin 0.8s linear infinite;
        }

        .loading-logo-glow {
          position: absolute;
          top: -12px;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(204, 255, 0, 0.2) 0%, rgba(204, 255, 0, 0) 70%);
          filter: blur(8px);
          animation: loading-pulse 1.6s ease-in-out infinite;
        }

        .loading-text {
          margin-top: 20px;
          color: #CCFF00;
          font-family: var(--font-sans), sans-serif;
          font-size: 0.875rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          text-shadow: 0 0 10px rgba(204, 255, 0, 0.3);
          animation: loading-pulseText 1.6s ease-in-out infinite;
        }

        @keyframes loading-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes loading-pulse {
          0%, 100% { transform: scale(0.9); opacity: 0.4; }
          50% { transform: scale(1.15); opacity: 0.8; }
        }

        @keyframes loading-pulseText {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}
