import { MdOutlineLocalMovies } from "react-icons/md";
import { GiPistolGun, GiLaserBurst, GiSurprisedSkull } from "react-icons/gi";
import { BsCameraVideo, BsHeart, BsGlobe } from "react-icons/bs";
import { TbMovie } from "react-icons/tb";
import "./GenreSection.css";

const genres = [
  { name: "Action", Icon: GiPistolGun, gradient: "linear-gradient(145deg,#0f2342 0%,#1a3a6e 100%)" },
  { name: "Comedy", Icon: BsCameraVideo, gradient: "linear-gradient(145deg,#2d0d5e 0%,#5a2e9a 100%)" },
  { name: "Drama", Icon: TbMovie, gradient: "linear-gradient(145deg,#1a0505 0%,#4a1010 100%)" },
  { name: "Horror", Icon: GiSurprisedSkull, gradient: "linear-gradient(145deg,#050505 0%,#1e0000 100%)" },
  { name: "Sci-Fi", Icon: GiLaserBurst, gradient: "linear-gradient(145deg,#060e22 0%,#0d3060 100%)" },
  { name: "Romance", Icon: BsHeart, gradient: "linear-gradient(145deg,#2d0818 0%,#7a2050 100%)" },
  { name: "Thriller", Icon: MdOutlineLocalMovies, gradient: "linear-gradient(145deg,#0a0d0a 0%,#142414 100%)" },
  { name: "Documentary", Icon: BsGlobe, gradient: "linear-gradient(145deg,#1a1400 0%,#4a3a00 100%)" },
];

const GenreSection = ({ movies, onGenreClick }) => {
  const validPosters = movies.filter((m) => m.Poster && m.Poster !== "N/A");

  return (
    <section id="genres" className="genre-section">
      <div className="genre-header">
        <h2>Browse by Genre</h2>
        <p>Explore movies and series by category</p>
      </div>
      <div className="genre-grid">
        {genres.map((genre, i) => {
          const bgMovie = validPosters[i * 2];
          const { Icon } = genre;
          return (
            <div
              key={genre.name}
              className="genre-card"
              onClick={() => onGenreClick && onGenreClick(genre.name)}
            >
              {bgMovie ? (
                <img
                  src={bgMovie.Poster}
                  alt=""
                  className="genre-bg-img"
                  draggable="false"
                />
              ) : (
                <div className="genre-bg-gradient" style={{ background: genre.gradient }} />
              )}
              <div className="genre-overlay" style={{ background: genre.gradient.replace("145deg", "to top") }} />
              <div className="genre-content">
                <Icon className="genre-icon" />
                <h3>{genre.name}</h3>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default GenreSection;
