import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { FiExternalLink, FiPlay, FiX } from "react-icons/fi";
import "./TrailerButton.css";

async function fetchTrailers(type, imdbID, signal) {
  if (!/^tt\d+$/.test(imdbID) || !["movie", "series"].includes(type)) return [];

  const res = await fetch(`https://v3-cinemeta.strem.io/meta/${type}/${imdbID}.json`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Trailer lookup failed (${res.status})`);

  // Cinemeta can list the same YouTube video under both fields.
  const { meta } = await res.json();
  const ids = [
    ...(meta?.trailers ?? []).filter((item) => item.type === "Trailer").map((item) => item.source),
    ...(meta?.trailerStreams ?? []).map((item) => item.ytId),
  ];
  return [...new Set(ids.filter((id) => typeof id === "string" && /^[\w-]{11}$/.test(id)))];
}

function TrailerPlayer({ videoId, title, t }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (status !== "loading") return;
    const timer = setTimeout(() => setStatus("slow"), 10000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <>
      {status !== "ready" && (
        <p className="player-status" role="status">
          {status === "slow" ? t.slowPlayer : t.loadingTrailer}
        </p>
      )}
      <iframe
        title={`${title} — ${t.trailer}`}
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
        onLoad={() => setStatus("ready")}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </>
  );
}

function TrailerDialog({ movie, t, onClose }) {
  const { imdbID, Title, Year, Type = "movie" } = movie;
  const dialogRef = useRef(null);
  const [index, setIndex] = useState(0);
  const { data: videos = [], isPending, isError, refetch } = useQuery({
    queryKey: ["trailers", Type, imdbID],
    queryFn: ({ signal }) => fetchTrailers(Type, imdbID, signal),
    retry: false,
    staleTime: 30 * 60 * 1000,
    networkMode: "always",
  });

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    window.addEventListener("hashchange", onClose);
    return () => {
      window.removeEventListener("hashchange", onClose);
      dialog.close();
    };
  }, [onClose]);

  const videoId = videos[index];
  const search = new URLSearchParams({
    search_query: [Title, Year, "official trailer"].filter(Boolean).join(" "),
  });

  return createPortal(
    <dialog
      ref={dialogRef}
      className="trailer-dialog"
      aria-label={`${Title} — ${t.trailer}`}
      onCancel={onClose}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="trailer-heading">
        <h2><bdi>{Title}</bdi> {Year && <span>({Year})</span>}</h2>
        <button type="button" className="trailer-close-btn" aria-label={t.closeTrailer} onClick={onClose}>
          <FiX size={22} />
        </button>
      </div>

      {videoId ? (
        <TrailerPlayer key={videoId} videoId={videoId} title={Title} t={t} />
      ) : (
        <p className="trailer-status" role="status">
          {isPending ? t.loadingTrailer : isError ? t.trailerError : t.noTrailer}
        </p>
      )}

      <div className="trailer-actions">
        {isError && <button type="button" onClick={() => refetch()}>{t.retry}</button>}
        {videos.length > 1 && (
          <button type="button" onClick={() => setIndex((index + 1) % videos.length)}>
            {t.nextTrailer} ({index + 1}/{videos.length})
          </button>
        )}
        <a
          href={videoId ? `https://www.youtube.com/watch?v=${videoId}` : `https://www.youtube.com/results?${search}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {videoId ? t.watchYouTube : t.searchYouTube} <FiExternalLink aria-hidden="true" />
        </a>
      </div>
    </dialog>,
    document.body
  );
}

export default function TrailerButton({ movie, t }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        className="trailer-btn"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
      >
        <FiPlay fill="currentColor" aria-hidden="true" /> {t.trailer}
      </button>
      {open && <TrailerDialog movie={movie} t={t} onClose={close} />}
    </>
  );
}
