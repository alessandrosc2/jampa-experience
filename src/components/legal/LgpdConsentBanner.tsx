import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, ExternalLink, X } from 'lucide-react';
import { Button } from '../common/Button';

interface LgpdConsentBannerProps {
  onOpenPrivacyModal: () => void;
}

const STORAGE_LGPD_KEY = 'jampa_lgpd_consent_v1';

export const LgpdConsentBanner: React.FC<LgpdConsentBannerProps> = ({
  onOpenPrivacyModal
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(STORAGE_LGPD_KEY);
      if (!consent) {
        // Exibir após 1.5s para não sobrecarregar o primeiro impacto visual
        const timer = setTimeout(() => setIsVisible(true), 1500);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem(STORAGE_LGPD_KEY, JSON.stringify({
        acceptedAt: new Date().toISOString(),
        version: '1.0'
      }));
    } catch {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside className="lgpd-banner-wrapper" aria-label="Aviso de Privacidade e Cookies LGPD">
      <div className="lgpd-banner-card glass-panel">
        <div className="lgpd-icon-col">
          <div className="lgpd-shield-badge">
            <ShieldCheck size={18} color="#00B4D8" />
          </div>
        </div>

        <div className="lgpd-text-col">
          <div className="lgpd-content-row">
            <span className="lgpd-brief-text">
              <strong>Privacidade & Cookies:</strong> Usamos dados essenciais e GPS para personalizar sua estadia em Jampa.
            </span>
            <button
              type="button"
              className="lgpd-terms-link"
              onClick={onOpenPrivacyModal}
            >
              <span>Termos</span>
              <ExternalLink size={11} />
            </button>
          </div>
        </div>

        <div className="lgpd-actions-col">
          <Button
            variant="gold"
            size="sm"
            onClick={handleAccept}
            className="lgpd-accept-btn"
          >
            Concordar
          </Button>
          <button
            type="button"
            className="lgpd-dismiss-btn"
            onClick={handleAccept}
            aria-label="Dispensar aviso de privacidade"
            title="Fechar aviso"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <style>{`
        .lgpd-banner-wrapper {
          position: fixed;
          bottom: 1rem;
          left: 1rem;
          right: 1rem;
          max-width: 680px;
          margin: 0 auto;
          z-index: 998;
          animation: slideUpLgpd 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @media (max-width: 768px) {
          .lgpd-banner-wrapper {
            bottom: calc(4.75rem + env(safe-area-inset-bottom, 12px));
            left: 0.5rem;
            right: 0.5rem;
          }
        }

        @keyframes slideUpLgpd {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .lgpd-banner-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem 0.95rem;
          background: rgba(6, 11, 17, 0.96);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(0, 180, 216, 0.35);
          border-radius: var(--radius-full);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.7), 0 0 20px rgba(0, 180, 216, 0.15);
        }

        @media (max-width: 640px) {
          .lgpd-banner-card {
            border-radius: var(--radius-lg);
            padding: 0.6rem 0.8rem;
            gap: 0.5rem;
          }
        }

        .lgpd-icon-col {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .lgpd-shield-badge {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(0, 180, 216, 0.12);
          border: 1px solid rgba(0, 180, 216, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .lgpd-text-col {
          flex: 1;
          min-width: 0;
        }

        .lgpd-content-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .lgpd-brief-text {
          font-size: 0.78rem;
          color: #E2E8F0;
          line-height: 1.35;
        }

        .lgpd-brief-text strong {
          color: #F8FAFC;
        }

        .lgpd-terms-link {
          display: inline-flex;
          align-items: center;
          gap: 0.2rem;
          background: transparent;
          border: none;
          padding: 0;
          color: #38BDF8;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          text-decoration: underline;
          text-underline-offset: 2px;
          white-space: nowrap;
        }

        .lgpd-terms-link:hover {
          color: #00B4D8;
        }

        .lgpd-actions-col {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          flex-shrink: 0;
        }

        .lgpd-accept-btn {
          white-space: nowrap;
          padding: 0.35rem 0.85rem !important;
          font-size: 0.8rem !important;
          border-radius: var(--radius-full) !important;
        }

        .lgpd-dismiss-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
          border: none;
          color: #94A3B8;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .lgpd-dismiss-btn:hover {
          background: rgba(239, 68, 68, 0.25);
          color: #EF4444;
        }
      `}</style>
    </aside>
  );
};
