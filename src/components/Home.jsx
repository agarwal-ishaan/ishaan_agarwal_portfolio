import Story from './Story';
import portrait from '../assets/profile_new.jpg';
import { projects, skills } from '../content/site';
import { formatDate } from '../lib/date';
import { track } from '../lib/track';

const BASE = import.meta.env.BASE_URL;

const Out = ({ href, event, children, ...rest }) => (
  <a href={href} target="_blank" rel="noreferrer" onClick={() => track(event)} {...rest}>{children}</a>
);

export default function Home({ posts }) {
  return (
    <>
    <Story />
    <div className="tiles">
      <section id="projects" className={`tile projects${posts.length ? '' : ' alone'}`}>
        <h2>More projects</h2>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>
              <h3>{p.name}</h3>
              <p>{p.text}</p>
              {p.links.length > 0 && (
                <p className="more">
                  {p.links.map(([label, href]) => (
                    <Out key={label} href={href} event={`${label.toLowerCase()}-${p.id}`} aria-label={`${label} for ${p.name}`}>{label}</Out>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {posts.length > 0 && (
        <section id="writing" className="tile writing">
          <h2>Writing</h2>
          <ul>
            {posts.map((p) => (
              <li key={p.slug}>
                <h3><a href={`${BASE}writing/${p.slug}/`}>{p.title}</a></h3>
                {p.draft ? <span className="draft">Draft</span> : p.date && <p className="where">{formatDate(p.date)}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="tile me"><img src={portrait} alt="Ishaan Agarwal in a navy suit beside a mountain river" width="550" height="977" loading="lazy" /></div>
      <section id="background" className="tile school">
        <h2>Education</h2>
        <dl>
          <div><dt>Cornell University</dt><dd>Master's in applied statistics, 2026. GPA 3.87.</dd></div>
          <div><dt>Manipal Institute of Technology</dt><dd>B.Tech in electronics and communication, 2023.</dd></div>
        </dl>
      </section>
      <section className="tile skills">
        <h2>What I work with</h2>
        <dl>
          {skills.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        </dl>
      </section>
    </div>
    </>
  );
}
