import React from "react";

// A V whose arms are thrown up around a small zero: someone celebrating, and the zero from Re:Zero.
const Logo = () => (
  <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M33 8 H47 L31 44 H17 Z" className="logo-back" />
    <path d="M1 8 H15 L31 44 H17 Z" fill="currentColor" />
    <circle className="logo-zero" cx="24" cy="9" r="4.6" fill="none" stroke="currentColor" strokeWidth="3.6" />
  </svg>
);

export default Logo;
