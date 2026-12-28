import { links } from '../content/site';
import { track } from '../lib/track';
import posts from 'virtual:writing';

const BASE = import.meta.env.BASE_URL;

export default function Header({ over }) {
  return (
    <header className={over ? 'top over' : 'top'}>
      <div className="bar-top">
        <a className="home" href={BASE}>Ishaan Agarwal</a>
        <nav aria-label="Main">
          <a href={`${BASE}#work`}>Work</a>
          <a href={`${BASE}#research`}>Research</a>
          <a href={`${BASE}#projects`}>Projects</a>
          {posts.length > 0 && <a href={`${BASE}#writing`}>Writing</a>}
          <a href={links.resume} target="_blank" rel="noreferrer" onClick={() => track('resume-open')}>Resume</a>
        </nav>
      </div>
    </header>
  );
}
