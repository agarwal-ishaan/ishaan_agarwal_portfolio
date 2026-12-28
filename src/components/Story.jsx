import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { chapters, opening } from '../content/chapters';
import { links } from '../content/site';
import { greeting } from '../lib/greeting';
import { match } from '../lib/match';
import { startPoints } from '../lib/points';
import { track, trackOnLoad } from '../lib/track';

const ids = chapters.map((c) => c.id);
const byId = Object.fromEntries(chapters.map((c) => [c.id, c]));
const ideas = ['AI agents', 'Fast LLM systems', 'Data and search', 'Research'];
const hello = greeting(window.location.search);
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const list = (words) => new Intl.ListFormat('en').format(words);

export default function Story() {
  const [text, setText] = useState('');
  const [order, setOrder] = useState(ids);
  const [found, setFound] = useState(null);
  const [plain, setPlain] = useState(false);
  const root = useRef(null), stage = useRef(null), canvas = useRef(null), orderNow = useRef(ids);

  useEffect(() => {
    let stop, gone = false;
    const scenes = () => [...root.current.querySelectorAll('.scene')].map((el, i) => {
      const id = i ? orderNow.current[i - 1] : 'name';
      return { shape: id, colors: i ? byId[id].colors : opening, top: el.offsetTop + root.current.offsetTop };
    });
    // The name is drawn from the real typeface, so wait for it, but not for long
    const font = document.fonts?.load('800 200px "Bricolage Grotesque"') ?? Promise.resolve();
    Promise.race([font, new Promise((r) => setTimeout(r, 1500))]).catch(() => {}).then(() => {
      if (gone) return;
      stop = startPoints(canvas.current, stage.current, scenes, { greeting: hello });
      if (!stop) setPlain(true);
    });
    return () => { gone = true; stop?.(); };
  }, []);

  // A link made for a company says which one when it is opened
  useEffect(() => (hello ? trackOnLoad(hello.toLowerCase().replaceAll(' ', '-')) : undefined), []);

  const ask = (value) => {
    const result = value.trim() ? match(value, ids) : { found: null, order: ids };
    flushSync(() => { setText(value); setFound(result.found); setOrder(result.order); });
    orderNow.current = result.order;
    track('hiring-for');
    // Nothing matched: the usual order, which starts with PromptDriven
    if (result.found) root.current.querySelectorAll('.scene')[1].scrollIntoView();
  };

  return (
    <div className={`story${plain ? ' plain' : ''}`} ref={root}>
      <div className="stage" ref={stage} aria-hidden="true"><canvas ref={canvas} /></div>

      <section className="scene opening">
        <h1>Ishaan Agarwal</h1>
        <div className="intro">
          <div>
            <p className="lead">{hello && (plain || still) && `${hello}. `}I'm an AI engineer. I build LLM agents and the backend systems that run them.</p>
            <div className="actions">
              <a className="button" href={links.resume} download="Ishaan_Agarwal_Resume.pdf" onClick={() => track('resume-download')}>Download resume</a>
              <a className="button quiet" href={`mailto:${links.email}`} onClick={() => track('click-email')}>Email me</a>
            </div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label htmlFor="role">What are you hiring for?</label>
            <div className="box">
              <input id="role" type="text" value={text} autoComplete="off" placeholder="Paste a job description" onChange={(e) => setText(e.target.value)} />
              <button type="submit" className="button">Show me</button>
            </div>
            <div className="ideas">{ideas.map((idea) => <button key={idea} type="button" onClick={() => ask(idea)}>{idea}</button>)}</div>
            <p role="status">{found && !found.length ? 'Starting with my latest work, at PromptDriven.' : 'You see the closest work first. Nothing you type leaves your browser.'}</p>
          </form>
        </div>
      </section>

      <div id="work">
        {order.map((id, place) => {
          const c = byId[id];
          return (
            <section key={id} id={id} className="scene">
              <div className="words">
                {place === 0 && found?.length > 0 && <p className="why">Closest to {list(found)}</p>}
                <h2>{c.name}</h2>
                <p className="lead">{c.line}</p>
                {c.stats.length > 0 && <dl>{c.stats.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>}
                <p className="foot">
                  <span>{c.from}</span>
                  {c.links.map(([label, href]) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`${label}, ${c.name}`} onClick={() => track(`${label.toLowerCase().replaceAll(' ', '-')}-${id}`)}>{label}</a>
                  ))}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
