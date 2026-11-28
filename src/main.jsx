import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/dm-sans/latin-800.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import React from 'react';
import {createRoot} from 'react-dom/client';
import {SiteRouter} from './site-pages.jsx';
import './ui/tokens.css';
import './ui/system.css';

createRoot(document.getElementById('root')).render(<SiteRouter/>);
