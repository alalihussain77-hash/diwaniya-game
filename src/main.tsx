import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './referee.css';
import './Theme';
import './turquoise.css';

const root = createRoot(document.getElementById('root')!);
const params = new URLSearchParams(location.search);
// The referee opens the QR link directly. Keep in-progress standalone rooms resumable.
const refereeLink = new URLSearchParams(location.hash.slice(1));
const challenge = (params.has('hakam') || refereeLink.has('hakam')) &&
  (refereeLink.has('room') || !!localStorage.getItem('arena-session-v2'));
const entry = challenge ? import('./Referee') : import('./App');
entry.then(({default: Screen}) => root.render(<StrictMode><Screen /></StrictMode>));
