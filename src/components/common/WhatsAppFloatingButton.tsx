import React from 'react';
import { analyticsService } from '../../services/analyticsService';

interface WhatsAppFloatingButtonProps {
  phoneNumber?: string;
  defaultMessage?: string;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  phoneNumber = '5583993595124',
  defaultMessage = 'Olá! Gostaria de tirar dúvidas sobre o Jampa Experience.'
}) => {
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`;

  const handleLinkClick = () => {
    analyticsService.trackWhatsAppClick('floating_button');
  };

  return (
    <div className="whatsapp-floating-container">
      {/* Botão Circular Flutuante do WhatsApp (Apenas Ícone) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-btn"
        aria-label="Falar com o suporte no WhatsApp (83) 99359-5124"
        title="Dúvidas? Fale com a gente no WhatsApp: (83) 99359-5124"
        onClick={handleLinkClick}
      >
        {/* Anel de Pulso Suave */}
        <span className="whatsapp-pulse-ring" />
        
        {/* SVG Oficial WhatsApp */}
        <svg
          viewBox="0 0 24 24"
          width="28"
          height="28"
          stroke="currentColor"
          strokeWidth="0"
          fill="currentColor"
          className="whatsapp-svg-icon"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>

        {/* Indicador de Status Online */}
        <span className="whatsapp-online-badge" />
      </a>

      <style>{`
        /* Posicionado exatamente acima do ModeSwitcher no desktop */
        .whatsapp-floating-container {
          position: fixed;
          bottom: 84px;
          right: 24px;
          z-index: 992;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: auto;
          animation: floatInBtn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes floatInBtn {
          from {
            opacity: 0;
            transform: scale(0.8) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .whatsapp-btn {
          position: relative;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(37, 211, 102, 0.4), 0 4px 12px rgba(0, 0, 0, 0.4);
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s;
          text-decoration: none;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .whatsapp-btn:hover {
          transform: scale(1.08) translateY(-2px);
          box-shadow: 0 12px 30px rgba(37, 211, 102, 0.55), 0 6px 16px rgba(0, 0, 0, 0.5);
        }

        .whatsapp-btn:active {
          transform: scale(0.95);
        }

        .whatsapp-pulse-ring {
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          border: 2px solid rgba(37, 211, 102, 0.5);
          animation: whatsappPulse 2.2s infinite cubic-bezier(0.45, 0, 0.55, 1);
          pointer-events: none;
        }

        @keyframes whatsappPulse {
          0% {
            transform: scale(0.95);
            opacity: 0.8;
          }
          70% {
            transform: scale(1.3);
            opacity: 0;
          }
          100% {
            transform: scale(1.35);
            opacity: 0;
          }
        }

        .whatsapp-svg-icon {
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
        }

        .whatsapp-online-badge {
          position: absolute;
          top: 2px;
          right: 2px;
          width: 12px;
          height: 12px;
          background: #4ADE80;
          border: 2px solid #060B11;
          border-radius: 50%;
        }

        /* RESPONSIVIDADE MOBILE: Exatamente acima do ModeSwitcher */
        @media (max-width: 768px) {
          .whatsapp-floating-container {
            bottom: calc(4.75rem + env(safe-area-inset-bottom, 12px) + 54px);
            right: 16px;
          }

          .whatsapp-btn {
            width: 48px;
            height: 48px;
          }

          .whatsapp-svg-icon {
            width: 25px;
            height: 25px;
          }
        }
      `}</style>
    </div>
  );
};
