import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="splash">
      <h1 className="splash-title">🎭 Vibe Check</h1>
      <button
        className="splash-btn"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Start
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
