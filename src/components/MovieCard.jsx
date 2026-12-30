import { useState } from "react";
import TrailerButton from "./TrailerButton";
import "./MovieCard.css";

const MovieCard = ({ movie, onClick, t }) => {
  const { Title, Poster, Year, imdbID } = movie;
  const [posterStatus, setPosterStatus] = useState("loading");
  const hasPoster = Poster && Poster !== "N/A" && posterStatus !== "failed";

  return (
    <div className="movie-card" onClick={() => onClick(imdbID)}>
      {hasPoster ? (
        <img
          src={Poster}
          alt={Title}
          loading="lazy"
          onLoad={() => setPosterStatus("loaded")}
          onError={() => setPosterStatus("failed")}
        />
      ) : (
        <div className="poster-missing" aria-hidden="true" />
      )}
      <div className={posterStatus === "loaded" ? "card-overlay" : "card-overlay poster-fallback"}>
        <h3>{Title}</h3>
        <p>{Year}</p>
        <div className="card-actions">
          <button className="more-info-btn" type="button">{t.moreInfo}</button>
          <TrailerButton movie={movie} t={t} />
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
