import React, { useState } from "react";

// Poster component: lazy-load the grid and show a fallback when an image fails.
export default function Art({ m, wide = false }) {
  const [failed, setFailed] = useState(false);
  React.useEffect(() => setFailed(false), [m.poster]);
  return (
    <div
      className={
        "art " +
        (wide ? "wide" : "") +
        ([217, 210].includes(m.id) ? " full-art" : "")
      }
      style={{ "--tone": m.color }}
    >
      {m.poster && !failed ? (
        <img
          src={m.poster}
          alt={m.name + " theatrical poster"}
          loading={wide ? "eager" : "lazy"}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="poster-fallback">
          <span>🎬</span>
          <strong>{m.name}</strong>
          <small>
            {m.language} · {m.genre}
          </small>
        </div>
      )}
    </div>
  );
}
