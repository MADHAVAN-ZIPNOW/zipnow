import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';
import './styles.css';
import { Layout } from './Layout';
import { Home } from './pages/Home';
import { Ai } from './pages/Ai';
import { Space } from './pages/Space';
import { Quantum } from './pages/Quantum';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { NotFound } from './pages/NotFound';

const routes: Record<string, ComponentType> = { '': Home, index: Home, ai: Ai, space: Space, quantum: Quantum, about: About, contact: Contact };
const name = location.pathname.replace(/^\/|\.html$|\/$/g, '');
const Page = routes[name] ?? NotFound;

createRoot(document.getElementById('root')!).render(<Layout current={name}><Page /></Layout>);
