import {buildPageMetadata} from '../../lib/seo';
import {liveSiteSettings} from '../../lib/studio/published';

export async function generateMetadata() {
  return buildPageMetadata({
    title: 'Disclaimer',
    description: 'How my writing, public speaking and technical examples relate to my professional affiliations.',
    path: '/disclaimer',
    site: await liveSiteSettings(),
  });
}

export default function Disclaimer() {
  return (
    <div className="about-page">
      <header className="about-intro">
        <p className="eyebrow">Personal views and affiliations</p>
        <h1>Disclaimer<span>.</span></h1>
        <p className="about-lead">The views I share in my articles, talks, interviews and social media posts are my own.</p>
      </header>
      <article className="about-story">
        <section>
          <h2>Who I speak for</h2>
          <p>Unless I explicitly say otherwise, I speak for myself. I do not speak on behalf of any current or former employer, client, open-source project or community I have worked with.</p>
        </section>
        <section>
          <h2>Conference bios and logos</h2>
          <p>I mention my affiliations to explain my background. A company name or logo on an event page does not by itself mean that the company sponsors my appearance or endorses my views.</p>
          <p>Organizing an event? Use my <a className="text-link" href="/speaking#speaker-bio">speaker bio and branding guidelines</a>.</p>
        </section>
        <section>
          <h2>Technical examples</h2>
          <p>I use code samples and demos to explain technical ideas. Please do not assume they describe the internal systems or practices of any organization I work with.</p>
        </section>
      </article>
    </div>
  );
}
