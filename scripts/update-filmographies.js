// Run "node scripts/update-filmographies.js" to refresh the local Wikidata snapshot.
import { writeFile } from "node:fs/promises";
import { artists } from "../src/data/artists.js";

// Wikidata has no English label for Tarantella or release year for Larceny.
const corrections = {
  tt6386408: { Title: "Tarantella" },
  tt6386412: { Year: "1996" },
};

const credits = {};
for (const { slug, wikidata, role } of artists) {
  const credit = role === "Director" ? "wdt:P57" : "(wdt:P161|wdt:P725)";
  const query = `
    SELECT ?id ?filmLabel (MIN(YEAR(?date)) AS ?year) WHERE {
      ?film ${credit} wd:${wikidata} ;
            wdt:P31/wdt:P279* wd:Q11424 ;
            wdt:P345 ?id .
      FILTER(STRSTARTS(?id, "tt"))
      FILTER NOT EXISTS { VALUES ?excluded { wd:Q193977 wd:Q1261214 wd:Q5398426 } ?film wdt:P31 ?excluded }
      OPTIONAL { ?film wdt:P577 ?date }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }
    GROUP BY ?id ?filmLabel
    ORDER BY DESC(?year) ?filmLabel`;
  const url = new URL("https://query.wikidata.org/sparql");
  url.search = new URLSearchParams({ query, format: "json" });
  const response = await fetch(url, { headers: { "User-Agent": "CineSearch/1.0 (featured artist credits)" } });
  if (!response.ok) throw new Error(`${slug}: HTTP ${response.status}`);
  const { results } = await response.json();
  const movies = new Map();
  for (const { id, filmLabel, year } of results.bindings) {
    // This documentary features the historian Tom Holland.
    if (slug === "tom-holland" && id.value === "tt2402438") continue;
    movies.set(id.value, {
      imdbID: id.value,
      Title: filmLabel.value,
      Year: year?.value ?? "",
      ...corrections[id.value],
    });
  }
  if (!movies.size) throw new Error(`No films found for ${slug}`);
  credits[slug] = [...movies.values()].sort((a, b) => Number(b.Year) - Number(a.Year));
  console.log(slug, movies.size);
}

await writeFile(new URL("../src/data/filmographies.json", import.meta.url), JSON.stringify(credits, null, 2) + "\n");
