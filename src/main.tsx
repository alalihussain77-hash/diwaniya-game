import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './referee.css';

const root = createRoot(document.getElementById('root')!);
const params = new URLSearchParams(location.search);
const challenge = params.has('hakam') || location.hash.startsWith('#hakam');
const entry = challenge ? import('./Referee') : import('./App');
entry.then(({default: Screen}) => root.render(<StrictMode><Screen /></StrictMode>));
