import { useRef, useState } from "react";
import MovieCard from "./MovieCard";

const MOVIES_PER_PAGE = 20;

const getPageRange = (currentPage, totalPages) => {
  const delta = 2;
  let start = Math.max(1, currentPage - delta);
  let end = Math.min(totalPages, currentPage + delta);
  if (end - start < delta * 2) {
    if (start === 1) {
      end = Math.min(totalPages, start + delta * 2);
    } else {
      start = Math.max(1, end - delta * 2);
    }
  }
  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
};

export default function MovieGrid({ movies, onMovieClick, t }) {
  const [currentPage, setCurrentPage] = useState(1);
  const grid = useRef(null);
  const totalPages = Math.ceil(movies.length / MOVIES_PER_PAGE);
  const visibleMovies = movies.slice(
    (currentPage - 1) * MOVIES_PER_PAGE,
    currentPage * MOVIES_PER_PAGE
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
    grid.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <div className="movie-grid" ref={grid}>
        {visibleMovies.map((movie) => (
          <MovieCard
            key={movie.imdbID}
            movie={movie}
            onClick={onMovieClick}
            t={t}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="prev-next"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            {t.prevPage}
          </button>

          {getPageRange(currentPage, totalPages).map((page) => (
            <button
              key={page}
              aria-current={page === currentPage ? "page" : undefined}
              className={page === currentPage ? "active" : ""}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          ))}

          <button
            className="prev-next"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            {t.nextPage}
          </button>
        </div>
      )}
    </>
  );
}
