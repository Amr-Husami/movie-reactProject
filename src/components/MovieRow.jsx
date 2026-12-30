import { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiGrid, FiMinimize2 } from "react-icons/fi";
import MovieCard from "./MovieCard";
import MovieGrid from "./MovieGrid";
import "./MovieRow.css";

function TrendingCard({ movie, rank, onMovieClick, t }) {
  return (
    <button
      className="trending-card"
      type="button"
      onClick={() => onMovieClick(movie.movie_id)}
    >
      <span className="trending-rank">{rank}</span>
      {movie.poster_url ? (
        <img src={movie.poster_url} alt="" />
      ) : (
        <span className="poster-missing" />
      )}
      <span className="trending-title">{movie.title}</span>
      <span className="trending-count">{movie.count} {t.searches}</span>
    </button>
  );
}

export default function MovieRow({ trending = false, movies, onMovieClick, t }) {
  const row = useRef(null);
  const indicator = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const id = trending ? "trending" : "popular";
  const title = trending ? t.trending : t.popular;
  const showArrows = !expanded && (canGoForward || canGoBack);

  useEffect(() => {
    const track = row.current;
    if (!track) return;
    const update = () => {
      const { clientWidth, scrollWidth, scrollLeft } = track;
      const offset = Math.abs(scrollLeft);
      setCanGoBack(offset > 1);
      setCanGoForward(offset + clientWidth < scrollWidth - 1);
      // The red segment represents the visible part of the movie strip.
      if (indicator.current && scrollWidth) {
        const start = Math.min(offset, scrollWidth - clientWidth);
        indicator.current.style.width = `${100 * clientWidth / scrollWidth}%`;
        indicator.current.style.insetInlineStart = `${100 * start / scrollWidth}%`;
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
    };
  }, [expanded, movies.length]);

  const move = (direction) => {
    const track = row.current;
    const [first, second] = track.children;
    if (!second) return;
    // The signed distance follows the reading direction and includes the card gap.
    const step = second.offsetLeft - first.offsetLeft;
    const page = Math.max(1, Math.floor(track.clientWidth / Math.abs(step)));
    track.scrollBy({
      left: direction * page * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <section
      className={`movie-row-section ${id}-section${expanded ? " is-expanded" : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <div className="movie-row-panel">
        <div className="row-panel-copy">
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{trending ? t.trendingSubtitle : t.popularSubtitle}</p>
        </div>
        <div className="row-panel-position" aria-hidden="true" hidden={!showArrows}>
          <span ref={indicator} />
        </div>
        <div className="row-panel-controls">
          {showArrows && (
            <div className="row-panel-arrows">
              <button type="button" disabled={!canGoBack} onClick={() => move(-1)} aria-label={t.previousMovies}>
                <FiChevronLeft aria-hidden="true" />
              </button>
              <button type="button" disabled={!canGoForward} onClick={() => move(1)} aria-label={t.nextMovies}>
                <FiChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
          {trending ? (
            <span>{t.titleCount(movies.length)}</span>
          ) : (
            <button
              type="button"
              className="row-panel-expand"
              aria-expanded={expanded}
              aria-controls="popular-content"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <FiMinimize2 aria-hidden="true" /> : <FiGrid aria-hidden="true" />}
              {expanded ? t.showLess : t.viewAll}
            </button>
          )}
        </div>
      </div>

      <div id={`${id}-content`} className="movie-row-content">
        {expanded ? (
          <MovieGrid movies={movies} onMovieClick={onMovieClick} t={t} />
        ) : (
          <div className="movie-row-scroll" ref={row}>
            {trending
              ? movies.map((movie, index) => (
                  <TrendingCard key={movie.$id} movie={movie} rank={index + 1} onMovieClick={onMovieClick} t={t} />
                ))
              : movies.slice(0, 16).map((movie) => (
                  <div key={movie.imdbID} className="movie-row-item">
                    <MovieCard movie={movie} onClick={onMovieClick} t={t} />
                  </div>
                ))}
          </div>
        )}
      </div>
    </section>
  );
}
