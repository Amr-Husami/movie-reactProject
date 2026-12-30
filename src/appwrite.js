import { Client, Databases, Query, ID } from "appwrite";

const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

// Shared rankings are optional. A missing endpoint must not prevent React from loading.
const databases = ENDPOINT && PROJECT_ID && DATABASE_ID && COLLECTION_ID
  ? new Databases(new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID))
  : null;

const LOCAL_KEY = "trending_movies";

const getLocalTrending = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
  } catch {
    return {};
  }
};

const saveLocalTrending = (data) => {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
};

const updateLocalCount = (searchTerm, movie) => {
  const data = getLocalTrending();
  if (data[searchTerm]) {
    data[searchTerm].count += 1;
  } else {
    data[searchTerm] = {
      $id: searchTerm,
      searchTerm,
      count: 1,
      movie_id: movie.imdbID,
      type: movie.Type,
      poster_url: movie.Poster !== "N/A" ? movie.Poster : "",
      title: movie.Title,
    };
  }
  saveLocalTrending(data);
};

const getLocalTopMovies = () => {
  const data = getLocalTrending();
  return Object.values(data)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
};

export const updateSearchCount = async (searchTerm, movie) => {
  // Always update local storage so trending works immediately
  updateLocalCount(searchTerm, movie);
  if (!databases) return;

  // Also try to sync with Appwrite in the background
  try {
    const result = await databases.listDocuments({
      databaseId: DATABASE_ID,
      collectionId: COLLECTION_ID,
      queries: [Query.equal("searchTerm", searchTerm)],
    });

    if (result.documents.length > 0) {
      const doc = result.documents[0];
      await databases.updateDocument({
        databaseId: DATABASE_ID,
        collectionId: COLLECTION_ID,
        documentId: doc.$id,
        data: { count: doc.count + 1 },
      });
    } else {
      await databases.createDocument({
        databaseId: DATABASE_ID,
        collectionId: COLLECTION_ID,
        documentId: ID.unique(),
        data: {
          searchTerm,
          count: 1,
          movie_id: movie.imdbID,
          poster_url: movie.Poster !== "N/A" ? movie.Poster : "",
          title: movie.Title,
        },
      });
    }
  } catch {
    // Appwrite unavailable — local storage is the fallback
  }
};

export const getTrendingMovies = async () => {
  if (!databases) return getLocalTopMovies();
  // Try Appwrite first; fall back to local storage if it fails
  try {
    const result = await databases.listDocuments({
      databaseId: DATABASE_ID,
      collectionId: COLLECTION_ID,
      queries: [Query.orderDesc("count"), Query.limit(10)],
    });
    if (result.documents.length > 0) return result.documents;
  } catch {
    // fall through to local storage
  }
  return getLocalTopMovies();
};
