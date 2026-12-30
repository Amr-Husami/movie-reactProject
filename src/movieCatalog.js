const omdbKey = import.meta.env.VITE_TMDB_KEY;
const cinemeta = "https://v3-cinemeta.strem.io";

async function request(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Movie lookup failed (${response.status})`);
  return response.json();
}

function omdb(params, signal) {
  const query = new URLSearchParams({ apikey: omdbKey, ...params });
  return request(`https://www.omdbapi.com/?${query}`, signal);
}

function textList(value) {
  return (Array.isArray(value) ? value.join(", ") : value) || "N/A";
}

// Keep the same card and modal data shape for deployments without an OMDb key.
function fromCinemeta(meta) {
  return {
    imdbID: meta.imdb_id || meta.id,
    Title: meta.name,
    Type: meta.type,
    Year: meta.releaseInfo || meta.year,
    Poster: meta.poster || "N/A",
    Plot: meta.description,
    Runtime: meta.runtime || "N/A",
    imdbRating: meta.imdbRating || "N/A",
    Genre: textList(meta.genres),
    Director: textList(meta.director),
    Actors: textList(meta.cast),
    Language: textList(meta.language),
    Country: meta.country || "N/A",
    Awards: meta.awards || "N/A",
  };
}

export async function searchMovies(query, popular = false) {
  const signal = AbortSignal.timeout(20000);
  if (!omdbKey) {
    const path = popular ? "" : `/search=${encodeURIComponent(query)}`;
    const types = popular ? ["movie"] : ["movie", "series"];
    const results = await Promise.allSettled(types.map((type) =>
      request(`${cinemeta}/catalog/${type}/top${path}.json`, signal)
    ));
    if (results.every((result) => result.status === "rejected")) throw results[0].reason;
    const titles = results.flatMap((result) => result.value?.metas || []).map(fromCinemeta);
    const unique = [...new Map(titles.map((movie) => [movie.imdbID, movie])).values()];
    if (popular) return unique;
    const exact = (movie) => movie.Title.toLowerCase() === query.toLowerCase();
    return unique.sort((a, b) => Number(exact(b)) - Number(exact(a)));
  }

  const first = await omdb({ s: query, page: 1 }, signal);
  if (first.Response !== "True") return [];
  const pages = Math.min(10, Math.ceil(Number(first.totalResults) / 10));
  const remaining = await Promise.all(Array.from({ length: pages - 1 }, (_, index) =>
    omdb({ s: query, page: index + 2 }, signal)
  ));
  return [...first.Search, ...remaining.flatMap((page) => page.Search || [])];
}

export async function getMovieDetails(imdbID, type, signal) {
  if (!omdbKey) {
    const category = type === "series" ? "series" : "movie";
    const { meta } = await request(`${cinemeta}/meta/${category}/${encodeURIComponent(imdbID)}.json`, signal);
    if (!meta) throw new Error("Movie details unavailable");
    return fromCinemeta(meta);
  }

  const data = await omdb({ i: imdbID, plot: "full" }, signal);
  if (data.Response !== "True") throw new Error(data.Error);
  return data;
}
