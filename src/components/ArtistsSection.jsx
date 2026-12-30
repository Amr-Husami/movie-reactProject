import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { artists } from "../data/artists";
import { BsCameraReels } from "react-icons/bs";
import "./ArtistsSection.css";

const ArtistsSection = ({ t }) => {
  const rowRef = useRef(null);

  const scroll = (dir) => {
    const row = rowRef.current;
    if (!row || row.children.length < 2) return;

    // Move by whole cards so narrow screens never skip an artist.
    const step = Math.abs(row.children[1].offsetLeft - row.children[0].offsetLeft);
    const count = Math.max(1, Math.min(3, Math.floor(row.clientWidth / step)));
    row.scrollBy({ left: dir * count * step, behavior: "smooth" });
  };

  return (
    <section id="artists" className="artists-section">
      <div className="artists-header">
        <div className="artists-header-left">
          <BsCameraReels className="artists-header-icon" />
          <div>
            <h2>{t.artists}</h2>
            <p>{t.artistsSubtitle}</p>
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
          <a key={artist.slug} className="artist-card" href={`#artist/${artist.slug}`}>
            <img src={`/artists/${artist.slug}.jpg`} alt="" loading="lazy" />
            <div className="artist-info">
              <p className="artist-name">{artist.name}</p>
              <p className="artist-role-tag">{t.roles[artist.role]}</p>
              <p className="artist-specialty">{artist.specialty}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default ArtistsSection;
