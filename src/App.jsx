/**
 * CineVerse — root React component.
 * Coordinates navigation, city catalogue, authentication, seat booking,
 * cart, coupons and tickets. Each page below uses conditional rendering.
 * No backend or router is required for this educational frontend.
 */
import React, { useState } from "react";
import "./style.css";
import original from "./data/catalog.js";
import ntr from "./data/ntrCatalog.js";
import {
  seatClass,
  seatPrice,
  subtotal,
  paid,
  eligibleCode,
  priceBooking,
  lineDiscount,
  round,
} from "./utils/pricing.js";
import Admin from "./components/Admin.jsx";
import Art from "./components/Art.jsx";
import Login from "./components/Login.jsx";
import { read, useStore } from "./utils/storage.js";
import TicketQR from "./components/TicketQR.jsx";
import { normalizeEmail, newSalt, hashPassword } from "./utils/accounts.js";
import {
  initialTheatres,
  movieTheatres,
  theatreLabel,
} from "./data/theatres.js";
// Supported cities and the shared Junior NTR collection.
const allCities = ["Hyderabad", "Bengaluru", "Chennai", "Mumbai", "Delhi"];
const expandNtr = (m) =>
  [101, 105].includes(m.id) ? { ...m, cities: [...allCities], ntr: true } : m;
const initial = [...original.map(expandNtr), ...ntr];
const cityLanguage = {
  Hyderabad: "Telugu",
  Bengaluru: "Kannada",
  Chennai: "Tamil",
  Mumbai: "Hindi & Pan-India",
  Delhi: "Hindi & Pan-India",
};
// Format INR pricing using the Indian number grouping system.
const money = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export default function App() {
  // Persist catalogue data and migrate earlier versions without losing edits.
  const [movies, setMovies] = useStore(
    "cs-movies-v3",
    (() => {
      const prior = read("cs-movies-v2", null);
      return prior
        ? [
            ...prior.map(expandNtr),
            ...(!prior.some((m) => m.id === 105)
              ? [expandNtr(original.find((m) => m.id === 105))]
              : []),
            ...ntr.filter((m) => !prior.some((p) => p.id === m.id)),
          ]
        : [...initial, ...read("cs-movies", []).filter((m) => m.id > 1000000)];
    })(),
  );
  // Persist theatre and customer account records.
  const [theatres, setTheatres] = useStore("cs-theatres-v1", initialTheatres);
  const [accounts, setAccounts] = useStore("cs-accounts-v1", []);
  // Current session: account identity, form state and printing.
  const [account, setAccount] = useState(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [printId, setPrintId] = useState(null);
  // Persist wishlists, cart items and completed bookings.
  const [wish, setWish] = useStore("cs-wish", []);
  const [cart, setCart] = useStore("cs-cart", []);
  const [bookings, setBookings] = useStore("cs-bookings", []);
  // Navigation, search and city selection.
  const [page, setPage] = useState("Home");
  const [role, setRole] = useState("Guest");
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("All");
  const [city, setCity] = useState(() => read("cs-city", "Hyderabad"));
  // Booking form: film, date, theatre, showtime and selected seats.
  const [movie, setMovie] = useState(initial[1]);
  const [date, setDate] = useState("Today");
  const [theatre, setTheatre] = useState("Grand Cinema");
  const [time, setTime] = useState("6:30 PM");
  const [seats, setSeats] = useState([]);
  const [pay, setPay] = useState("UPI");
  const [edit, setEdit] = useState(null);
  // Login form feedback and password visibility.
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [register, setRegister] = useState(false);
  const [last, setLast] = useState(null);
  const [afterLogin, setAfterLogin] = useState("Home");
  // Coupon and hero carousel state.
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [heroSlide, setHeroSlide] = useState({
    index: 0,
    previous: null,
    direction: 1,
  });
  const [heroPaused, setHeroPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Navigate to a logical page, clear feedback and scroll to its top.
  function go(p) {
    setPage(p);
    setNote("");
    if (p === "Login") {
      setShowPassword(false);
      setPassword("");
      setRegister(false);

    }
    window.scrollTo(0, 0);
  }
  // Open the selected movie; if needed switch to a city showing it.
  function detail(m) {
    setMovie(m);
    if (m.cities?.length && !m.cities.includes(city)) {
      setCity(m.cities[0]);
      localStorage.setItem("cs-city", JSON.stringify(m.cities[0]));
      setGenre("All");
      setQ("");
    }
    go("Details");
  }
  // Add or remove the movie ID in the wishlist.
  function toggle(id) {
    setWish(wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id]);
  }
  // Derive totals and discounts from the cart; never apply an ineligible code.
  const total = round(cart.reduce((a, b) => a + subtotal(b), 0));
  const eligible = eligibleCode(account, bookings);
  const applied = eligible && coupon === eligible ? coupon : "";
  const discount = round(
    cart.reduce((a, b) => a + lineDiscount(b, applied), 0),
  );
  const payable = round(total - discount);
  // Check the signed-in customer’s first/repeat booking eligibility.
  function applyCoupon() {
    const entered = couponInput.trim().toUpperCase();
    if (!account) {
      setCouponMessage("Sign in to check your offer eligibility.");
      return;
    }
    if (!["CINE20", "CINE10"].includes(entered)) {
      setCoupon("");
      setCouponMessage("Enter CINE20 or CINE10.");
      return;
    }
    if (entered !== eligible) {
      setCoupon("");
      setCouponMessage(
        entered === "CINE20"
          ? "CINE20 is available only on your first booking."
          : "CINE10 unlocks after your first booking.",
      );
      return;
    }
    setCoupon(entered);
    setCouponMessage("Coupon applied successfully.");
  }
  // Filter films by city and prioritize the native-language collection.
  const regional = movies
    .filter(
      (m) =>
        m.cities?.includes(city) ||
        (!m.cities && m.language === cityLanguage[city]),
    )
    .sort((a, b) => {
      const native = (m) =>
        original.find((o) => o.id === m.id)?.cities.includes(city) ? 1 : 0;
      return (
        native(b) - native(a) ||
        (city === "Mumbai" || city === "Delhi"
          ? Number(b.language === "Hindi") - Number(a.language === "Hindi")
          : 0)
      );
    });
  // Choose the original city hero, then cycle through the remaining films.
  const preferred =
    regional.find(
      (m) =>
        m.id ===
        {
          Hyderabad: 101,
          Bengaluru: 111,
          Chennai: 121,
          Mumbai: 131,
          Delhi: 131,
        }[city],
    ) || regional[0];
  const featuredPool = preferred
    ? [preferred, ...regional.filter((m) => m.id !== preferred.id)]
    : [];
  const heroIndex = heroSlide.index % Math.max(1, featuredPool.length);
  const featured = featuredPool[heroIndex];
  const previousFeatured =
    heroSlide.previous === null ? null : featuredPool[heroSlide.previous];
  // Wrap the index at either end and remember the outgoing slide/direction.
  function moveHero(direction) {
    setHeroSlide((s) => {
      const count = featuredPool.length;
      if (count < 2) return s;
      const index = s.index % count;
      return {
        index: (index + direction + count) % count,
        previous: index,
        direction,
      };
    });
  }
  React.useEffect(() => {
    setHeroSlide({ index: 0, previous: null, direction: 1 });
  }, [city]);
  React.useEffect(() => {
    if (page !== "Home" || heroPaused || featuredPool.length < 2) return;
    const timer = setTimeout(() => moveHero(1), 3000);
    return () => clearTimeout(timer);
  }, [page, city, heroPaused, featuredPool.length, heroIndex]);
  // Derive CSS transition direction from the latest navigation.
  const slideDirection =
    heroSlide.direction < 0 ? "slide-back" : "slide-forward";
  // Apply the genre, Junior NTR and search filters.
  const list = regional.filter(
    (m) =>
      (genre === "All" ||
        (genre === "Junior NTR" &&
          (m.ntr || m.cast?.includes("N. T. Rama Rao Jr."))) ||
        genre === m.genre) &&
      (m.name + " " + (m.cast || "")).toLowerCase().includes(q.toLowerCase()),
  );
  // Combine sample occupied seats with seats reserved locally for this show.
  const booked = [
    "A2",
    "B4",
    "C2",
    "D5",
    "F6",
    ...[...bookings, ...cart]
      .filter(
        (b) =>
          b.movie === movie.name &&
          (b.city || "Hyderabad") === city &&
          b.theatre === theatre &&
          b.time === time &&
          b.date === date,
      )
      .flatMap((b) => b.seats),
  ];
  // Add the booking selection to the cart, recording the price of each seat.
  function add() {
    setCart([
      ...cart,
      {
        id: Date.now(),
        movie: movie.name,
        price: movie.price,
        movieId: movie.id,
        city,
        theatre,
        date,
        time,
        seats,
        seatRates: Object.fromEntries(
          seats.map((s) => [s, seatPrice(s, movie.price)]),
        ),
        subtotal: round(
          seats.reduce((sum, s) => sum + seatPrice(s, movie.price), 0),
        ),
      },
    ]);
    go("Cart");
  }
  // Require a customer login, apply pricing and store the completed booking.
  function checkout() {
    if (!account) {
      setAfterLogin("Checkout");
      go("Login");
      setNote("Sign in or create an account to book your tickets.");
      return;
    }
    let items = cart.map((b, i) => ({
      ...priceBooking(b, applied),
      id: "CS" + Date.now() + i,
      customerId: account.id,
      customerName: account.name,
      customerEmail: account.email,
      bookedAt: new Date().toISOString(),
    }));
    setBookings([...bookings, ...items]);
    setLast(items);
    setCart([]);
    setCoupon("");
    setCouponInput("");
    setCouponMessage("");
    go("Confirmed");
  }
  // One form validates the password, then routes the account by its email.
  async function authenticate(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote("");
    const address = normalizeEmail(email);
    try {
      const isAdminAddress = [
        "admin@cineverse.com",
        "admin@cinespot.com",
        "admin@bookmyseat.com",
      ].includes(address);
      // Reserved admin addresses cannot be registered as customer accounts.
      if (isAdminAddress) {
        if (register) {
          setNote("This email belongs to an administrator. Please sign in.");
          return;
        }
        if (password !== "demo123") {
          setNote("Invalid admin email or password.");
          return;
        }
        setRole("Admin");
        setAccount(null);
        setPassword("");
        setShowPassword(false);
        setAfterLogin("Home");
        go("Admin");
        return;
      }
      let user = accounts.find((a) => a.email === address);
      if (register) {
        if (user) {
          setNote("An account already exists for this email. Please sign in.");
          return;
        }
        if (!name.trim()) {
          setNote("Enter your full name.");
          return;
        }
        const salt = newSalt();
        user = {
          id: "C" + Date.now(),
          name: name.trim(),
          email: address,
          salt,
          passwordHash: await hashPassword(password, salt),
          createdAt: new Date().toISOString(),
        };
        setAccounts([...accounts, user]);
      } else if (
        [
          "user@cineverse.com",
          "user@cinespot.com",
          "user@bookmyseat.com",
        ].includes(address) &&
        password === "demo123" &&
        !user
      ) {
        const salt = newSalt();
        user = {
          id: "C" + Date.now(),
          name: "CineVerse User",
          email: address,
          salt,
          passwordHash: await hashPassword(password, salt),
          createdAt: new Date().toISOString(),
        };
        setAccounts([...accounts, user]);
      } else if (
        !user ||
        (await hashPassword(password, user.salt)) !== user.passwordHash
      ) {
        setNote("Invalid email or password.");
        return;
      }
      setAccount({ id: user.id, name: user.name, email: user.email });
      setRole("Customer");
      setPassword("");
      setShowPassword(false);
      go(afterLogin === "Home" ? "Profile" : afterLogin);
      setAfterLogin("Home");
    } catch (err) {
      setNote("Unable to access your account. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  // Clear session/form state while retaining browser-saved bookings.
  function signOut() {
    setCoupon("");
    setCouponInput("");
    setCouponMessage("");
    setRole("Guest");
    setAccount(null);
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setAfterLogin("Home");
    go("Home");
  }
  // Select the current ticket, then wait for rendering before opening Print.
  function printTicket(id) {
    setPrintId(id);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  }
  // Only display bookings belonging to the signed-in customer.
  const myBookings = account
    ? bookings.filter((b) => b.customerId === account.id)
    : [];
  React.useEffect(() => {
    const reset = () => setPrintId(null);
    window.addEventListener("afterprint", reset);
    return () => window.removeEventListener("afterprint", reset);
  }, []);
  // Reusable movie card including poster, rating, price and wishlist action.
  function card(m) {
    return (
      <article className="movie" key={m.id}>
        <div className="poster-wrap" onClick={() => detail(m)}>
          <Art m={m} />
        </div>
        <button
          className={"heart " + (wish.includes(m.id) ? "liked" : "")}
          onClick={() => toggle(m.id)}
          aria-label="Toggle wishlist"
        >
          {wish.includes(m.id) ? "♥" : "♡"}
        </button>
        <div className="movie-body">
          <div className="rating">
            {m.rating ? "★ " + m.rating + "/10" : "POPULAR PICK"}{" "}
            <span>{money(m.price)} onwards</span>
          </div>
          <h3>{m.name}</h3>
          <p>
            {m.language} · {m.genre}
            <br />
            {m.cast}
          </p>
          <button className="primary full" onClick={() => detail(m)}>
            Book tickets
          </button>
        </div>
      </article>
    );
  }
  // Shared title and description for interior pages.
  const heading = (title, sub) => (
    <div className="page-title">
      <p className="eyebrow">CINEVERSE / {page.toUpperCase()}</p>
      <h1>{title}</h1>
      <p className="muted">{sub}</p>
    </div>
  );
  return (
    <>
      {/* Shared navigation: available on every page. */}
      <header>
        <div className="nav">
          <button className="brand" onClick={() => go("Home")}>
            <img className="logo" src="/favicon.svg" alt="" />
            Cine<span>Verse</span>
          </button>
          <nav>
            {["Home", "Movies", "Offers", "My Bookings"].map((p) => (
              <button
                key={p}
                className={page === p ? "active" : ""}
                onClick={() => go(p)}
              >
                {p}
              </button>
            ))}
          </nav>
          <div className="nav-right">
            <select
              aria-label="Choose your city"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                localStorage.setItem("cs-city", JSON.stringify(e.target.value));
                setGenre("All");
                setQ("");
                go("Home");
              }}
            >
              {["Hyderabad", "Bengaluru", "Chennai", "Mumbai", "Delhi"].map(
                (c) => (
                  <option key={c}>{c}</option>
                ),
              )}
            </select>
            <button aria-label="Wishlist" onClick={() => go("Wishlist")}>
              ♡ <small>{wish.length}</small>
            </button>
            <button aria-label="Cart" onClick={() => go("Cart")}>
              ▣ <small>{cart.length}</small>
            </button>
            <button
              className="primary account-name"
              title={role === "Customer" ? account?.name : undefined}
              onClick={() =>
                go(
                  role === "Admin"
                    ? "Admin"
                    : role === "Customer"
                      ? "Profile"
                      : "Login",
                )
              }
            >
              {role === "Guest"
                ? "Sign in"
                : role === "Admin"
                  ? "Admin"
                  : account?.name || "Account"}
            </button>
          </div>
        </div>
      </header>
      <main>
        {/* Home: city-specific movie carousel and curated catalogue. */}
        {page === "Home" && (
          <>
            <section className="hero">
              <div className="hero-text">
                <p className="eyebrow">
                  <span className="dot" /> {city.toUpperCase()} ·{" "}
                  {cityLanguage[city].toUpperCase()} CINEMA
                </p>
                <p className="feature-label">FEATURED MOVIE</p>
                <div className={"hero-copy-track " + slideDirection}>
                  {previousFeatured && previousFeatured.id !== featured?.id && (
                    <div
                      key={"copy-out-" + previousFeatured.id}
                      className="slide-out hero-copy-frame"
                      aria-hidden="true"
                    >
                      <h1>{previousFeatured.name}</h1>
                      <p className="featured-cast">{previousFeatured.cast}</p>
                      <p>
                        {previousFeatured.language} · {previousFeatured.genre} ·
                        Curated cinema collection
                      </p>
                    </div>
                  )}
                  <div
                    key={"copy-in-" + featured?.id}
                    className={
                      "hero-copy-frame " + (previousFeatured ? "slide-in" : "")
                    }
                  >
                    <h1>{featured?.name || "Explore cinema"}</h1>
                    <p className="featured-cast">{featured?.cast}</p>
                    <p>
                      {featured?.language} · {featured?.genre} · Curated cinema
                      collection
                    </p>
                  </div>
                </div>
                <button className="primary large" onClick={() => go("Movies")}>
                  Explore movies
                </button>
                <button
                  className="outline large"
                  onClick={() => featured && detail(featured)}
                  disabled={!featured}
                >
                  Book featured movie
                </button>
                <div className="hero-meta">
                  ✦ CURATED CINEMA &nbsp; · &nbsp; INSTANT BOOKING
                </div>
                {featuredPool.length > 1 && (
                  <div
                    className="hero-controls"
                    aria-label="Featured movie slideshow"
                  >
                    <button
                      className="outline"
                      aria-label="Previous featured movie"
                      onClick={() => moveHero(-1)}
                    >
                      ‹
                    </button>
                    <button
                      className="outline"
                      onClick={() => setHeroPaused((p) => !p)}
                    >
                      {heroPaused ? "Play" : "Pause"}
                    </button>
                    <button
                      className="outline"
                      aria-label="Next featured movie"
                      onClick={() => moveHero(1)}
                    >
                      ›
                    </button>
                    <span>
                      {(heroIndex % featuredPool.length) + 1} /{" "}
                      {featuredPool.length}
                    </span>
                  </div>
                )}
              </div>
              <div className={"hero-art " + slideDirection}>
                <div className="hero-poster-track">
                  {previousFeatured && previousFeatured.id !== featured?.id && (
                    <div
                      key={"poster-out-" + previousFeatured.id}
                      className="hero-poster-slide slide-out"
                      aria-hidden="true"
                    >
                      <Art m={previousFeatured} wide />
                    </div>
                  )}
                  {featured && (
                    <div
                      key={"poster-in-" + featured.id}
                      className={
                        "hero-poster-slide " +
                        (previousFeatured ? "slide-in" : "")
                      }
                    >
                      <Art m={featured} wide />
                    </div>
                  )}
                </div>
              </div>
            </section>
            <div className="section-head">
              <div>
                <p className="eyebrow">THE LINEUP</p>
                <h2>
                  Popular {cityLanguage[city]} movies & Junior NTR collection
                </h2>
                <p className="muted">
                  {regional.length} curated picks for {city}
                </p>
              </div>
              <button className="outline" onClick={() => go("Movies")}>
                View all movies
              </button>
            </div>
            <div className="filters">
              {[
                "All",
                "Junior NTR",
                ...new Set(regional.map((m) => m.genre)),
              ].map((g) => (
                <button
                  key={g}
                  className={genre === g ? "selected" : ""}
                  onClick={() => setGenre(g)}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="movie-grid">{list.map(card)}</div>
            <section className="promo">
              <div>
                <p className="eyebrow">MAKE IT A MOVIE NIGHT</p>
                <h2>More movies. More memories.</h2>
                <p>Discover our latest booking offers.</p>
              </div>
              <button className="primary" onClick={() => go("Offers")}>
                Explore offers
              </button>
            </section>
          </>
        )}
        {/* Movies: search and genre filters for the selected city. */}
        {page === "Movies" && (
          <>
            {heading(
              "Movies in " + city,
              "Explore popular regional and pan-India films in our catalogue.",
            )}
            <div className="filters">
              <input
                placeholder="Search movies…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              {[
                "All",
                "Junior NTR",
                ...new Set(regional.map((m) => m.genre)),
              ].map((g) => (
                <button
                  key={g}
                  className={genre === g ? "selected" : ""}
                  onClick={() => setGenre(g)}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="movie-grid">{list.map(card)}</div>
            {!list.length && <p>No matching movies.</p>}
          </>
        )}
        {/* Movie information and booking entry point. */}
        {page === "Details" && (
          <>
            <button className="outline" onClick={() => go("Movies")}>
              Back to movies
            </button>
            <section className="detail">
              <Art m={movie} />
              <div>
                <p className="eyebrow">NOW SHOWING</p>
                <h1>{movie.name}</h1>
                <p className="rating">
                  {movie.rating ? "★ " + movie.rating + "/10" : "POPULAR PICK"}
                </p>
                <p>
                  {movie.language} · {movie.genre} · 2D
                </p>
                <h2>
                  {money(movie.price)} <small>onwards</small>
                </h2>
                <p className="muted">
                  Starring {movie.cast || "Featured cast"} · Explore available
                  showtimes and choose your seats.
                </p>
                <button
                  className="primary large"
                  onClick={() => go("Showtimes")}
                >
                  Book tickets
                </button>
                <button
                  className="outline large"
                  onClick={() => toggle(movie.id)}
                >
                  {wish.includes(movie.id) ? "♥ Saved" : "♡ Wishlist"}
                </button>
              </div>
            </section>
          </>
        )}
        {/* Choose a theatre, day and illustrative showtime. */}
        {page === "Showtimes" && (
          <>
            {heading(movie.name, "Choose your cinema and showtime in " + city)}
            <div className="filters">
              {["Today", "Tomorrow", "Fri", "Sat", "Sun"].map((d) => (
                <button
                  key={d}
                  className={date === d ? "selected" : ""}
                  onClick={() => setDate(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="muted">
              {" "}
              {movieTheatres(movie, city, theatres).length} theatres available ·
              Sample showtimes, not live listings.
            </p>
            {!movieTheatres(movie, city, theatres).length && (
              <p>No theatres assigned for this film in {city}.</p>
            )}
            {movieTheatres(movie, city, theatres).map((t) => (
              <section className="panel show" key={t.id}>
                <h3>{t.name}</h3>
                <p className="muted">
                  {t.area} · {city}
                </p>
                <div className="filters">
                  {["10:30 AM", "2:00 PM", "6:30 PM", "10:00 PM"].map((h) => (
                    <button
                      key={h}
                      onClick={() => {
                        setTheatre(theatreLabel(t));
                        setTime(h);
                        setSeats([]);
                        go("Seats");
                      }}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
        {/* Interactive Silver/Gold seat selection and live pricing. */}
        {page === "Seats" && (
          <>
            {heading(
              "Choose your seats",
              movie.name + " · " + theatre + " · " + time,
            )}
            <section className="panel seat-panel">
              <div className="screen">SCREEN THIS WAY</div>
              <div className="seat-grid">
                {[
                  ["Silver", "ABCD"],
                  ["Gold", "EFGH"],
                ].map(([tier, rows]) => (
                  <section
                    className={"seat-tier " + tier.toLowerCase()}
                    key={tier}
                  >
                    <div className="tier-heading">
                      <strong>{tier}</strong>
                      <span>
                        {money(movie.price + (tier === "Gold" ? 50 : 0))} per
                        seat
                      </span>
                    </div>
                    {rows.split("").map((r) => (
                      <div className="seat-row" key={r}>
                        <span>{r}</span>
                        {Array.from({ length: 10 }, (_, i) => r + (i + 1)).map(
                          (s) => (
                            <button
                              key={s}
                              aria-label={
                                s +
                                " " +
                                tier +
                                " " +
                                money(seatPrice(s, movie.price))
                              }
                              disabled={booked.includes(s)}
                              className={seats.includes(s) ? "picked" : ""}
                              onClick={() =>
                                setSeats(
                                  seats.includes(s)
                                    ? seats.filter((x) => x !== s)
                                    : [...seats, s],
                                )
                              }
                            >
                              {s.slice(1)}
                            </button>
                          ),
                        )}
                      </div>
                    ))}
                  </section>
                ))}
              </div>
              <p className="muted">
                □ Available &nbsp; <span className="red">■ Selected</span>{" "}
                &nbsp; ▪ Booked
              </p>
              <div className="checkout-bar">
                <div>
                  {seats.join(", ") || "No seats selected"}
                  {seats.length > 0 && (
                    <p className="muted">
                      {seats.filter((s) => seatClass(s) === "Silver").length}{" "}
                      Silver ·{" "}
                      {seats.filter((s) => seatClass(s) === "Gold").length} Gold
                    </p>
                  )}
                  <h2>
                    {money(
                      seats.reduce(
                        (sum, s) => sum + seatPrice(s, movie.price),
                        0,
                      ),
                    )}
                  </h2>
                </div>
                <button
                  className="primary"
                  disabled={!seats.length}
                  onClick={add}
                >
                  Add to cart
                </button>
              </div>
            </section>
          </>
        )}
        {/* Saved movie IDs are resolved against the current catalogue. */}
        {page === "Wishlist" && (
          <>
            {heading("Your wishlist", "Movies you want to see.")}
            <div className="movie-grid">
              {movies.filter((m) => wish.includes(m.id)).map(card)}
            </div>
            {!wish.length && (
              <button className="outline" onClick={() => go("Movies")}>
                Discover movies
              </button>
            )}
          </>
        )}
        {/* Review reservations before checkout. */}
        {page === "Cart" && (
          <>
            {heading("Your cart", "Review your tickets before checkout.")}
            <div className="two-col">
              <div>
                {cart.map((b) => (
                  <div className="panel" key={b.id}>
                    <h3>{b.movie}</h3>
                    <p>
                      {b.theatre}
                      {b.city ? " · " + b.city : ""} · {b.date} · {b.time}
                    </p>
                    <p>Seats: {b.seats.join(", ")}</p>
                    {b.seatRates && (
                      <p className="muted">
                        Silver:{" "}
                        {b.seats
                          .filter((s) => seatClass(s) === "Silver")
                          .join(", ") || "—"}{" "}
                        · Gold:{" "}
                        {b.seats
                          .filter((s) => seatClass(s) === "Gold")
                          .join(", ") || "—"}
                      </p>
                    )}
                    <strong>{money(paid(b))}</strong>
                    <button
                      className="text-btn"
                      onClick={() => setCart(cart.filter((x) => x.id !== b.id))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {!cart.length && <p>Your cart is empty.</p>}
              </div>
              <div className="panel">
                <h2>Order summary</h2>
                <p>
                  Ticket subtotal <b>{money(total)}</b>
                </p>
                <h2>{money(total)}</h2>
                <button
                  className="primary full"
                  disabled={!cart.length}
                  onClick={() => go("Checkout")}
                >
                  Continue to checkout
                </button>
              </div>
            </div>
          </>
        )}
        {/* Simulated payment selection and offer redemption; no money collected. */}
        {page === "Checkout" && (
          <>
            {heading(
              "Checkout",
              "Choose a payment method. No money will be collected.",
            )}
            <div className="panel">
              <h2>Payment method</h2>
              {["UPI", "Credit / debit card", "Net banking", "Wallet"].map(
                (p) => (
                  <label className="payment" key={p}>
                    <input
                      type="radio"
                      checked={pay === p}
                      onChange={() => setPay(p)}
                    />
                    {p}
                  </label>
                ),
              )}
              <div className="coupon-box">
                <h2>Booking offers</h2>
                <div className="offer-choices">
                  {[
                    ["CINE20", "20% off your first booking"],
                    ["CINE10", "10% off every booking after your first"],
                  ].map(([code, desc]) => (
                    <button
                      key={code}
                      className={
                        "offer-choice " + (applied === code ? "applied" : "")
                      }
                      onClick={() => {
                        setCouponInput(code);
                        setCouponMessage("");
                      }}
                    >
                      <strong>{code}</strong>
                      <span>{desc}</span>
                      {account && eligible === code && <small>Eligible</small>}
                    </button>
                  ))}
                </div>
                {!account && (
                  <p className="muted">
                    Sign in to unlock your eligible coupon.
                  </p>
                )}
                <div className="coupon-entry">
                  <input
                    aria-label="Coupon code"
                    placeholder="Enter coupon code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button className="outline" onClick={applyCoupon}>
                    Apply
                  </button>
                </div>
                {couponMessage && (
                  <p role="status" className="muted">
                    {couponMessage}
                  </p>
                )}
                {applied && (
                  <button
                    className="text-btn"
                    onClick={() => {
                      setCoupon("");
                      setCouponInput("");
                      setCouponMessage("Coupon removed.");
                    }}
                  >
                    Remove coupon
                  </button>
                )}
              </div>
              <div className="price-summary">
                <p>
                  Ticket subtotal <strong>{money(total)}</strong>
                </p>
                <p>
                  Discount {applied && "(" + applied + ")"}{" "}
                  <strong>−{money(discount)}</strong>
                </p>
                <div className="checkout-bar">
                  <h2>Total payable</h2>
                  <h2>{money(payable)}</h2>
                </div>
              </div>
              <button
                className="primary"
                disabled={!cart.length}
                onClick={() => {
                  if (!account) {
                    setAfterLogin("Checkout");
                    go("Login");
                    setNote(
                      "Sign in or create an account to redeem your offer.",
                    );
                  } else checkout();
                }}
              >
                {account ? "Confirm booking" : "Sign in to continue"}
              </button>
            </div>
          </>
        )}
        {/* Printable QR tickets and booking history. */}
        {(page === "Confirmed" || page === "My Bookings") && (
          <>
            {heading(
              page === "Confirmed" ? "Booking confirmed!" : "My bookings",
              page === "Confirmed"
                ? "Your tickets are ready."
                : "Your cinema tickets and history.",
            )}
            <div className="ticket-list">
              {(page === "Confirmed" ? last || [] : myBookings).map((b) => (
                <section
                  className={
                    "ticket" + (printId === b.id ? " print-selected" : "")
                  }
                  key={b.id}
                >
                  <div>
                    <p className="eyebrow">CINEVERSE E-TICKET</p>
                    <h2>{b.movie}</h2>
                    <p>
                      {b.theatre}
                      {b.city ? " · " + b.city : ""} · {b.date} · {b.time}
                    </p>
                    <p>Seats: {b.seats.join(", ")}</p>
                    {b.seatRates && (
                      <p className="muted">
                        Silver:{" "}
                        {b.seats
                          .filter((s) => seatClass(s) === "Silver")
                          .join(", ") || "—"}{" "}
                        · Gold:{" "}
                        {b.seats
                          .filter((s) => seatClass(s) === "Gold")
                          .join(", ") || "—"}
                      </p>
                    )}
                    {b.customerName && <p>Booked by: {b.customerName}</p>}
                    {b.discount > 0 && (
                      <p className="muted">
                        Subtotal: {money(subtotal(b))} · {b.coupon}: −
                        {money(b.discount)}
                      </p>
                    )}
                    <strong>{money(paid(b))}</strong>
                  </div>
                  <div className="ticket-side">
                    <span>✓</span>
                    <strong>{b.id}</strong>
                    <small>BOOKING ID</small>
                    <TicketQR id={b.id} />
                    <button
                      className="outline"
                      onClick={() => printTicket(b.id)}
                    >
                      Print ticket
                    </button>
                  </div>
                </section>
              ))}
            </div>
            {page === "My Bookings" && !account && (
              <>
                <p>Sign in to view your tickets.</p>
                <button
                  className="primary"
                  onClick={() => {
                    setAfterLogin("My Bookings");
                    go("Login");
                  }}
                >
                  Sign in
                </button>
              </>
            )}
            {page === "My Bookings" && account && !myBookings.length && (
              <p>No bookings yet.</p>
            )}
            <button className="outline" onClick={() => go("Movies")}>
              Browse films
            </button>
          </>
        )}
        {/* Available discount offers. */}
        {page === "Offers" && (
          <>
            {heading("Cinema offers", "Enjoy more for less.")}
            <div className="offer-page">
              {[
                ["CINE20", "20% OFF", "Your first booking"],
                ["CINE10", "10% OFF", "Every booking after your first"],
              ].map(([code, rate, desc]) => (
                <div className="panel offer-card" key={code}>
                  <p className="eyebrow">{code}</p>
                  <h2>{rate}</h2>
                  <p>{desc}</p>
                  {account && eligible === code && (
                    <p className="muted">Available for your account</p>
                  )}
                  <button className="primary" onClick={() => go("Movies")}>
                    Browse movies
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        {/* Login owns the presentation; App handles registration and authentication. */}
        {page === "Login" && (
          <Login
            poster={ntr.find((movie) => movie.id === 215)}
            register={register}
            setRegister={setRegister}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            note={note}
            setNote={setNote}
            name={name}
            setName={setName}
            busy={busy}
            authenticate={authenticate}
          />
        )}
        {/* Customer account profile and sign out. */}
        {page === "Profile" && (
          <>
            {heading("Your profile", account?.name || email)}
            <button className="outline" onClick={signOut}>
              Sign out
            </button>
          </>
        )}
        {/* Admin tools are shown only when the simulated admin session is active. */}
        {page === "Admin" && role === "Admin" && (
          <Admin
            movies={movies}
            setMovies={(next) => {
              setMovies(next);
              const ids = new Set(next.map((m) => m.id));
              setCart(cart.filter((b) => ids.has(b.movieId)));
              setWish(wish.filter((id) => ids.has(id)));
            }}
            theatres={theatres}
            setTheatres={setTheatres}
            bookings={bookings}
            accounts={accounts}
            city={city}
            onSignOut={signOut}
          />
        )}
      </main>
      {/* Brand tagline, technology stack and creator credit. */}
      <footer>
        <div>
          <b>
            Cine<span>Verse</span>
          </b>
          <p>Your Gateway to Cinema.</p>
        </div>
        <div className="footer-credit">
          <p>Built with HTML, CSS, JavaScript and React</p>
          <p className="creator-credit">
            <span className="creator-logo" aria-hidden="true">
              SV
            </span>{" "}
            Made by <strong>@Shivarathri Vamshi</strong>
          </p>
        </div>
      </footer>
    </>
  );
}
