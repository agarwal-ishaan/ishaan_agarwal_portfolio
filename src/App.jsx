import { useEffect } from 'react';
import posts from 'virtual:writing';
import Header from './components/Header';
import Home from './components/Home';
import Article from './components/Article';
import Contact from './components/Contact';

const BASE = import.meta.env.BASE_URL;

export default function App() {
  const path = window.location.pathname.slice(BASE.length);
  const slug = path.match(/^writing\/([^/]+)\/?$/)?.[1];

  // The page is drawn after the browser has looked for the #section, so jump there now
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header over={!slug} />
      <main id="main">
        {slug ? <Article post={posts.find((p) => p.slug === slug)} /> : <Home posts={posts} />}
      </main>
      <Contact />
    </>
  );
}
