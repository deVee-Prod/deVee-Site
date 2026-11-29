import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css'; //

const queryClient = new QueryClient();

const mount = () => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </React.StrictMode>
  );
};

/*
 * Let the static hero shell (see index.html) paint before React's heavy first render
 * blocks the main thread — otherwise the browser can postpone painting the LCP image.
 * IMPORTANT: Pick the actually visible hero image for the current viewport so desktop
 * never stalls waiting for the display:none mobile portrait to decode!
 */
const isDesktop = window.innerWidth >= 768;
const shellImg = document.querySelector<HTMLImageElement>(
  isDesktop ? '#shell .hero-desktop-stage img' : '#shell img'
);
if (shellImg) {
  let started = false;
  const start = () => { if (!started) { started = true; mount(); } };
  const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(start, 0)));
  (shellImg.decode ? shellImg.decode() : Promise.resolve()).then(afterPaint, afterPaint);
  setTimeout(start, 700); // fast safety net
} else {
  mount();
}

/* Remove the static first-paint shell (see index.html) once React has painted the visible hero. */
const shell = document.getElementById('shell');
if (shell) {
  let removed = false;
  const removeShell = () => {
    if (removed) return;
    removed = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      shell.style.visibility = 'hidden';
      shell.remove();
    }));
  };
  const check = () => {
    if (removed) return;
    const img = document.querySelector<HTMLImageElement>(
      isDesktop ? '#root .hero-desktop-stage img' : '#root section img[fetchpriority="high"]'
    );
    if (img && img.complete && img.naturalWidth > 0) removeShell();
    else setTimeout(check, 40);
  };
  setTimeout(check, 0);
  setTimeout(removeShell, 1500); // fast safety net
}
