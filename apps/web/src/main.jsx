import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './app/App.jsx';
import './styles.css';
import './shared/components/navigation-drawer.css';
import './shared/components/InstrumentDetails.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter><App /></BrowserRouter>,
);
