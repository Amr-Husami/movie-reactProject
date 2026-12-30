import { BiCameraMovie } from "react-icons/bi";
import { FiArrowUp, FiArrowUpRight, FiGlobe, FiMoon, FiSun } from "react-icons/fi";
import "./Footer.css";

const Footer = ({ t, lang, theme, toggleLang, toggleTheme, onGenreClick, isSearching, artistPage }) => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const handleHomeClick = (event) => {
    if (artistPage) return;
    event.preventDefault();
    scrollToTop();
  };

  const focusSearch = (event) => {
    if (artistPage) return;
    event.preventDefault();
    const input = document.getElementById("main-search");
    input?.scrollIntoView({ block: "center" });
    input?.focus({ preventScroll: true });
  };

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a className="site-logo" href="#" onClick={handleHomeClick}>
            <BiCameraMovie aria-hidden="true" />
            {t.appName}
          </a>
          <p>{t.footerTagline}</p>
          <div className="footer-preferences">
            <button type="button" onClick={toggleLang}>
              <FiGlobe aria-hidden="true" />
              <span lang={lang === "en" ? "ar" : "en"}>{lang === "en" ? "العربية" : "English"}</span>
            </button>
            <button type="button" onClick={toggleTheme}>
              {theme === "dark" ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
              {theme === "dark" ? t.lightMode : t.darkMode}
            </button>
          </div>
        </div>

        <nav className="footer-discover" aria-label={t.discover}>
          <h2>{t.discover}</h2>
          <ul>
            <li><a href="#main-search" onClick={focusSearch}>{t.searchMovies}</a></li>
            <li><a href="#movies">{isSearching ? t.searchResults : t.popular}</a></li>
            <li><a href="#trending">{t.trendingNav}</a></li>
            <li><a href="#artists">{t.artists}</a></li>
          </ul>
        </nav>

        <nav className="footer-genres" aria-label={t.browseGenres}>
          <h2>{t.browseGenres}</h2>
          <ul>
            {Object.entries(t.genreNames).map(([genre, label]) => (
              <li key={genre}>
                <button type="button" onClick={() => onGenreClick(genre)}>{label}</button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {t.appName}. {t.footerRights}</p>
        <a href="/artists/credits.txt" target="_blank" rel="noreferrer">
          {t.photoCredits} <FiArrowUpRight aria-hidden="true" />
        </a>
        <button type="button" className="footer-top" onClick={scrollToTop}>
          {t.backToTop} <FiArrowUp aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
};

export default Footer;
