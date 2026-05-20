import { useState, useEffect } from "react";
import { useDebounce } from "use-debounce";
import "./App.css";
import HeroSection from "./components/HeroSection";
import MovieRow from "./components/MovieRow";
import MovieCard from "./components/MovieCard";
import MovieModal from "./components/MovieModal";
import GenreSection from "./components/GenreSection";
import ArtistsSection from "./components/ArtistsSection";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { updateSearchCount, getTrendingMovies } from "./appwrite";
import translations from "./translations";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

const baseURL = "http://www.omdbapi.com/";
const API_KEY = import.meta.env.VITE_TMDB_KEY;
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

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [errormessage, setErrorMessage] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [lang, setLang] = useState("en");

  const t = translations[lang];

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

  const fetchData = async (query = searchTerm) => {
    if (!query.trim()) return;
    setLoading(true);
    setErrorMessage("");
    setMovies([]);
    setCurrentPage(1);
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
  };

  const fetchMovieDetail = async (imdbID) => {
    setModalLoading(true);
    setSelectedMovie(null);
    try {
      const res = await fetch(`${baseURL}?apikey=${API_KEY}&i=${imdbID}&plot=full`);
      const data = await res.json();
      if (data.Response === "True") setSelectedMovie(data);
    } catch (error) {
      console.error("Error fetching movie detail:", error);
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    getTrendingMovies().then(setTrendingMovies);
  }, []);

  useEffect(() => {
    if (debouncedSearch.trim().length >= 3) {
      fetchData(debouncedSearch);
    } else if (debouncedSearch.trim() === "") {
      fetchData("movie");
    }
  }, [debouncedSearch]);

  const totalPages = Math.ceil(movies.length / MOVIES_PER_PAGE);
  const visibleMovies = movies.slice(
    (currentPage - 1) * MOVIES_PER_PAGE,
    currentPage * MOVIES_PER_PAGE
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
    document.getElementById("movies")?.scrollIntoView({ behavior: "smooth" });
  };

  const isSearching = searchTerm.trim().length > 0;

  return (
    <QueryClientProvider client={queryClient}>
      <div className="container">
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          lang={lang}
          toggleLang={toggleLang}
          t={t}
        />

        <HeroSection
          movies={movies}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onSearch={fetchData}
          t={t}
        />

        {/* Trending Section */}
        {trendingMovies.length > 0 && (
          <section id="trending" className="trending-section">
            <div className="trending-section-inner">
              <div className="trending-label-col">
                <h2>{t.trending}</h2>
                <p>{lang === "en" ? "Most searched movies this week" : "الأكثر بحثاً هذا الأسبوع"}</p>
              </div>
              <div className="trending-row">
                {trendingMovies.map((movie, index) => (
                  <div
                    key={movie.$id}
                    className="trending-card"
                    onClick={() => fetchMovieDetail(movie.movie_id)}
                  >
                    <span className="trending-rank">{index + 1}</span>
                    <img
                      src={movie.poster_url || "https://via.placeholder.com/120x175?text=No+Poster"}
                      alt={movie.title}
                    />
                    <div className="trending-info">
                      <p className="trending-title">{movie.title}</p>
                      <p className="trending-count">{movie.count} {t.searches}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Popular Movies horizontal row — shown on homepage */}
        {!isSearching && movies.length > 0 && (
          <MovieRow
            title={t.popular}
            subtitle={lang === "en" ? "Discover the most popular movies right now" : "اكتشف الأفلام الأكثر شعبية الآن"}
            viewAllLabel={lang === "en" ? "View all popular movies" : "عرض جميع الأفلام"}
            movies={movies.slice(0, 16)}
            onMovieClick={fetchMovieDetail}
            t={t}
          />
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

        {/* Artists Section — always shown */}
        <ArtistsSection />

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
              <>
                <div className="movie-grid">
                  {visibleMovies.map((movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      onClick={fetchMovieDetail}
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
            )}
          </section>
        )}

        <Footer t={t} lang={lang} />

        {(modalLoading || selectedMovie) && (
          <MovieModal
            movie={selectedMovie}
            loading={modalLoading}
            onClose={() => {
              setSelectedMovie(null);
              setModalLoading(false);
            }}
            t={t}
          />
        )}
      </div>
    </QueryClientProvider>
  );
}
