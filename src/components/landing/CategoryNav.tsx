import React, { useState } from 'react';
import {
  Umbrella,
  UtensilsCrossed,
  GlassWater,
  Compass,
  Hotel,
  Landmark,
  ShoppingBag,
  Lightbulb,
  HeartPulse,
  MapPin,
  Waves,
  Sparkles,
  ArrowRight,
  Layers,
  ChevronRight,
  Grid
} from 'lucide-react';
import { CategoryId, CategoryInfo, Neighborhood } from '../../types/place';
import { CATEGORIES as DEFAULT_CATEGORIES } from '../../data/categories';
import { analyticsService } from '../../services/analyticsService';

export interface CategoryNavProps {
  categories?: CategoryInfo[];
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (id: CategoryId | 'all') => void;
  selectedNeighborhood?: string;
  onSelectNeighborhood?: (slug: string) => void;
  activeViewMode: 'hub' | 'category' | 'neighborhood' | 'all';
  onChangeViewMode: (mode: 'hub' | 'category' | 'neighborhood' | 'all') => void;
  onOpenTides?: () => void;
  neighborhoods?: Neighborhood[];
  placesCount?: number;
}

// 9 Categorias Oficiais Solicitadas pelo Usuário
const APP_CATEGORIES: { id: CategoryId; label: string; icon: React.ReactNode; desc: string; badge: string; color: string }[] = [
  {
    id: 'praias',
    label: 'Praias',
    icon: <Umbrella size={24} />,
    desc: 'Piscinas mornas de Tambaú, Bessa e falésias do Sul',
    badge: 'Piscinas & Orla',
    color: '#00B4D8'
  },
  {
    id: 'restaurantes',
    label: 'Restaurantes',
    icon: <UtensilsCrossed size={24} />,
    desc: 'Mangai, frutos do mar, comida sertaneja e bistrôs',
    badge: 'Onde Comer',
    color: '#F4A261'
  },
  {
    id: 'bares',
    label: 'Bares',
    icon: <GlassWater size={24} />,
    desc: 'Drinks artesanais, petiscos e música ao vivo na orla',
    badge: 'Noite & Música',
    color: '#E76F51'
  },
  {
    id: 'passeios',
    label: 'Passeios',
    icon: <Compass size={24} />,
    desc: 'Picãozinho, Seixas, Areia Vermelha e catamarãs',
    badge: 'Náutica & Ilhas',
    color: '#0077B6'
  },
  {
    id: 'hoteis',
    label: 'Hotéis e Acomodações',
    icon: <Hotel size={24} />,
    desc: 'Pousadas charmosas e resorts pé na areia',
    badge: 'Hospedagem',
    color: '#2EC4B6'
  },
  {
    id: 'cultura',
    label: 'Arte e Cultura',
    icon: <Landmark size={24} />,
    desc: 'Centro Histórico barroco, museus e casarões',
    badge: 'Patrimônio',
    color: '#F59E0B'
  },
  {
    id: 'compras',
    label: 'Compras',
    icon: <ShoppingBag size={24} />,
    desc: 'Feirinhas de artesanato, renda renascença e shoppings',
    badge: 'Feiras & Lojas',
    color: '#A78BFA'
  },
  {
    id: 'dicas',
    label: 'Dicas',
    icon: <Lightbulb size={24} />,
    desc: 'Horários sem fila, vagas fáceis e segredos dos nativos',
    badge: 'Exclusivo',
    color: '#10B981'
  },
  {
    id: 'emergencias',
    label: 'Emergência',
    icon: <HeartPulse size={24} />,
    desc: 'Hospitais, UPAs, farmácias 24h e utilidades públicas',
    badge: 'Plantão 24h',
    color: '#EF4444'
  }
];

// Principais Bairros & Praias para Exploração Geográfica
const APP_NEIGHBORHOODS = [
  {
    slug: 'manaira',
    name: 'Praia de Manaíra',
    tag: 'Polo Gastronômico',
    desc: 'Restaurante Mangai, NAU, shopping e calçadão movimentado',
    color: '#F4A261',
    icon: '🍤'
  },
  {
    slug: 'tambau',
    name: 'Praia de Tambaú',
    tag: 'Coração Turístico',
    desc: 'Feirinha de artesanato, catamarãs para Picãozinho e orla viva',
    color: '#00B4D8',
    icon: '⛵'
  },
  {
    slug: 'cabo-branco',
    name: 'Praia de Cabo Branco',
    tag: 'Tranquilidade & Falésias',
    desc: 'Orla arborizada para caminhadas, quiosques e vista do Farol',
    color: '#2EC4B6',
    icon: '🏖️'
  },
  {
    slug: 'bessa',
    name: 'Praia do Bessa (Caribessa)',
    tag: 'Águas Calmas',
    desc: 'Piscinas naturais na beira da areia, caiaques e quiosques descontraídos',
    color: '#38BDF8',
    icon: '🌊'
  },
  {
    slug: 'seixas',
    name: 'Ponta do Seixas & Farol',
    tag: 'Extremo Oriental',
    desc: 'Onde o sol nasce primeiro nas Américas e piscinas de corais',
    color: '#FB923C',
    icon: '🌅'
  },
  {
    slug: 'centro-historico',
    name: 'Centro Histórico & Sanhauá',
    tag: 'História & Pôr do Sol',
    desc: 'Igreja de São Francisco, Centro Cultural e casarões coloniais',
    color: '#F59E0B',
    icon: '🏛️'
  },
  {
    slug: 'costa-do-conde',
    name: 'Costa do Conde & Sul',
    tag: 'Falésias Multicoloridas',
    desc: 'Praias de Coqueirinho, Tambaba, Tabatinga e cânions de areia',
    color: '#10B981',
    icon: '🌴'
  },
  {
    slug: 'cabedelo',
    name: 'Cabedelo & Jacaré',
    tag: 'Pôr do Sol & Fortaleza',
    desc: 'O famoso saxofone no Rio Sanhauá e Fortaleza de Santa Catarina',
    color: '#818CF8',
    icon: '🎷'
  }
];

export const CategoryNav: React.FC<CategoryNavProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedNeighborhood = 'all',
  onSelectNeighborhood,
  activeViewMode,
  onChangeViewMode,
  onOpenTides
}) => {
  const [hubTab, setHubTab] = useState<'categories' | 'neighborhoods'>('categories');

  // Ao selecionar uma categoria pelo Hub
  const handlePickCategory = (catId: CategoryId) => {
    analyticsService.trackSelectCategory(catId, catId);
    onSelectCategory(catId);
    if (onSelectNeighborhood) onSelectNeighborhood('all');
    onChangeViewMode('category');

    // Scroll suave até a área de conteúdo
    const el = document.getElementById('previa');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Ao selecionar um bairro pelo Hub
  const handlePickNeighborhood = (slug: string) => {
    if (onSelectNeighborhood) onSelectNeighborhood(slug);
    onSelectCategory('all');
    onChangeViewMode('neighborhood');

    const el = document.getElementById('previa');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Ver todas as opções
  const handleViewAll = () => {
    onSelectCategory('all');
    if (onSelectNeighborhood) onSelectNeighborhood('all');
    onChangeViewMode('all');

    const el = document.getElementById('previa');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="app-hub-wrapper" id="categorias">
      <div className="container">
        {/* Cabeçalho do Hub Estilo App */}
        <div className="hub-header-wrap text-center">
          <div className="section-title-tag">
            <Sparkles size={14} color="#00B4D8" />
            <span>GUIA INTERATIVO ESTILO APP</span>
          </div>
          <h2 className="hub-main-heading">
            O que você quer explorar em <span className="text-cyan">João Pessoa?</span>
          </h2>
          <p className="hub-subtext">
            Escolha uma categoria ou explore por bairro para ver recomendações selecionadas.
          </p>

          {/* Alternador de Modo: Por Categorias vs Por Bairros */}
          <div className="hub-mode-tabs" role="tablist">
            <button
              type="button"
              className={`hub-tab-btn ${hubTab === 'categories' ? 'active' : ''}`}
              onClick={() => setHubTab('categories')}
              role="tab"
              aria-selected={hubTab === 'categories'}
            >
              <Grid size={16} />
              <span>Categorias Temáticas</span>
            </button>
            <button
              type="button"
              className={`hub-tab-btn ${hubTab === 'neighborhoods' ? 'active' : ''}`}
              onClick={() => setHubTab('neighborhoods')}
              role="tab"
              aria-selected={hubTab === 'neighborhoods'}
            >
              <MapPin size={16} />
              <span>Explorar por Bairros & Praias</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* ABA 1: CATEGORIAS TEMÁTICAS ESTILO APP (9 OPÇÕES)        */}
        {/* ======================================================== */}
        {hubTab === 'categories' && (
          <div className="app-hub-grid">
            {APP_CATEGORIES.map((cat) => {
              const isSelected = activeViewMode === 'category' && selectedCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  className={`hub-app-card ${isSelected ? 'active-card' : ''}`}
                  onClick={() => handlePickCategory(cat.id)}
                  style={{ '--cat-theme': cat.color } as React.CSSProperties}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handlePickCategory(cat.id)}
                >
                  <div className="hub-card-top">
                    <div className="hub-icon-bubble" style={{ color: cat.color, background: `${cat.color}18`, borderColor: `${cat.color}40` }}>
                      {cat.icon}
                    </div>
                    <span className="hub-pill-badge" style={{ color: cat.color, background: `${cat.color}15`, borderColor: `${cat.color}35` }}>
                      {cat.badge}
                    </span>
                  </div>

                  <div className="hub-card-body">
                    <h3 className="hub-card-title">{cat.label}</h3>
                    <p className="hub-card-desc">{cat.desc}</p>
                  </div>

                  <div className="hub-card-footer">
                    <span className="hub-action-label">Ver {cat.label}</span>
                    <ArrowRight size={15} className="hub-arrow-icon" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ======================================================== */}
        {/* ABA 2: EXPLORAR POR BAIRROS & PRAIAS                     */}
        {/* ======================================================== */}
        {hubTab === 'neighborhoods' && (
          <div className="app-hub-neighborhoods-grid">
            {APP_NEIGHBORHOODS.map((neigh) => {
              const isSelected = activeViewMode === 'neighborhood' && selectedNeighborhood === neigh.slug;
              return (
                <div
                  key={neigh.slug}
                  className={`hub-neigh-card ${isSelected ? 'active-card' : ''}`}
                  onClick={() => handlePickNeighborhood(neigh.slug)}
                  style={{ '--neigh-theme': neigh.color } as React.CSSProperties}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handlePickNeighborhood(neigh.slug)}
                >
                  <div className="neigh-card-top">
                    <span className="neigh-emoji">{neigh.icon}</span>
                    <span className="neigh-tag-badge" style={{ color: neigh.color }}>
                      {neigh.tag}
                    </span>
                  </div>

                  <h3 className="neigh-card-title">{neigh.name}</h3>
                  <p className="neigh-card-desc">{neigh.desc}</p>

                  <div className="neigh-card-footer">
                    <span>Ver tudo em {neigh.name.split(' ')[0] === 'Praia' ? neigh.name : neigh.name.split('&')[0]}</span>
                    <ChevronRight size={16} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Atalhos Rápidos no Rodapé do Hub */}
        <div className="hub-quick-shortcuts-row">
          {onOpenTides && (
            <button
              type="button"
              className="shortcut-pill-btn tide"
              onClick={onOpenTides}
              title="Abrir Tábua de Marés Oficial (7 Dias)"
            >
              <Waves size={16} color="#00B4D8" />
              <span>🌊 Tábua de Marés Oficial (7 Dias)</span>
              <span className="shortcut-live-badge">Ao Vivo</span>
            </button>
          )}

          <button
            type="button"
            className={`shortcut-pill-btn all ${activeViewMode === 'all' ? 'active' : ''}`}
            onClick={handleViewAll}
            title="Ver todas as 35+ experiências no catálogo geral"
          >
            <Layers size={16} />
            <span>🗂️ Ver Todas as Opções (Catálogo Completo)</span>
          </button>
        </div>
      </div>

      <style>{`
        .app-hub-wrapper {
          padding: var(--space-3xl) 0 var(--space-xl);
          background: linear-gradient(180deg, transparent 0%, rgba(10, 18, 28, 0.7) 100%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .hub-header-wrap {
          max-width: 680px;
          margin: 0 auto var(--space-2xl);
        }

        .section-title-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: #00B4D8;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }

        .hub-main-heading {
          font-family: var(--font-display);
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 800;
          color: #F8FAFC;
          line-height: 1.2;
          margin-bottom: 0.75rem;
        }

        .hub-subtext {
          font-size: 0.95rem;
          color: #CBD5E1;
          line-height: 1.5;
        }

        /* TABS DE SELEÇÃO: CATEGORIAS VS BAIRROS */
        .hub-mode-tabs {
          display: inline-flex;
          align-items: center;
          background: rgba(15, 24, 37, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-full);
          padding: 4px;
          margin-top: var(--space-lg);
          gap: 4px;
        }

        .hub-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.65rem 1.25rem;
          border-radius: var(--radius-full);
          border: none;
          background: transparent;
          color: #94A3B8;
          font-family: var(--font-display);
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .hub-tab-btn:hover {
          color: #F8FAFC;
        }

        .hub-tab-btn.active {
          background: linear-gradient(135deg, #00B4D8 0%, #0077B6 100%);
          color: #060B11;
          box-shadow: 0 4px 15px rgba(0, 180, 216, 0.35);
        }

        /* GRID ESTILO APP DAS 9 CATEGORIAS */
        .app-hub-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-2xl);
        }

        .hub-app-card {
          background: linear-gradient(145deg, rgba(16, 26, 41, 0.85) 0%, rgba(9, 16, 26, 0.95) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          padding: var(--space-xl);
          display: flex;
          flex-direction: column;
          cursor: pointer;
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s, box-shadow 0.25s;
          position: relative;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
        }

        .hub-app-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at top left, var(--cat-theme, #00B4D8), transparent 70%);
          opacity: 0.04;
          transition: opacity 0.25s;
        }

        .hub-app-card:hover {
          transform: translateY(-5px);
          border-color: var(--cat-theme, #00B4D8);
          box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.7), 0 0 25px rgba(0, 180, 216, 0.15);
        }

        .hub-app-card:hover::before {
          opacity: 0.12;
        }

        .hub-app-card.active-card {
          border-color: var(--cat-theme, #00B4D8);
          box-shadow: 0 0 20px rgba(0, 180, 216, 0.3);
          background: rgba(16, 26, 41, 0.95);
        }

        .hub-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-md);
        }

        .hub-icon-bubble {
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid;
          transition: transform 0.25s;
        }

        .hub-app-card:hover .hub-icon-bubble {
          transform: scale(1.08);
        }

        .hub-pill-badge {
          font-size: 0.6875rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 0.25rem 0.65rem;
          border-radius: var(--radius-full);
          border: 1px solid;
        }

        .hub-card-body {
          flex: 1;
          margin-bottom: var(--space-md);
        }

        .hub-card-title {
          font-family: var(--font-display);
          font-size: 1.25rem;
          font-weight: 800;
          color: #F8FAFC;
          margin-bottom: 0.4rem;
        }

        .hub-card-desc {
          font-size: 0.875rem;
          color: #CBD5E1;
          line-height: 1.45;
        }

        .hub-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: var(--space-sm);
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          color: var(--cat-theme, #38BDF8);
          font-size: 0.8125rem;
          font-weight: 700;
        }

        .hub-arrow-icon {
          transition: transform 0.2s;
        }

        .hub-app-card:hover .hub-arrow-icon {
          transform: translateX(4px);
        }

        /* GRID DE BAIRROS */
        .app-hub-neighborhoods-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-md);
          margin-bottom: var(--space-2xl);
        }

        .hub-neigh-card {
          background: linear-gradient(145deg, rgba(16, 26, 41, 0.9) 0%, rgba(9, 16, 26, 0.95) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          display: flex;
          flex-direction: column;
          cursor: pointer;
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s, box-shadow 0.25s;
          -webkit-tap-highlight-color: transparent;
        }

        .hub-neigh-card:hover {
          transform: translateY(-4px);
          border-color: var(--neigh-theme, #00B4D8);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 180, 216, 0.15);
        }

        .neigh-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-sm);
        }

        .neigh-emoji {
          font-size: 1.5rem;
        }

        .neigh-tag-badge {
          font-size: 0.6875rem;
          font-weight: 800;
          text-transform: uppercase;
        }

        .neigh-card-title {
          font-family: var(--font-display);
          font-size: 1.1rem;
          font-weight: 800;
          color: #F8FAFC;
          margin-bottom: 0.35rem;
        }

        .neigh-card-desc {
          font-size: 0.8125rem;
          color: #CBD5E1;
          line-height: 1.4;
          flex: 1;
          margin-bottom: var(--space-md);
        }

        .neigh-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: var(--space-xs);
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          color: var(--neigh-theme, #38BDF8);
          font-size: 0.75rem;
          font-weight: 700;
        }

        /* ATALHOS RÁPIDOS NO RODAPÉ DO HUB */
        .hub-quick-shortcuts-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-md);
          flex-wrap: wrap;
          padding-top: var(--space-md);
        }

        .shortcut-pill-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.65rem 1.35rem;
          min-height: 46px;
          border-radius: var(--radius-full);
          font-family: var(--font-display);
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .shortcut-pill-btn.tide {
          background: rgba(0, 180, 216, 0.08);
          border: 1px solid rgba(0, 180, 216, 0.35);
          color: #E2E8F0;
        }

        .shortcut-pill-btn.tide:hover {
          background: rgba(0, 180, 216, 0.2);
          border-color: #00B4D8;
          color: #F8FAFC;
          transform: translateY(-2px);
        }

        .shortcut-live-badge {
          font-size: 0.6875rem;
          font-weight: 800;
          padding: 0.15rem 0.5rem;
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid rgba(16, 185, 129, 0.4);
          color: #34D399;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }

        .shortcut-pill-btn.all {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #F8FAFC;
        }

        .shortcut-pill-btn.all:hover {
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
        }

        /* RESPONSIVIDADE MOBILE */
        @media (max-width: 992px) {
          .app-hub-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .app-hub-neighborhoods-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .app-hub-grid {
            grid-template-columns: 1fr;
            gap: 0.85rem;
          }
          .app-hub-neighborhoods-grid {
            grid-template-columns: 1fr;
            gap: 0.85rem;
          }
          .hub-app-card {
            padding: var(--space-lg);
          }
          .hub-icon-bubble {
            width: 44px;
            height: 44px;
          }
          .hub-mode-tabs {
            width: 100%;
            display: flex;
          }
          .hub-tab-btn {
            flex: 1;
            justify-content: center;
            padding: 0.55rem 0.5rem;
            font-size: 0.78125rem;
          }
          .shortcut-pill-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};
