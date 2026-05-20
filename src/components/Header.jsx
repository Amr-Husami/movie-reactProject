import { FiSearch, FiSun, FiMoon } from "react-icons/fi";
import { MdLanguage } from "react-icons/md";
import { BiCameraMovie } from "react-icons/bi";
import "./Header.css";

const Header = ({ theme, toggleTheme, lang, toggleLang, t }) => {
  const handleTrendingClick = (e) => {
    e.preventDefault();
    document.getElementById("trending")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleHomeClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="header">
      <a className="header-logo" href="#" onClick={handleHomeClick}>
        <BiCameraMovie className="logo-icon" />
        <span>{t.appName}</span>
      </a>

      <nav className="header-nav">
        <a href="#" onClick={handleHomeClick}>{t.home}</a>
        <a href="#trending" onClick={handleTrendingClick}>{t.trendingNav}</a>
        <a href="#genres">{lang === "en" ? "Genres" : "الأنواع"}</a>
        <a href="#movies">{lang === "en" ? "Movies" : "الأفلام"}</a>
      </nav>

      <div className="header-actions">
        <button
          className="header-icon-btn"
          title="Search"
          onClick={() => document.getElementById("main-search")?.focus()}
        >
          <FiSearch size={18} />
        </button>
        <button className="header-icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
        <button className="header-lang-btn" onClick={toggleLang} title="Toggle language">
          <MdLanguage size={16} />
          <span>{lang === "en" ? "عربي" : "EN"}</span>
        </button>
        <button className="header-cta-btn">
          {lang === "en" ? "Watch Free" : "شاهد مجاناً"}
        </button>
      </div>
    </header>
  );
};

export default Header;
