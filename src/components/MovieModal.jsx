import { useQuery } from "@tanstack/react-query";
import TrailerButton from "./TrailerButton";

const MovieModal = ({ imdbID, onClose, t }) => {
  const { data: movie, isPending, isError } = useQuery({
    queryKey: ["movie", imdbID],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ apikey: import.meta.env.VITE_TMDB_KEY, i: imdbID, plot: "full" });
      const res = await fetch(`https://www.omdbapi.com/?${params}`, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      const data = await res.json();
      if (data.Response !== "True") throw new Error(data.Error);
      return data;
    },
    retry: false,
    staleTime: 300_000,
  });

  const labels = t || {
    director: "Director",
    cast: "Cast",
    language: "Language",
    country: "Country",
    awards: "Awards",
  };

  if (isPending || isError) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-spinner" role="status">
          {isError ? t.detailError : "Loading..."}
        </div>
        <button className="modal-close" onClick={onClose}>✕</button>
      </div>
    );
  }

  if (!movie) return null;

  const poster =
    movie.Poster !== "N/A"
      ? movie.Poster
      : "https://via.placeholder.com/300x450?text=No+Poster";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-hero" style={{ backgroundImage: `url(${poster})` }}>
          <div className="modal-hero-overlay">
            <h2>{movie.Title}</h2>
            <div className="modal-badges">
              <span className="badge">{movie.Year}</span>
              <span className="badge">{movie.Runtime}</span>
              <span className="badge rating">⭐ {movie.imdbRating}</span>
            </div>
            <p className="modal-genre">{movie.Genre}</p>
            <TrailerButton movie={movie} t={t} />
          </div>
        </div>

        <div className="modal-body">
          <p className="modal-plot">{movie.Plot}</p>
          <div className="modal-details">
            <div className="detail-row">
              <span className="detail-label">{labels.director}</span>
              <span>{movie.Director}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">{labels.cast}</span>
              <span>{movie.Actors}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">{labels.language}</span>
              <span>{movie.Language}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">{labels.country}</span>
              <span>{movie.Country}</span>
            </div>
            {movie.Awards !== "N/A" && (
              <div className="detail-row">
                <span className="detail-label">{labels.awards}</span>
                <span>{movie.Awards}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieModal;
