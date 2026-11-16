import React, { useState } from 'react';
import { Lock, Unlock, Crown, Sparkles, Sliders, ChevronDown, ChevronUp } from 'lucide-react';

interface ModeSwitcherProps {
  isVipMode: boolean;
  onToggle: () => void;
}

export const ModeSwitcher: React.FC<ModeSwitcherProps> = ({ isVipMode, onToggle }) => {
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <div className={`mode-switcher-floating ${isMinimized ? 'is-minimized' : ''}`}>
      {isMinimized ? (
        <button
          className={`mode-mini-trigger ${isVipMode ? 'vip' : 'visitor'}`}
          onClick={() => setIsMinimized(false)}
          title="Abrir alternador de Modo VIP / Visitante"
          aria-label="Abrir alternador de Modo VIP / Visitante"
        >
          {isVipMode ? <Crown size={15} color="#060B11" /> : <Lock size={15} color="#F8FAFC" />}
          <span className="mini-label">{isVipMode ? 'VIP' : 'Demo'}</span>
        </button>
      ) : (
        <div className="mode-switcher-card glass-panel">
          <div className="mode-info">
            <div className="mode-badge-wrap">
              {isVipMode ? (
                <span className="vip-dot-active" />
              ) : (
                <span className="visitor-dot" />
              )}
              <span className="mode-current-label">
                {isVipMode ? 'Modo VIP Vitalício' : 'Modo Visitante'}
              </span>
            </div>
            <span className="mode-helper">
              {isVipMode ? 'Conteúdo 100% liberado' : 'Paywall de demonstração'}
            </span>
          </div>

          <div className="mode-actions">
            <button
              className={`mode-toggle-pill ${isVipMode ? 'vip-active' : ''}`}
              onClick={onToggle}
              aria-label="Alternar entre modo visitante e modo VIP"
            >
              <span className="toggle-thumb">
                {isVipMode ? <Crown size={13} color="#060B11" /> : <Lock size={13} color="#060B11" />}
              </span>
              <span className="toggle-text">
                {isVipMode ? 'VIP Ativo' : 'Desbloquear'}
              </span>
            </button>

            <button
              className="mode-minimize-btn"
              onClick={() => setIsMinimized(true)}
              title="Recolher alternador"
              aria-label="Recolher"
            >
              <ChevronDown size={14} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        .mode-switcher-floating {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 980;
          animation: slideUpFloat 0.3s ease-out;
        }

        .mode-mini-trigger {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-full);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
          cursor: pointer;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 0.72rem;
          backdrop-filter: blur(12px);
          transition: transform 0.2s;
        }

        .mode-mini-trigger:active {
          transform: scale(0.95);
        }

        .mode-mini-trigger.vip {
          background: linear-gradient(135deg, #F4A261, #E76F51);
          color: #060B11;
        }

        .mode-mini-trigger.visitor {
          background: rgba(15, 23, 42, 0.95);
          color: #F8FAFC;
          border-color: rgba(0, 180, 216, 0.4);
        }

        .mode-switcher-card {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.55rem 0.9rem;
          background: rgba(10, 17, 26, 0.95);
          border: 1px solid rgba(0, 180, 216, 0.35);
          border-radius: var(--radius-full);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 180, 216, 0.15);
          backdrop-filter: blur(16px);
        }

        .mode-actions {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .mode-minimize-btn {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
          border: none;
          color: #94A3B8;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s, color 0.2s;
        }

        .mode-minimize-btn:hover {
          background: rgba(255, 255, 255, 0.18);
          color: #F8FAFC;
        }

        .mode-info {
          display: flex;
          flex-direction: column;
          text-align: left;
        }

        .mode-badge-wrap {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .visitor-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #F87171;
          box-shadow: 0 0 8px #F87171;
        }

        .vip-dot-active {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10B981;
          box-shadow: 0 0 8px #10B981;
        }

        .mode-current-label {
          font-family: var(--font-display);
          font-size: 0.8125rem;
          font-weight: 700;
          color: #F8FAFC;
        }

        .mode-helper {
          font-size: 0.6875rem;
          color: #94A3B8;
        }

        .mode-toggle-pill {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.65rem 0.3rem 0.4rem;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid var(--border-medium);
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .mode-toggle-pill:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        .mode-toggle-pill.vip-active {
          background: linear-gradient(135deg, #F4A261 0%, #E76F51 100%);
          border-color: rgba(255, 255, 255, 0.3);
          box-shadow: 0 0 15px rgba(244, 162, 97, 0.4);
        }

        .toggle-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #F8FAFC;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .toggle-text {
          font-family: var(--font-display);
          font-size: 0.72rem;
          font-weight: 800;
          color: #F8FAFC;
        }

        .mode-toggle-pill.vip-active .toggle-text {
          color: #060B11;
        }

        @keyframes slideUpFloat {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 768px) {
          .mode-switcher-floating {
            bottom: calc(4.75rem + env(safe-area-inset-bottom, 12px));
            right: 12px;
            left: auto;
          }
          .mode-switcher-card {
            padding: 0.45rem 0.75rem;
            gap: 0.6rem;
          }
          .mode-helper {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
