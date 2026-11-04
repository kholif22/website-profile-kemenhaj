import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Phone } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';

const navItems = [
  { label: 'Beranda', path: '/' },
  { label: 'Profil Instansi', path: '/profil' },
  {
    label: 'Layanan',
    children: [
      { label: 'Layanan Haji', path: '/layanan-haji' },
      { label: 'Layanan Umrah', path: '/layanan-umrah' },
      { label: 'Informasi Manasik', path: '/manasik' },
    ],
  },
  { label: 'Berita & Pengumuman', path: '/berita' },
  { label: 'Informasi & Pengaduan', path: '/pengaduan' },
  { label: 'Kontak', path: '/kontak' },
];

const desktopLinkClass = ({ isActive }) =>
  `relative inline-flex items-center rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 ${
    isActive
      ? 'text-primary-ink'
      : 'text-text hover:text-primary-ink'
  }`;

const mobileLinkClass = ({ isActive }) =>
  `block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary text-black'
      : 'text-text hover:bg-theme-light hover:text-primary-ink'
  }`;

export default function PublicNavbar() {
  const { settings } = useSiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const location = useLocation();
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handler = () => {
      const y = window.scrollY;
      setScrolled(y > 8);

      // Sembunyikan header saat scroll ke bawah, munculkan saat ke atas.
      if (y > 140 && y > lastScrollY.current) {
        setHidden(true);
      } else if (y < lastScrollY.current || y <= 140) {
        setHidden(false);
      }
      lastScrollY.current = y;
    };

    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(null);
  }, [location.pathname]);

  // Header tidak boleh tersembunyi saat menu sedang terbuka.
  const isPinned = !hidden || mobileOpen || Boolean(dropdownOpen);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-all duration-300 ${
          scrolled ? 'border-border shadow-header' : 'border-transparent'
        } ${isPinned ? 'translate-y-0' : '-translate-y-full'}`}
      >
        <div className="container mx-auto px-4 sm:px-6">
          <div
            className={`flex items-center justify-between gap-4 transition-all duration-300 ${
              scrolled ? 'h-[72px]' : 'h-[84px]'
            }`}
          >
            {/* Logo & Brand */}
            <Link to="/" className="group flex flex-shrink-0 items-center gap-3">
              <img
                src="/logo-kemenhaj.png"
                alt="Logo Kementerian Haji dan Umrah Republik Indonesia"
                className="h-10 w-10 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="hidden sm:block">
                <span className="block text-sm font-bold leading-tight text-dark transition-colors group-hover:text-primary-ink">
                  {settings.site_short_name || 'Kementerian Haji dan Umrah'}
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-text-light">
                  Kabupaten Magetan
                </span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Navigasi utama">
              {navItems.map((item) =>
                item.children ? (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setDropdownOpen(item.label)}
                    onMouseLeave={() => setDropdownOpen(null)}
                  >
                    <button
                      type="button"
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 ${
                        dropdownOpen === item.label
                          ? 'text-primary-ink'
                          : 'text-text hover:text-primary-ink'
                      }`}
                      onClick={() => setDropdownOpen(dropdownOpen === item.label ? null : item.label)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setDropdownOpen(null);
                      }}
                      aria-haspopup="true"
                      aria-expanded={dropdownOpen === item.label}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={`transition-transform duration-200 ${
                          dropdownOpen === item.label ? 'rotate-180 text-primary-dark' : 'text-text-light'
                        }`}
                      />
                    </button>

                    {dropdownOpen === item.label && (
                      <div className="absolute left-1/2 top-full z-50 min-w-[220px] -translate-x-1/2 pt-3">
                        <div className="overflow-hidden rounded-xl border border-border-secondary bg-white p-1.5 shadow-soft">
                          {item.children.map((child) => (
                            <NavLink
                              key={child.path}
                              to={child.path}
                              className={({ isActive }) =>
                                `block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                                  isActive
                                    ? 'bg-theme-light text-primary-ink'
                                    : 'text-text hover:bg-theme-light hover:text-primary-ink'
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink key={item.path} to={item.path} className={desktopLinkClass}>
                    {({ isActive }) => (
                      <>
                        <span>{item.label}</span>
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-primary transition-opacity ${
                            isActive ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                )
              )}
            </nav>

            {/* Action Button & Mobile Toggle */}
            <div className="flex flex-shrink-0 items-center gap-2">
              <Link
                to="/kontak"
                className="btn-primary hidden h-10 px-4 text-xs sm:inline-flex"
              >
                <Phone size={14} aria-hidden="true" />
                <span>Hubungi Kami</span>
              </Link>

              <button
                type="button"
                className="rounded-lg p-2 text-dark transition-colors hover:bg-theme-light lg:hidden"
                onClick={() => setMobileOpen((open) => !open)}
                aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div id="mobile-nav" className="border-t border-border bg-white px-4 pb-5 pt-3 shadow-soft lg:hidden">
            <nav className="mx-auto flex max-w-2xl flex-col gap-1" aria-label="Navigasi seluler">
              {navItems.map((item) =>
                item.children ? (
                  <div key={item.label} className="py-1">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-ink">
                      {item.label}
                    </div>
                    <div className="mt-1 space-y-1 pl-2">
                      {item.children.map((child) => (
                        <NavLink key={child.path} to={child.path} className={mobileLinkClass}>
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ) : (
                  <NavLink key={item.path} to={item.path} className={mobileLinkClass}>
                    {item.label}
                  </NavLink>
                )
              )}

              <Link to="/kontak" className="btn-primary mt-3 w-full">
                <Phone size={15} aria-hidden="true" />
                <span>Hubungi Kami</span>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Spacer agar konten tidak tertutup header fixed. */}
      <div className="h-[84px]" aria-hidden="true" />
    </>
  );
}
