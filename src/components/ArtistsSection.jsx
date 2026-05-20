import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { MdMovie, MdVideocam } from "react-icons/md";
import { BsCameraReels } from "react-icons/bs";
import "./ArtistsSection.css";

const artists = [
  { name: "Tom Hanks", role: "Actor", specialty: "Drama • Comedy", initial: "T", bg: "linear-gradient(155deg,#0d1e38 0%,#1e3a6e 100%)" },
  { name: "Meryl Streep", role: "Actress", specialty: "Drama • Thriller", initial: "M", bg: "linear-gradient(155deg,#2a0a18 0%,#6e2040 100%)" },
  { name: "Christopher Nolan", role: "Director", specialty: "Sci-Fi • Thriller", initial: "C", bg: "linear-gradient(155deg,#060e1a 0%,#0e2a4e 100%)" },
  { name: "Cate Blanchett", role: "Actress", specialty: "Drama • Fantasy", initial: "C", bg: "linear-gradient(155deg,#1e0a30 0%,#4a1e6e 100%)" },
  { name: "Denzel Washington", role: "Actor", specialty: "Action • Drama", initial: "D", bg: "linear-gradient(155deg,#1e0e04 0%,#4e2a0e 100%)" },
  { name: "Scarlett Johansson", role: "Actress", specialty: "Action • Sci-Fi", initial: "S", bg: "linear-gradient(155deg,#200606 0%,#5a1010 100%)" },
  { name: "Quentin Tarantino", role: "Director", specialty: "Crime • Thriller", initial: "Q", bg: "linear-gradient(155deg,#060614 0%,#141430 100%)" },
  { name: "Viola Davis", role: "Actress", specialty: "Drama", initial: "V", bg: "linear-gradient(155deg,#101604 0%,#2a3e0a 100%)" },
  { name: "Leonardo DiCaprio", role: "Actor", specialty: "Drama • Thriller", initial: "L", bg: "linear-gradient(155deg,#040e1a 0%,#0a2440 100%)" },
  { name: "Natalie Portman", role: "Actress", specialty: "Drama • Action", initial: "N", bg: "linear-gradient(155deg,#1a0820 0%,#3e1254 100%)" },
];

const ArtistsSection = () => {
  const rowRef = useRef(null);

  const scroll = (dir) => {
    if (rowRef.current) {
      rowRef.current.scrollBy({ left: dir * 500, behavior: "smooth" });
    }
  };

  return (
    <section className="artists-section">
      <div className="artists-header">
        <div className="artists-header-left">
          <BsCameraReels className="artists-header-icon" />
          <div>
            <h2>Featured Artists</h2>
            <p>Iconic actors and directors who shaped cinema</p>
          </div>
        </div>
        <div className="artists-arrows">
          <button onClick={() => scroll(-1)} aria-label="Previous">
            <FiChevronLeft size={20} />
          </button>
          <button onClick={() => scroll(1)} aria-label="Next">
            <FiChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="artists-row" ref={rowRef}>
        {artists.map((artist) => (
          <div key={artist.name} className="artist-card" style={{ background: artist.bg }}>
            <div className="artist-initial-wrap">
              <span className="artist-initial">{artist.initial}</span>
              {artist.role === "Director" ? (
                <MdVideocam className="artist-role-icon" />
              ) : (
                <MdMovie className="artist-role-icon" />
              )}
            </div>
            <div className="artist-info">
              <p className="artist-name">{artist.name}</p>
              <p className="artist-role-tag">{artist.role}</p>
              <p className="artist-specialty">{artist.specialty}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ArtistsSection;
