/**
 * Admin dashboard: manage the movie catalogue and theatre list,
 * inspect registered customers and view the booking/revenue history.
 * Changes are sent back to App.jsx through setter props.
 */
import React, { useState } from "react";
import { paid } from "../utils/pricing.js";
import { cities, defaultTheatreIds, theatreLabel } from "../data/theatres.js";
const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
const languages = [
  "Telugu",
  "Kannada",
  "Tamil",
  "Hindi",
  "English",
  "Malayalam",
  "Other",
];
export default function Admin({
  movies,
  setMovies,
  theatres,
  setTheatres,
  bookings,
  accounts,
  city,
  onSignOut,
}) {
  const [tab, setTab] = useState("Movies");
  const [filter, setFilter] = useState(city);
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState(null);
  const [venue, setVenue] = useState(null);
  const [msg, setMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploading, setUploading] = useState(false);
  // Apply the selected city and search filters to the movie table.
  const visibleMovies = movies.filter(
    (m) =>
      (filter === "All" ||
        m.cities?.includes(filter) ||
        (!m.cities &&
          m.language ===
            {
              Hyderabad: "Telugu",
              Bengaluru: "Kannada",
              Chennai: "Tamil",
              Mumbai: "Hindi",
              Delhi: "Hindi",
            }[filter])) &&
      m.name.toLowerCase().includes(search.toLowerCase()),
  );
  // Filter the theatre table independently.
  const visibleTheatres = theatres.filter(
    (t) =>
      (filter === "All" || t.city === filter) &&
      theatreLabel(t).toLowerCase().includes(search.toLowerCase()),
  );
  // Initialize the form for a new movie or copy an existing movie for editing.
  function startMovie(m) {
    const c = filter === "All" ? city : filter;
    const entry = m || {
      id: Date.now(),
      name: "",
      genre: "Action",
      language: {
        Hyderabad: "Telugu",
        Bengaluru: "Kannada",
        Chennai: "Tamil",
        Mumbai: "Hindi",
        Delhi: "Hindi",
      }[c],
      cast: "",
      poster: "",
      rating: 8,
      price: 200,
      cities: [c],
      color: "#a94b32",
    };
    const selected = entry.cities || [c];
    setEdit({
      ...entry,
      cities: selected,
      theatreIds: Object.fromEntries(
        selected.map((c) => [c, defaultTheatreIds(entry, c, theatres)]),
      ),
    });
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // Update available cities and the associated theatre selections.
  function toggleCity(c) {
    setEdit((prev) => {
      const exists = prev.cities.includes(c);
      const next = exists
        ? prev.cities.filter((x) => x !== c)
        : [...prev.cities, c];
      const ids = { ...prev.theatreIds };
      if (!exists)
        ids[c] = defaultTheatreIds(
          { ...prev, theatreIds: undefined },
          c,
          theatres,
        );
      return { ...prev, cities: next, theatreIds: ids };
    });
  }
  // Assign or remove an individual cinema (up to ten per city).
  function toggleTheatre(c, id) {
    setEdit((prev) => {
      const selected = prev.theatreIds[c] || [];
      return {
        ...prev,
        theatreIds: {
          ...prev.theatreIds,
          [c]: selected.includes(id)
            ? selected.filter((x) => x !== id)
            : selected.length < 10
              ? [...selected, id]
              : selected,
        },
      };
    });
  }
  // Validate movie input and update or append the movie record.
  function saveMovie(e) {
    e.preventDefault();
    if (uploading) return;
    if (!edit.cities.length) {
      setMsg("Choose at least one city.");
      return;
    }
    const noTheatre = edit.cities.find(
      (c) =>
        !(edit.theatreIds[c] || []).some((id) =>
          theatres.some((t) => t.id === id && t.city === c),
        ),
    );
    if (noTheatre) {
      setMsg("Assign at least one theatre in " + noTheatre + ".");
      return;
    }
    const value = {
      ...edit,
      name: edit.name.trim(),
      theatreIds: Object.fromEntries(
        edit.cities.map((c) => [
          c,
          (edit.theatreIds[c] || []).filter((id) =>
            theatres.some((t) => t.id === id && t.city === c),
          ),
        ]),
      ),
    };
    if (!value.name) {
      setMsg("Enter a movie name.");
      return;
    }
    try {
      setMovies(
        movies.some((m) => m.id === value.id)
          ? movies.map((m) => (m.id === value.id ? value : m))
          : [...movies, value],
      );
    } catch {
      setMsg(
        "Browser storage is full. Use a smaller poster or remove an unused movie.",
      );
      return;
    }
    setFilter(value.cities[0]);
    setSearch("");
    setEdit(null);
    setMsg(
      "Movie saved successfully. It is now visible in the selected cities on this browser.",
    );
  }
  // Initialize theatre editor for create or update.
  function startVenue(t) {
    setVenue(
      t
        ? { ...t }
        : {
            id: "venue-" + Date.now(),
            city: filter === "All" ? city : filter,
            name: "",
            area: "",
          },
    );
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // Validate and persist cinema name, area and city.
  function saveVenue(e) {
    e.preventDefault();
    const value = {
      ...venue,
      name: venue.name.trim(),
      area: venue.area.trim(),
    };
    if (!value.name || !value.area) {
      setMsg("Enter theatre name and area.");
      return;
    }
    setTheatres(
      theatres.some((t) => t.id === value.id)
        ? theatres.map((t) => (t.id === value.id ? value : t))
        : [...theatres, value],
    );
    setFilter(value.city);
    setSearch("");
    setVenue(null);
    setMsg("Theatre saved successfully.");
  }
  return (
    <>
      <div className="page-title">
        <p className="eyebrow">CINEVERSE / ADMIN</p>
        <h1>Admin dashboard</h1>
        <p className="muted">
          Manage films, city theatres, registered accounts and bookings.
        </p>
      </div>
      <div className="stats admin-stats">
        {[
          ["Movies", movies.length],
          ["Theatres", theatres.length],
          ["Accounts", accounts.length],
          ["Bookings", bookings.length],
          ["Revenue", money(bookings.reduce((a, b) => a + paid(b), 0))],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            <p className="muted">{k}</p>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <div className="admin-tabs">
        {["Movies", "Theatres", "Bookings", "Accounts"].map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => {
              setTab(t);
              setEdit(null);
              setVenue(null);
              setSearch("");
              setMsg("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {msg && (
        <div role="status" className="admin-notice">
          {msg}
        </div>
      )}
      {/* Movie editor, including poster upload and cinema assignments. */}
      {tab === "Movies" && edit && (
        <form className="panel admin-editor" onSubmit={saveMovie}>
          <div className="section-head">
            <h2>
              {movies.some((m) => m.id === edit.id)
                ? "Edit movie"
                : "Add movie"}
            </h2>
            <button
              type="button"
              className="outline"
              onClick={() => {
                setEdit(null);
                setMsg("");
              }}
            >
              Cancel
            </button>
          </div>
          <div className="form-grid">
            {[
              ["name", "Movie name"],
              ["genre", "Genre"],
              ["cast", "Cast"],
              ["poster", "Poster URL (optional alternative)"],
              ["rating", "Rating / 10"],
              ["price", "Ticket price (₹)"],
            ].map(([k, label]) => (
              <label key={k}>
                {label}
                <input
                  required={!["poster", "cast", "rating"].includes(k)}
                  type={["price", "rating"].includes(k) ? "number" : "text"}
                  max={k === "rating" ? 10 : undefined}
                  step={k === "rating" ? ".1" : "1"}
                  min={["price", "rating"].includes(k) ? 0 : undefined}
                  value={
                    k === "poster" && edit.poster?.startsWith("data:")
                      ? ""
                      : (edit[k] ?? "")
                  }
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      [k]: ["price", "rating"].includes(k)
                        ? +e.target.value
                        : e.target.value,
                    })
                  }
                />
              </label>
            ))}
            <label>
              Language
              <select
                value={edit.language}
                onChange={(e) => setEdit({ ...edit, language: e.target.value })}
              >
                {languages.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="poster-upload">
            <div className="poster-upload-info">
              <h3>Movie poster</h3>
              <p className="muted">
                Choose a photo directly from your device. No code or image URL
                is needed.
              </p>
              <p className="muted">
                JPG, PNG or WebP · up to 12 MB. The poster is resized
                automatically.
              </p>
            </div>
            <label>
              Choose movie poster
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                onChange={async (e) => {
                  // Read the selected local file; no external upload service is used.
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  setMsg("");
                  try {
                    if (
                      !["image/jpeg", "image/png", "image/webp"].includes(
                        file.type,
                      ) ||
                      file.size > 12 * 1024 * 1024
                    ) {
                      throw Error(
                        "Choose a JPG, PNG or WebP image up to 12 MB.",
                      );
                    }
                    const image = new Image();
                    const url = URL.createObjectURL(file);
                    try {
                      await new Promise((resolve, reject) => {
                        image.onload = resolve;
                        image.onerror = reject;
                        image.src = url;
                      });
                      // Resize large poster images to fit browser storage while retaining aspect ratio.
                      const scale = Math.min(
                        1,
                        600 / image.width,
                        900 / image.height,
                      );
                      const canvas = document.createElement("canvas");
                      canvas.width = Math.round(image.width * scale);
                      canvas.height = Math.round(image.height * scale);
                      canvas
                        .getContext("2d")
                        .drawImage(image, 0, 0, canvas.width, canvas.height);
                      // Encode the resized poster as a data URL so it persists with the movie record.
                      const poster = canvas.toDataURL("image/jpeg", 0.72);
                      if (poster.length > 400000)
                        throw Error(
                          "Image is too large. Choose a smaller poster.",
                        );
                      setEdit((prev) => (prev ? { ...prev, poster } : prev));
                      setMsg(
                        "Poster ready. Save the movie to display it in the catalogue on this browser.",
                      );
                    } finally {
                      URL.revokeObjectURL(url);
                    }
                  } catch (err) {
                    setMsg(err.message || "Could not upload image.");
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
            {edit.poster && (
              <img src={edit.poster} alt="Movie poster preview" />
            )}
            {uploading && <p>Preparing poster…</p>}
            <p className="muted poster-storage-note">
              Movie edits and uploaded posters are saved locally in this
              browser, including after refresh and sign-out.
            </p>
          </div>
          <h3>Available cities</h3>
          <p className="muted">Select the cities where this film appears.</p>
          <div className="city-checks">
            {cities.map((c) => (
              <label key={c}>
                <input
                  type="checkbox"
                  checked={edit.cities.includes(c)}
                  onChange={() => toggleCity(c)}
                />
                {c}
              </label>
            ))}
          </div>
          {edit.cities.map((c) => (
            <fieldset className="venue-fieldset" key={c}>
              <legend>
                {c} · {(edit.theatreIds[c] || []).length}/10 theatres
              </legend>
              <div className="venue-actions">
                <button
                  type="button"
                  className="outline"
                  onClick={() =>
                    setEdit({
                      ...edit,
                      theatreIds: {
                        ...edit.theatreIds,
                        [c]: theatres
                          .filter((t) => t.city === c)
                          .slice(0, 10)
                          .map((t) => t.id),
                      },
                    })
                  }
                >
                  Select first 10
                </button>
                <button
                  type="button"
                  className="outline"
                  onClick={() =>
                    setEdit({
                      ...edit,
                      theatreIds: { ...edit.theatreIds, [c]: [] },
                    })
                  }
                >
                  Clear
                </button>
              </div>
              <div className="venue-checks">
                {theatres
                  .filter((t) => t.city === c)
                  .map((t) => (
                    <label key={t.id}>
                      <input
                        type="checkbox"
                        checked={(edit.theatreIds[c] || []).includes(t.id)}
                        disabled={
                          !(edit.theatreIds[c] || []).includes(t.id) &&
                          (edit.theatreIds[c] || []).length >= 10
                        }
                        onChange={() => toggleTheatre(c, t.id)}
                      />
                      <span>
                        {t.name}
                        <small>{t.area}</small>
                      </span>
                    </label>
                  ))}
              </div>
            </fieldset>
          ))}
          <button className="primary" disabled={uploading}>
            Save movie and theatres
          </button>
        </form>
      )}
      {/* Theatre editor form. */}
      {tab === "Theatres" && venue && (
        <form className="panel admin-editor" onSubmit={saveVenue}>
          <h2>
            {theatres.some((t) => t.id === venue.id)
              ? "Edit theatre"
              : "Add theatre"}
          </h2>
          <div className="form-grid">
            <label>
              City
              <select
                value={venue.city}
                disabled={theatres.some((t) => t.id === venue.id)}
                onChange={(e) => setVenue({ ...venue, city: e.target.value })}
              >
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Theatre name
              <input
                required
                value={venue.name}
                onChange={(e) => setVenue({ ...venue, name: e.target.value })}
              />
            </label>
            <label>
              Area / locality
              <input
                required
                value={venue.area}
                onChange={(e) => setVenue({ ...venue, area: e.target.value })}
              />
            </label>
          </div>
          <button className="primary">Save theatre</button>{" "}
          <button
            type="button"
            className="outline"
            onClick={() => setVenue(null)}
          >
            Cancel
          </button>
        </form>
      )}
      {["Movies", "Theatres"].includes(tab) && (
        <>
          <div className="section-head">
            <h2>Manage {tab.toLowerCase()}</h2>
            <button
              className="primary"
              onClick={() => (tab === "Movies" ? startMovie() : startVenue())}
            >
              + Add {tab === "Movies" ? "movie" : "theatre"}
            </button>
          </div>
          <div className="filters admin-filter">
            <label>
              City
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {["All", ...cities].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Search
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={"Search " + tab.toLowerCase() + "…"}
              />
            </label>
          </div>
        </>
      )}
      {/* Movie management list with edit and delete actions. */}
      {tab === "Movies" && (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Movie</th>
                <th>Cities</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleMovies.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="admin-film">
                      {m.poster && <img src={m.poster} alt="" loading="lazy" />}
                      <span>
                        {m.name}
                        <small>
                          {m.language} · {m.genre}
                        </small>
                      </span>
                    </div>
                  </td>
                  <td>{m.cities?.join(", ") || m.language}</td>
                  <td>{money(m.price)}</td>
                  <td>
                    <button className="outline" onClick={() => startMovie(m)}>
                      Edit / theatres
                    </button>{" "}
                    <button
                      className="text-btn"
                      onClick={() => {
                        setDeleteTarget(m);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visibleMovies.length && <p>No matching movies.</p>}
        </div>
      )}
      {/* City-based theatre management table. */}
      {tab === "Theatres" && (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Theatre</th>
                <th>City</th>
                <th>Locality</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleTheatres.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>{t.city}</td>
                  <td>{t.area}</td>
                  <td>
                    <button className="outline" onClick={() => startVenue(t)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visibleTheatres.length && <p>No matching theatres.</p>}
        </div>
      )}
      {/* Bookings and revenue calculated from local customer orders. */}
      {tab === "Bookings" && (
        <div className="panel table-wrap">
          <h2>Recent bookings</h2>
          {bookings.length ? (
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Movie</th>
                  <th>Theatre / showtime</th>
                  <th>Seats</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>
                      {b.customerName || "Unrecorded customer"}
                      <small className="table-sub">
                        {b.customerEmail || "Earlier booking"}
                      </small>
                    </td>
                    <td>{b.movie}</td>
                    <td>
                      {b.theatre} · {b.city}
                      <small className="table-sub">
                        {b.date} · {b.time}
                      </small>
                    </td>
                    <td>{b.seats.join(", ")}</td>
                    <td>{money(paid(b))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No bookings yet.</p>
          )}
        </div>
      )}
      {/* Registered users (passwords are never displayed). */}
      {tab === "Accounts" && (
        <div className="panel table-wrap">
          <h2>Registered accounts ({accounts.length})</h2>
          {accounts.length ? (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Registered</th>
                  <th>Bookings</th>
                  <th>Movies booked</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => {
                  const orders = bookings.filter((b) => b.customerId === a.id);
                  return (
                    <tr key={a.id}>
                      <td>{a.name}</td>
                      <td>{a.email}</td>
                      <td>
                        {new Date(a.createdAt).toLocaleDateString("en-IN")}
                      </td>
                      <td>{orders.length}</td>
                      <td>{orders.map((b) => b.movie).join(", ") || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p>No registered customer accounts yet.</p>
          )}
        </div>
      )}
      {deleteTarget && (
        <div className="delete-backdrop" onClick={() => setDeleteTarget(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="panel delete-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-title">Delete movie?</h2>
            <p>
              Remove <strong>{deleteTarget.name}</strong> from the catalogue and
              all assigned theatres? Existing booked tickets will be preserved.
            </p>
            <div className="delete-actions">
              <button className="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                className="primary"
                onClick={() => {
                  setMovies(movies.filter((x) => x.id !== deleteTarget.id));
                  if (edit?.id === deleteTarget.id) setEdit(null);
                  setDeleteTarget(null);
                  setMsg("Movie deleted successfully.");
                }}
              >
                Delete movie
              </button>
            </div>
          </section>
        </div>
      )}
      <button className="outline" onClick={onSignOut}>
        Sign out
      </button>
    </>
  );
}
