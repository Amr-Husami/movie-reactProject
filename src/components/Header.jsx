import { useEffect, useRef, useState } from "react";
import { BiCameraMovie } from "react-icons/bi";
import {
  FiFilm, FiGlobe, FiGrid, FiHome, FiMenu, FiMoon, FiSearch,
  FiShuffle, FiSun, FiTrendingUp, FiUsers, FiX,
} from "react-icons/fi";
import "./Header.css";

const Header = ({
  artistPage, hasTrending, isSearching, onSurprise, theme, toggleTheme, lang, toggleLang, t,
}) => {
  const header = useRef(null);
  const menuButton = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [section, setSection] = useState("home");
  const active = artistPage ? "artists" : section;
  const themeLabel = theme === "dark" ? t.lightMode : t.darkMode;
  const links = [
    { id: "home", label: t.home, icon: <FiHome aria-hidden="true" /> },
    hasTrending && { id: "trending", label: t.trendingNav, icon: <FiTrendingUp aria-hidden="true" /> },
    !isSearching && { id: "movies", label: t.moviesNav, icon: <FiFilm aria-hidden="true" /> },
    !isSearching && { id: "genres", label: t.genresNav, icon: <FiGrid aria-hidden="true" /> },
    { id: "artists", label: t.artistsNav, icon: <FiUsers aria-hidden="true" /> },
    isSearching && { id: "movies", label: t.searchResults, icon: <FiFilm aria-hidden="true" /> },
  ].filter(Boolean);

  useEffect(() => {
    if (artistPage) return;
    // Follow the sections in page order, including the results grid after a search.
    const sections = [...document.querySelectorAll("#trending, #movies, #genres, #artists")];
    const updateSection = () => {
      const top = header.current.offsetHeight + 32;
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const current = atEnd ? sections.at(-1) : sections.findLast((el) => el.getBoundingClientRect().top <= top);
      setSection(current?.id ?? "home");
    };
    const observer = new ResizeObserver(updateSection);
    observer.observe(document.body);
    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("resize", updateSection);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateSection);
      window.removeEventListener("resize", updateSection);
    };
  }, [artistPage, isSearching]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event) => {
      if (!header.current.contains(event.target)) setMenuOpen(false);
    };
    const closeMenu = () => setMenuOpen(false);
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("focusin", closeOutside);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [menuOpen]);

  const navigate = (event) => {
    setMenuOpen(false);
    if (artistPage || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const id = event.currentTarget.hash.slice(1);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (!id) {
      window.scrollTo({ top: 0, behavior });
    } else if (id === "main-search") {
      const input = document.getElementById(id);
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior });
    }
  };

  const searchLink = (
    <a className="header-control" href="#main-search" onClick={navigate} aria-label={t.searchMovies} title={t.searchMovies}>
      <FiSearch aria-hidden="true" />
    </a>
  );

  return (
    <header
      className="header"
      ref={header}
      onKeyDown={(event) => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          menuButton.current.focus();
        }
      }}
    >
      <a className="site-logo" href="#" onClick={navigate}>
        <BiCameraMovie aria-hidden="true" />
        {t.appName}
      </a>

      <div className="header-mobile">
        {searchLink}
        <button
          ref={menuButton}
          type="button"
          className="header-control header-toggle"
          aria-label={menuOpen ? t.closeMenu : t.menu}
          aria-expanded={menuOpen}
          aria-controls="header-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
      </div>

      <div id="header-menu" className="header-menu" data-open={menuOpen}>
        <nav className="header-nav" aria-label={t.menu}>
          {links.map(({ id, label, icon }) => (
            <a
              key={id}
              href={id === "home" ? "#" : `#${id}`}
              onClick={navigate}
              aria-current={active === id ? "location" : undefined}
            >
              {icon}
              {label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {searchLink}
          <button type="button" className="header-control" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
            {theme === "dark" ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
          </button>
          <button type="button" className="header-control header-language" onClick={toggleLang}>
            <FiGlobe aria-hidden="true" />
            <span lang={lang === "en" ? "ar" : "en"}>{lang === "en" ? "العربية" : "English"}</span>
          </button>
          <button
            type="button"
            className="header-ticket"
            onClick={() => {
              setMenuOpen(false);
              onSurprise();
            }}
          >
            <span aria-hidden="true"><FiShuffle /></span>
            {t.surprise}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
