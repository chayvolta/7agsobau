import { useState } from 'react';

const DESTINO_ITEMS = [
  { label: 'Loreto', href: '/loreto.html' },
  { label: 'Huatulco', href: '/huatulco.html' },
  { label: 'Ixtapa', href: '/ixtapa.html' },
  { label: 'Cozumel', href: '/cozumel.html' },
  { label: 'Litibú', href: '/litibu.html' },
];

export default function NavBar({ activePage = 'home', language = 'es', onLanguageChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const navLinkClass = (isActive) =>
    `block px-3 py-2 text-sm font-medium rounded transition cursor-pointer ${isActive ? 'text-white bg-white/10' : 'text-white/70 hover:text-white hover:bg-white/5'}`;

  return (
    <nav className="absolute top-0 left-0 right-0 z-50 shadow-lg flex flex-col">
      {/* Barra guinda oficial Gob.mx */}
      <div className="bg-[#691C32] px-4 py-2 flex items-center justify-between">
        <a href="https://www.gob.mx/" target="_blank" rel="noopener noreferrer">
          <img src="https://framework-gb.cdn.gob.mx/landing/img/logoheader.svg" alt="Gobierno de México" className="h-8" />
        </a>
        <div className="flex items-center gap-4">
          <a href="https://www.gob.mx/accesibilidad" title="Accesibilidad" target="_blank" rel="noopener noreferrer">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" className="w-8 h-8 ml-0.5">
              <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
              <circle cx="12" cy="8" r="1.5" fill="white" stroke="none" />
              <path d="M7 11h10v1.5h-3.5v7h-1.5v-4h-2v4H8.5v-7H7z" fill="white" stroke="none" />
            </svg>
          </a>
          <a href="https://www.gob.mx/" target="_blank" rel="noopener noreferrer" className="text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </a>
        </div>
      </div>

      {/* Barra de navegación de la app */}
      <div className="bg-[#282828] text-white">
        <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-12">
          <div className="flex items-center gap-2">
          </div>

          <div className="flex items-center gap-4">
            <div className="flex gap-1" aria-label="Selector de idioma">
              <button
                type="button"
                aria-pressed={language === 'es'}
                onClick={() => { if (onLanguageChange) onLanguageChange('es'); }}
                className={`text-xs font-bold px-2 py-1 rounded transition cursor-pointer ${language === 'es' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
              >ES</button>
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => { if (onLanguageChange) onLanguageChange('en'); }}
                className={`text-xs font-bold px-2 py-1 rounded transition cursor-pointer ${language === 'en' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
              >EN</button>
            </div>

          <button
            type="button"
            className="flex items-center justify-center p-2 bg-transparent border-0 cursor-pointer md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label="Toggle navigation"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: '24px', height: '24px', minWidth: '24px', minHeight: '24px', display: 'block', flexShrink: 0, overflow: 'visible' }}>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          </div>
        </div>

        <div className={`${isOpen ? 'block' : 'hidden'} md:block pb-3 md:pb-0`}>
          <ul className="flex flex-col md:flex-row md:items-center md:ml-auto gap-1 md:gap-0">
            <li><a className={navLinkClass(activePage === 'home')} href="/index.html">Inicio</a></li>
            <li className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`flex items-center gap-1 w-full md:w-auto px-3 py-2 text-sm font-medium rounded transition cursor-pointer ${DESTINO_ITEMS.some(d => d.label.toLowerCase() === activePage) ? 'text-white bg-white/10' : 'text-white/70 hover:text-white hover:bg-white/5'}`}
              >
                Destinos
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition ${dropdownOpen ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              <ul className={`${dropdownOpen ? 'block' : 'hidden'} md:absolute md:left-0 md:top-full md:mt-0 min-w-[180px] bg-gray-800 rounded-lg shadow-lg z-50 py-1 md:opacity-0 md:invisible md:group-hover:opacity-100 md:group-hover:visible md:hover:block`}
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                {DESTINO_ITEMS.map((item) => (
                  <li key={item.label}>
                    <a className={`block px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer ${item.label.toLowerCase() === activePage ? 'bg-white/10 text-white' : ''}`} href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </li>
            <li><a className={navLinkClass(activePage === 'mapa')} href="https://fitur.fonatur.gob.mx">Mapa interactivo</a></li>
            <li><a className={navLinkClass(activePage === 'bases')} href="/bases.html">Bases</a></li>
            <li><a className={navLinkClass(activePage === 'faq')} href="/preguntas-frecuentes.html">Preguntas frecuentes</a></li>
          </ul>
        </div>
      </div>
      </div>
    </nav>
  );
}
