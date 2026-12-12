# CineVerse — Code walkthrough

## Read in this order
1. **index.html** is the initial document. The head sets the title, viewport and favicon. The
   body has a root element and loads the Vite entry point.
2. **src/main.jsx** imports React and App, then renders App into the root.
3. **src/App.jsx** imports the movie/theatre data, helper functions, styles and reusable components.
   The main state controls which page appears, which city is selected, and the booking journey.
4. **src/data/** defines the seed data. All poster paths begin with /posters/; Vite serves these
   from public. IDs uniquely identify films and cinemas, and are used to connect bookings.
5. **src/utils/** contains pure pricing functions, account hashing helpers and QR generation.
6. **src/components/Admin.jsx** receives state and setter functions from App. Edits the movie and
   theatre catalogue; the booking and account views are read-only summaries.
7. **src/style.css** defines the design tokens, navigation, grid, responsive layouts, seat states,
   slide animations, admin styles and print rules.

## How the main booking works
Home or Movies → Details → Showtimes → Seats → Cart → Checkout → Confirmed → My Bookings.

- Navigation uses React state and conditional rendering, not separate HTML pages.
- The selected city filters the movie list. The homepage preferred title starts the carousel.
  A timeout advances it every 3000 ms; the previous and current slides move in opposite
  directions using CSS keyframes. The timeout is cleaned up on changes, and reduced-motion
  users start paused.
- A movie card sends the selected movie to Details. Showtimes sets theatre/date/time.
- Seats A–D are Silver; E–H are Gold. Each selected seat is priced by pricing.js. Bookings
  and existing cart reservations determine which seats are unavailable in the sample show.
- The cart stores film, cinema, date, showtime, seats and unit prices.
- Checkout requires an account. A coupon is accepted only if it matches eligibility; discounts
  are applied to the stored subtotal, and the resulting booking is persisted.
- TicketQR receives the booking ID and renders the locally generated QR matrix as SVG.
  The historical QR payload prefix is retained for compatibility. Printing uses print CSS.

## Separate login and storage components
- Login.jsx renders separate User Login and Admin Login tabs. It receives the form state and
  event handlers as props, so App remains responsible for authentication and page navigation.
- App checks the selected role before checking credentials. Admin addresses are not accepted
  through customer registration. Successful customer login displays the registered name in the header.
- Art.jsx is reused for the movie grid, carousel and login art. The fallback is displayed if a
  poster fails to load.
- storage.js contains the custom useStore hook. It stores JSON locally and listens for storage
  events from other tabs. This preserves same-browser movie edits without server-side storage.
- Admin.jsx uses a file input and Canvas to resize and encode selected image files. Saving
  the movie stores the poster data URL in localStorage. Users on the same origin and browser
  can see it; other browsers and devices require shared backend storage.

## React concepts demonstrated
- Functional components and JSX: App, Admin, Art, TicketQR.
- Props: pass catalogue, bookings and callbacks to Admin; movie object to Art.
- useState: navigation, form, seat, cart and carousel state.
- useEffect: localStorage syncing, timed carousel and print cleanup.
- Lists and keys: movie cards, cinemas, seats, bookings.
- Conditional rendering: selected page, authentication state and admin tab.
- Controlled forms: value/onChange for login, filters, coupons and movie editing.

## JavaScript concepts demonstrated
- Arrays: map, filter, find, some, reduce, flatMap.
- Object spread, optional chaining, nullish coalescing and destructuring.
- Modules: import/export.
- Events, async/await, Web Crypto API and localStorage.
- CSS transitions, keyframe animations, responsive grid and flexbox.

## JSON configuration
JSON does not support comments, so this section explains those files instead.
- package.json: metadata, npm scripts, react/react-dom and Vite dependency versions.
- package-lock.json: npm-generated exact dependency tree and integrity checks; do not edit by hand.
- vercel.json: Vite framework, build command and output directory for deployment.

## Review checklist
- Open the homepage and change cities.
- Pause the carousel, try both arrows, then resume.
- Search and filter movies, save a wishlist item.
- Register a sample customer account, book Silver and Gold tickets.
- Apply CINE20 to the first order and CINE10 to a repeat order.
- Open My Bookings and print a ticket; verify the QR appears.
- Sign out and log into the admin; inspect Movies, Theatres, Bookings and Accounts.
- Check the favicon and mobile layout.

## Data model (localStorage)
Movies: ID, name, poster, genre, language, cast, rating, price, supported cities, optional theatre IDs.
Theatres: ID, name, city, area.
Customers: ID, name, normalized email, password salt/hash, timestamp.
Bookings: ID, customer ID, movie ID/name, city, theatre, date, time, seat list, subtotal,
discount, coupon, total and timestamp. Existing keys beginning cs- are intentionally preserved
so existing data remains compatible on the same browser origin.
