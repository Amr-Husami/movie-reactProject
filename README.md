# Movie Discovery

Search for films in an Arabic or English interface. Switching languages changes the reading direction across the page. Search waits for a 500 ms pause in typing before requesting results.

**React · Vite · OMDb · Appwrite**

## Explore the code

- [Search and navigation](src/App.jsx) handles pagination, language direction and requests for full plot details.
- [Search trends](src/appwrite.js) tracks searches locally and supports an Appwrite collection for shared rankings.
- [UI components](src/components) separate the movie rows, cards, detail modal and genre sections.

## Run locally

Install Node.js and npm, then run `npm ci` from the repository root.

Without environment variables, [the catalog](src/movieCatalog.js) uses Cinemeta for search and details. Trending searches stay in each browser. The same defaults work on Vercel.

To use **OMDb**, add its key to `.env.local` or the Vercel project's environment variables and rebuild. The existing variable name mentions TMDB.

```dotenv
VITE_TMDB_KEY=your_omdb_key
```

For shared search rankings, configure these Appwrite values in the same file.

```dotenv
VITE_APPWRITE_ENDPOINT=
VITE_APPWRITE_PROJECT_ID=
VITE_APPWRITE_DATABASE_ID=
VITE_APPWRITE_COLLECTION_ID=
```

The collection uses `searchTerm`, `count`, `movie_id` and `poster_url`. Vite exposes client configuration in the browser. Keep server credentials out of these variables.

Run `npm run dev` and open the URL printed by Vite. Try searching for a title, opening its details and switching to Arabic.

## Other commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint |
| `npm run build` | Build the production site |
| `npm run preview` | Preview the build locally |
