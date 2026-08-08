import React from "react";

export default function Footer() {
  return (
    <footer className="f-info">
      <div className="f-info-socials mb-2">
        <i className="fa-brands fa-square-facebook"></i>
        <i className="fa-brands fa-square-instagram"></i>
        <i className="fa-brands fa-linkedin"></i>
      </div>
      <div className="f-info-brand fw-bold mb-1">&copy; Wanderlust Private Limited</div>
      <div className="f-info-links">
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>
  );
}
