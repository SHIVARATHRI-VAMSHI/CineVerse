# Current login behaviour

This edition uses one sign-in page. Enter admin@cineverse.com and the existing
password demo123 to open the admin dashboard. Registered customers use their
own email and password to open their profile. Checkout sign-in returns to checkout.
See LOGIN_UPDATE.md for this change. Earlier version notes below describe the previous release.

# CineVerse — Your Gateway to Cinema
**Version 9.0 | Frontend movie ticket booking project | Shivarathri Vamshi**

CineVerse is a responsive movie-booking website built using HTML, CSS, JavaScript and React.
The Midnight Black & Red theme, original catalogue, real movie poster assets, three-second
sliding carousel, admin portal, coupons and printable tickets are retained from the final website.
This final source edition separates reusable components and storage into dedicated files, and explains the logic through comments for project evaluation.

## 1. Run locally with VS Code (Windows)
1. Download and fully extract the ZIP using **Extract All**.
2. In VS Code, choose **File > Open Folder**. Select the extracted folder that directly contains
   `package.json`, `package-lock.json`, `index.html`, `src`, and `public`.
3. Install Node.js 22.12 or newer (Node.js 24 LTS recommended) from https://nodejs.org/.
4. Open **Terminal > New Terminal**. Confirm that the terminal is in the right folder:
   ```powershell
   dir
   ```
   You should see `package.json` and `package-lock.json`. If not, open the correct folder in VS Code.
5. Install dependencies, then start the dev server:
   ```powershell
   npm ci
   npm run dev
   ```
6. Open the URL printed in the terminal, normally **http://localhost:5173**.
   Keep the terminal running. To stop the server, press Ctrl+C.

Do not double-click index.html or use the VS Code Live Server extension to open the JSX source.
Vite compiles React JSX and provides a local server. An internet connection is needed for the
first npm dependency installation. Once installed, the included poster images and app work locally.
The ZIP also includes a prebuilt `dist/` folder. If Python 3 is installed, you can preview that folder
without npm by running `python -m http.server 8080 --directory dist` and opening http://localhost:8080.

## 2. Folder structure
```text
CineVerse/
├── index.html                # HTML shell, browser title, favicon and React mount point
├── package.json              # npm scripts and dependencies
├── package-lock.json         # Exact resolved versions for reproducible installation
├── vercel.json               # Vite deployment configuration (build/output directory)
├── README.md                 # Setup, usage and deployment instructions
├── CODE_GUIDE.md              # Detailed code walkthrough for project review
├── .gitignore                # Exclude generated dependencies/build files from Git
├── src/
│   ├── main.jsx              # Mounts React into the HTML root
│   ├── App.jsx               # Root component and main booking pages
│   ├── style.css             # Theme, layout, animation, mobile and print CSS
│   ├── components/
│   │   ├── Art.jsx           # Reusable movie poster with fallback
│   │   ├── Login.jsx         # Customer/admin login and registration form
│   │   ├── Admin.jsx         # Movie/theatre CRUD, customers and bookings
│   │   └── TicketQR.jsx      # SVG QR code display
│   ├── data/
│   │   ├── catalog.js        # Original movie data
│   │   ├── ntrCatalog.js     # Junior NTR collection
│   │   └── theatres.js       # Theatre data and assignment functions
│   └── utils/
│       ├── storage.js        # Browser persistence and tab synchronization
│       ├── accounts.js       # Email, salt and password hashing helpers
│       ├── pricing.js        # Seat types, prices and discount helpers
│       └── ticketQr.js       # QR matrix generation
├── public/
│   ├── favicon.svg           # CineVerse browser favicon and header logo
│   └── posters/              # All 55 local movie poster images
└── dist/                     # Ready-built production website
```

## 3. Features
- Five selectable cities: Hyderabad, Bengaluru, Chennai, Mumbai and Delhi.
- Local/regional movie catalogues plus the shared Junior NTR collection.
- Carousel moves every 3 seconds, with previous, next and play/pause controls.
- Movie search, genre filter, wishlist and shopping cart.
- Separate User Login and Admin Login tabs, customer registration, password visibility toggle and booking history. The header displays the registered customer name.
- Silver base-priced seats and Gold seats at INR 50 more per seat.
- CINE20 gives 20% off the first booking; CINE10 gives 10% off subsequent bookings.
- Printable booking confirmations with generated QR codes.
- Admin can add/edit/delete movies, upload posters, manage theatres and view accounts/bookings.
- Login features the Aravinda Sametha poster; footer includes creator credit.

## 4. Admin and customer login
Admin email: `admin@cineverse.com`
Password: `demo123`
Legacy admin email aliases are retained in this frontend version.

Customers can register a new account through the sign-in page, or use the sample account
`user@cineverse.com` / `demo123`.

## 5. Update the existing GitHub repository (Windows)

Your existing repository is https://github.com/SHIVARATHRI-VAMSHI/CineVerse.
The ZIP is source code, not a Git repository; it intentionally excludes .git and node_modules.

1. If you already have the CineVerse Git checkout, open that folder in VS Code.
2. Extract this ZIP into a different temporary folder, then copy its index.html, src, public,
   package.json, package-lock.json, vercel.json, .gitignore, README.md and CODE_GUIDE.md
   into the existing checkout, replacing matching files. Do not replace the existing .git folder.
3. Open a terminal in the existing checkout and verify the repository and changes:
   ```powershell
   git remote -v
   git status
   npm ci
   npm run build
   ```
4. Commit and push the updated source:
   ```powershell
   git add .
   git commit -m "Finalize CineVerse v9 with separate logins and poster upload"
   git push
   ```
If you do not have an existing checkout, first clone the repository with:
   ```powershell
   git clone https://github.com/SHIVARATHRI-VAMSHI/CineVerse.git
   ```
Then apply the same copy-and-update steps inside the cloned folder.
Do not run git init again or force-push. Git ignores node_modules and dist.

## 6. Vercel deployment
1. Create a GitHub repository and upload the extracted project files (not the ZIP itself).
   The repository root must directly contain package.json, index.html, src and public.
2. Import that repository into Vercel as a Vite project.
3. If needed, configure the framework as Vite, build command as `npm run build` and output
   directory as `dist`. These values are already in vercel.json.
4. Use Node.js 22.12+ and install dependencies with the lockfile.
5. Deploy, then open the generated Vercel URL.

The favicon is included at public/favicon.svg; index.html references /favicon.svg, and Vite copies
it to dist/favicon.svg. It will appear in the browser tab after deployment (browser caching may
require a hard refresh). No secret keys or environment variables are required.

## 7. Production build
```powershell
npm run build
npm run preview
```
Vite creates dist; preview is normally at http://localhost:4173.
The source is the editable version, and dist is the generated output. Rebuild after source edits.

## 8. Project limitations
This is an educational frontend-only project, not a real booking/payment service. Sample
showtimes, prices, seats and ratings are not live theatre availability. No funds are charged.
Accounts, bookings, admin edits and uploads exist in browser localStorage only; localhost and
Vercel use separate storage, and hosting does not provide a shared database. Admin credentials
are intentionally client-side and not suitable for production authentication. Never use real
passwords or sensitive personal information. Movie poster rights belong to their respective
owners; the catalogue contains source references for educational attribution. Obtain appropriate
rights before commercial redistribution.

## 9. Version 9.0 update
Choose **User Login** or **Admin Login** on the sign-in page. The customer tab supports
registration; admin credentials work only on the admin tab. The header displays the
customer's registered name, or Admin for an administrator. Admin → Movies → Add movie
supports direct poster upload from the device with image preview before saving.
The saved catalogue is shared between accounts and browser tabs on the same origin/profile.
It does not synchronize across devices or different browsers without shared backend storage.
