/** Shared sign-in form. App identifies the account role after validating credentials. */
import React from "react";
import Art from "./Art.jsx";

export default function Login({
  poster,
  register,
  setRegister,
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  note,
  setNote,
  name,
  setName,
  busy,
  authenticate,
}) {
  return (
    <div className="login">
      <div className="login-art">
        <Art m={poster} wide />
      </div>
      <form className="panel" onSubmit={authenticate}>
        <p className="eyebrow">WELCOME TO CINEVERSE</p>
        <h1>{register ? "Create account" : "Sign in"}</h1>
        <p className="muted">Sign in to your CineVerse account.</p>
        {note && (
          <p role="alert" className="auth-note">
            {note}
          </p>
        )}
        {register && (
          <label>
            Full name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Your full name"
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
        </label>
        {/* Password stays hidden by default; the eye button changes only input visibility. */}
        <label htmlFor="account-password">Password</label>
        <div className="password-wrap">
          <input
            id="account-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength="4"
            autoComplete={register ? "new-password" : "current-password"}
            placeholder="Enter password"
          />
          <button
            type="button"
            className="password-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
              <circle cx="12" cy="12" r="2.5" />
              {showPassword && <path d="m3 3 18 18" />}
            </svg>
          </button>
        </div>
        <button className="primary full" disabled={busy}>
          {busy ? "Please wait…" : register ? "Register" : "Sign in"}
        </button>
        {(
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setRegister(!register);
              setShowPassword(false);
              setPassword("");
              setNote("");
            }}
          >
            {register ? "Sign in instead" : "Create an account"}
          </button>
        )}
      </form>
    </div>
  );
}
