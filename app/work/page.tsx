import type {Metadata} from 'next';
import {prUrl, repositoryName} from '../../lib/contributions';
import {buildPageMetadata} from '../../lib/seo';
import {liveSiteSettings, liveWorkCases} from '../../lib/studio/published';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const site = await liveSiteSettings();
  return buildPageMetadata({
    title: 'Open-source work',
    description: `Merged contributions to OpenTelemetry, Jackson and Jakarta REST by ${site.fullName} (${site.handle}): problem analysis, diffs, and regression tests.`,
    path: '/work',
    site,
  });
}

export default async function Work() {
  const contributions = await liveWorkCases();
  return (
    <>
      <section className="page-intro">
        <div className="eyebrow">THE CASEBOOK / OPEN SOURCE</div>
        <h1>Work you can inspect<span>.</span></h1>
        <p>
          Selected merged contributions to OpenTelemetry, Jackson and Jakarta REST. Each record connects the problem, the change, and the tests to the source.
        </p>
      </section>
      <section className="case-list">
        {contributions.map((c, index) => (
          <article className="case" key={c.slug}>
            <div className="case-index">
              0{index + 1}
              <span>MERGED<br />#{c.number}</span>
            </div>
            <div>
              <div className="eyebrow">{repositoryName(c)} · {c.topic}</div>
              <h2>
                <a href={`/work/${c.slug}`}>{c.title} ↗</a>
              </h2>
              <p>{c.summary}</p>
              <div className="inline-links">
                <a href={`/work/${c.slug}`}>Read the case</a>
                <a href={prUrl(c)}>View pull request ↗</a>
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
