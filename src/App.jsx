import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import { useDebounce } from "use-debounce";
import "./App.css";
import HeroSection from "./components/HeroSection";
import MovieRow from "./components/MovieRow";
import MovieGrid from "./components/MovieGrid";
import ArtistPage from "./components/ArtistPage";
import { artists } from "./data/artists";
import filmographies from "./data/filmographies.json";
import MovieModal from "./components/MovieModal";
import GenreSection from "./components/GenreSection";
import ArtistsSection from "./components/ArtistsSection";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { updateSearchCount, getTrendingMovies } from "./appwrite";
import translations from "./translations";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

const baseURL = "https://www.omdbapi.com/";
const API_KEY = import.meta.env.VITE_TMDB_KEY;

function getArtist() {
  return artists.find(({ slug }) => window.location.hash === `#artist/${slug}`);
}

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [errormessage, setErrorMessage] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [movieId, setMovieId] = useState(null);
  const [artist, setArtist] = useState(getArtist);
  // Keep the search results and carousel position when returning from an artist.
  const [homeVisited, setHomeVisited] = useState(!artist);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [lang, setLang] = useState("en");

  const t = translations[lang];

  useEffect(() => {
    document.title = artist ? `${artist.name} | ${t.appName}` : t.appName;
  }, [artist, t.appName]);

  useEffect(() => {
    const navigate = () => {
      const nextArtist = getArtist();
      if (!nextArtist) setHomeVisited(true);
      setArtist(nextArtist);
      setMovieId(null);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useLayoutEffect(() => {
    if (artist) {
      window.scrollTo(0, 0);
      document.getElementById("artist-title")?.focus({ preventScroll: true });
    } else {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target?.id === "main-search") {
        target.scrollIntoView({ block: "center" });
        target.focus();
      } else {
        target?.scrollIntoView();
      }
    }
  }, [artist]);

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  const fetchData = useCallback(async (query) => {
    if (!query.trim()) return;
    setLoading(true);
    setErrorMessage("");
    setMovies([]);
    try {
      const firstRes = await fetch(`${baseURL}?apikey=${API_KEY}&s=${query}&page=1`);
      const firstData = await firstRes.json();

      if (firstData.Response !== "True") {
        setErrorMessage(firstData.Error);
        return;
      }

      const totalResults = parseInt(firstData.totalResults, 10);
      const totalPages = Math.min(Math.ceil(totalResults / 10), 10);

      const pageRequests = [];
      for (let page = 2; page <= totalPages; page++) {
        pageRequests.push(
          fetch(`${baseURL}?apikey=${API_KEY}&s=${query}&page=${page}`).then((r) => r.json())
        );
      }

      const remainingData = await Promise.all(pageRequests);

      const allMovies = [
        ...firstData.Search,
        ...remainingData.flatMap((d) => (d.Response === "True" ? d.Search : [])),
      ];

      setMovies(allMovies);
      setErrorMessage("");

      await updateSearchCount(query, allMovies[0]);
      getTrendingMovies().then(setTrendingMovies);
    } catch (error) {
      console.error(`Error fetching data: ${error}`);
      setErrorMessage("An error occurred while fetching data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (homeVisited) getTrendingMovies().then(setTrendingMovies);
  }, [homeVisited]);

  useEffect(() => {
    if (!homeVisited) return;
    if (debouncedSearch.trim().length >= 3) {
      fetchData(debouncedSearch);
    } else if (debouncedSearch.trim() === "") {
      fetchData("movie");
    }
  }, [debouncedSearch, fetchData, homeVisited]);

  const isSearching = searchTerm.trim().length > 0;

  const surpriseMe = () => {
    const credits = artist ? filmographies[artist.slug] : Object.values(filmographies).flat();
    const year = new Date().getFullYear();
    const choices = credits.filter((movie) => movie.Year && Number(movie.Year) <= year);
    if (choices.length) setMovieId(choices[Math.floor(Math.random() * choices.length)].imdbID);
  };

  const searchGenre = (genre) => {
    setSearchTerm(genre);
    if (artist) {
      window.location.hash = "movies";
    } else {
      // The results grid replaces the popular movies section after the search starts.
      requestAnimationFrame(() => document.getElementById("movies")?.scrollIntoView());
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="container">
        <Header
          artistPage={Boolean(artist)}
          hasTrending={trendingMovies.length > 0 || !homeVisited}
          isSearching={isSearching}
          onSurprise={surpriseMe}
          theme={theme}
          toggleTheme={toggleTheme}
          lang={lang}
          toggleLang={toggleLang}
          t={t}
        />

        {artist && (
          <ArtistPage key={artist.slug} artist={artist} onMovieClick={setMovieId} t={t} />
        )}

        {homeVisited && (
          <div hidden={Boolean(artist)}>
            <HeroSection
              movies={movies}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onSearch={fetchData}
              t={t}
            />

            {/* Trending Section */}
            <div id="trending" />
            {trendingMovies.length > 0 && (
              <MovieRow
                trending
                movies={trendingMovies}
                onMovieClick={setMovieId}
                t={t}
              />
            )}

            {!isSearching && <div id="movies" />}
            {!isSearching && movies.length > 0 && (
              <MovieRow movies={movies} onMovieClick={setMovieId} t={t} />
            )}

            {/* Genre Section — shown on homepage */}
            {!isSearching && (
              <GenreSection
                movies={movies}
                onGenreClick={(genre) => {
                  setSearchTerm(genre);
                  fetchData(genre);
                }}
              />
            )}

            <ArtistsSection t={t} />

            {/* Search Results Grid */}
            {isSearching && (
              <section id="movies" className="all-movie">
                <h2>{t.resultsFor(searchTerm)}</h2>

                {loading ? (
                  <div className="movie-grid">
                    {Array(10).fill(0).map((_, i) => (
                      <div key={i} className="skeleton-card">
                        <div className="skeleton-img" />
                        <div className="skeleton-line" />
                        <div className="skeleton-line short" />
                      </div>
                    ))}
                  </div>
                ) : errormessage ? (
                  <p className="error-msg">{errormessage}</p>
                ) : (
                  <MovieGrid movies={movies} onMovieClick={setMovieId} t={t} />
                )}
              </section>
            )}
          </div>
        )}

        <Footer
          t={t}
          lang={lang}
          theme={theme}
          toggleLang={toggleLang}
          toggleTheme={toggleTheme}
          onGenreClick={searchGenre}
          isSearching={isSearching}
          artistPage={Boolean(artist)}
        />

        {movieId && (
          <MovieModal imdbID={movieId} onClose={() => setMovieId(null)} t={t} />
        )}
      </div>
    </QueryClientProvider>
  );
}
