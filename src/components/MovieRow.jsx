import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import MovieCard from "./MovieCard";
import "./MovieRow.css";

const MovieRow = ({ title, subtitle, viewAllLabel, movies, onMovieClick, t }) => {
  const rowRef = useRef(null);

  const scroll = (dir) => {
    if (rowRef.current) {
      rowRef.current.scrollBy({ left: dir * 560, behavior: "smooth" });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <div className="movie-row-section">
      <div className="movie-row-inner">
        <div className="movie-row-label">
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
          {viewAllLabel && (
            <a href="#movies" className="movie-row-viewall">{viewAllLabel}</a>
          )}
        </div>

        <div className="movie-row-scroll-wrapper">
          <div className="movie-row-scroll" ref={rowRef}>
            {movies.map((movie) => (
              <div key={movie.imdbID} className="movie-row-item">
                <MovieCard movie={movie} onClick={onMovieClick} t={t} />
              </div>
            ))}
          </div>
          <button
            className="row-arrow row-arrow--left"
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
          >
            <FiChevronLeft size={22} />
          </button>
          <button
            className="row-arrow row-arrow--right"
            onClick={() => scroll(1)}
            aria-label="Scroll right"
          >
            <FiChevronRight size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MovieRow;
