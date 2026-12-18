export function PortalRings() {
  return (
    <div className="portal-rings" aria-hidden="true">
      <svg viewBox="0 0 600 600" className="portal-svg">
        <circle cx="300" cy="300" r="270" className="ring-outer" />
        <circle cx="300" cy="300" r="215" className="ring-mid" />
        <circle cx="300" cy="300" r="155" className="ring-inner" />
      </svg>
    </div>
  );
}
