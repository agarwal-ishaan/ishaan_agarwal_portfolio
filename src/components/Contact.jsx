import { links } from '../content/site';
import { track } from '../lib/track';

export default function Contact() {
  return (
    <footer id="contact">
      <div className="tile">
        <h2>I'm looking for my next team</h2>
        <p className="lead">AI engineer, applied AI and forward deployed engineer roles.</p>
        <p><a className="email" href={`mailto:${links.email}`} onClick={() => track('click-email')}>{links.email}</a></p>
        <p className="profiles">
          <a href={links.linkedin} target="_blank" rel="noreferrer" onClick={() => track('click-linkedin')}>LinkedIn</a>
          <a href={links.github} target="_blank" rel="noreferrer" onClick={() => track('click-github')}>GitHub</a>
          <a href={links.resume} download="Ishaan_Agarwal_Resume.pdf" onClick={() => track('resume-download')}>Download resume</a>
        </p>
      </div>
    </footer>
  );
}
