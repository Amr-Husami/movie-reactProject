import { useState } from "react";
import "./MovieCard.css";

const YT_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

const MovieCard = ({ movie, onClick, t }) => {
  const { Title, Poster, Year, imdbID } = movie;
  const poster =
    Poster !== "N/A"
      ? Poster
      : "https://via.placeholder.com/300x450?text=No+Poster";

  const [trailerId, setTrailerId] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [trailerError, setTrailerError] = useState(false);

  const handleTrailerClick = async (e) => {
    e.stopPropagation();

    if (trailerId) {
      setTrailerId(null);
      return;
    }

    setTrailerLoading(true);
    setTrailerError(false);

    try {
      const query = encodeURIComponent(`${Title} ${Year} official trailer`);
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&key=${YT_KEY}`
      );
      const data = await res.json();
      const videoId = data.items?.[0]?.id?.videoId;
      if (videoId) {
        setTrailerId(videoId);
      } else {
        setTrailerError(true);
      }
    } catch {
      setTrailerError(true);
    } finally {
      setTrailerLoading(false);
    }
  };

  const handleCloseTrailer = (e) => {
    e.stopPropagation();
    setTrailerId(null);
    setTrailerError(false);
  };

  return (
    <div className={`movie-card${trailerId ? " trailer-open" : ""}`} onClick={() => !trailerId && onClick(imdbID)}>
      {trailerId ? (
        <div className="trailer-container">
          <button className="trailer-close-btn" onClick={handleCloseTrailer} title="Close trailer">✕</button>
          <iframe
            src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&rel=0`}
            title={`${Title} trailer`}
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
          <div className="trailer-label">
            <span>{Title}</span>
            <span className="trailer-year">{Year}</span>
          </div>
        </div>
      ) : (
        <>
          <img src={poster} alt={Title} />
          <div className="card-overlay">
            <h3>{Title}</h3>
            <p>{Year}</p>
            <div className="card-actions">
              <button className="more-info-btn" onClick={(e) => { e.stopPropagation(); onClick(imdbID); }}>
                {t ? t.moreInfo : "More Info"}
              </button>
              <button
                className="trailer-btn"
                onClick={handleTrailerClick}
                disabled={trailerLoading}
              >
                {trailerLoading ? (
                  <span className="trailer-spinner" />
                ) : (
                  <>▶ {t?.trailer ?? "Trailer"}</>
                )}
              </button>
            </div>
            {trailerError && (
              <p className="trailer-error">No trailer found</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default MovieCard;
