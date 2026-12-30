import { FiArrowLeft } from "react-icons/fi";
import filmographies from "../data/filmographies.json";
import MovieGrid from "./MovieGrid";
import "./ArtistPage.css";

export default function ArtistPage({ artist, onMovieClick, t }) {
  // Keep upcoming and undated credits after the most recent releases.
  const year = new Date().getFullYear();
  const movies = filmographies[artist.slug]
    .map((movie) => ({
      ...movie,
      Poster: `https://images.metahub.space/poster/medium/${movie.imdbID}/img`,
    }))
    .sort((a, b) => Number(a.Year > year) - Number(b.Year > year));

  return (
    <main className="artist-page">
      <div className="artist-profile">
        <a className="artist-back" href="#artists">
          <FiArrowLeft aria-hidden="true" /> {t.backToArtists}
        </a>
        <div className="artist-profile-info">
          <img src={`/artists/${artist.slug}.jpg`} alt="" />
          <div>
            <p className="artist-role-tag">{t.roles[artist.role]}</p>
            <h1 id="artist-title" tabIndex={-1}>{artist.name}</h1>
            <p>{artist.specialty}</p>
          </div>
        </div>
      </div>
      <section id="filmography" className="all-movie">
        <h2>
          {artist.role === "Director" ? t.directed : t.filmography}
          <span className="film-count">({movies.length})</span>
        </h2>
        <MovieGrid movies={movies} onMovieClick={onMovieClick} t={t} />
      </section>
    </main>
  );
}
