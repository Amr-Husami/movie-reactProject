import { FiInstagram, FiTwitter, FiYoutube, FiGithub, FiLinkedin } from "react-icons/fi";
import { BiCameraMovie } from "react-icons/bi";
import "./Footer.css";

const footerColumns = [
  {
    title: "Discover",
    links: [
      { label: "Popular Movies", href: "#movies" },
      { label: "Trending Now", href: "#trending" },
      { label: "Top Rated", href: "#" },
      { label: "New Releases", href: "#" },
    ],
  },
  {
    title: "Browse",
    highlight: true,
    links: [
      { label: "Action", href: "#genres" },
      { label: "Comedy", href: "#genres" },
      { label: "Drama", href: "#genres" },
      { label: "Sci-Fi", href: "#genres" },
      { label: "Horror", href: "#genres" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About Us", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Help Center", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
      { label: "Cookie Settings", href: "#" },
    ],
  },
];

const Footer = ({ t, lang }) => {
  const handleHomeClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <a className="footer-logo" href="#" onClick={handleHomeClick}>
            <BiCameraMovie className="footer-logo-icon" />
            <span>{t.appName}</span>
          </a>
          <p className="footer-tagline">{t.footerTagline}</p>
          <div className="footer-social">
            <a href="#" aria-label="Instagram"><FiInstagram size={17} /></a>
            <a href="#" aria-label="Twitter / X"><FiTwitter size={17} /></a>
            <a href="#" aria-label="YouTube"><FiYoutube size={17} /></a>
            <a href="#" aria-label="LinkedIn"><FiLinkedin size={17} /></a>
            <a href="#" aria-label="GitHub"><FiGithub size={17} /></a>
          </div>
        </div>

        <div className="footer-columns">
          {footerColumns.map((col) => (
            <div key={col.title} className="footer-col">
              <h4 className={col.highlight ? "footer-col-title highlight" : "footer-col-title"}>
                {col.title}
              </h4>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 {t.appName}. {t.footerRights}</p>
        <div className="footer-bottom-links">
          <a href="#">Privacy &amp; Legal</a>
          <a href="#">Accessibility</a>
          <a href="#">Manage Cookies</a>
          <span className="footer-lang-display">
            {lang === "en" ? "English (US)" : "العربية"}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
