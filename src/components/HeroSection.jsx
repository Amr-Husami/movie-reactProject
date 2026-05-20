import { FiSearch } from "react-icons/fi";
import "./HeroSection.css";

const PLACEHOLDER_COUNT = 28; // 7 cols × 4 rows

const HeroSection = ({ movies, searchTerm, setSearchTerm, onSearch, t }) => {
  const posterMovies = movies.filter((m) => m.Poster && m.Poster !== "N/A");

  // Fill the mosaic: repeat posters if not enough to cover all cells
  const cells = Array.from({ length: PLACEHOLDER_COUNT }, (_, i) =>
    posterMovies.length > 0 ? posterMovies[i % posterMovies.length] : null
  );

  return (
    <section className="hero">
      {/* Full-screen poster mosaic */}
      <div className="hero-mosaic" aria-hidden="true">
        {cells.map((movie, i) =>
          movie ? (
            <div key={`${movie.imdbID}-${i}`} className="mosaic-item">
              <img src={movie.Poster} alt="" draggable="false" />
            </div>
          ) : (
            <div key={i} className="mosaic-item mosaic-placeholder" />
          )
        )}
      </div>

      {/* Dark overlay */}
      <div className="hero-overlay" />

      {/* Bottom fade into page */}
      <div className="hero-fade-bottom" />

      {/* Centered content */}
      <div className="hero-content">
        <h1>{t.tagline}</h1>
        <p>{t.subtitle}</p>
        <div className="hero-search">
          <FiSearch className="hero-search-icon" size={20} />
          <input
            id="main-search"
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearch(searchTerm)}
            autoComplete="off"
          />
          <button onClick={() => onSearch(searchTerm)}>{t.searchBtn}</button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
