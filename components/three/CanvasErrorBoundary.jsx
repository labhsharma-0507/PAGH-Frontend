import React from 'react';

/**
 * Catches WebGL / R3F runtime crashes and falls back gracefully to the CSS 3D experience.
 */
export class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(err) {
    console.warn('[AAROH 3D] Falling back to CSS 3D view:', err?.message || err);
  }

  render() {
    if (this.state.hasError) return this.props.fallback || null;
    return this.props.children;
  }
}
