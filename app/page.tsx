import type {Metadata} from 'next';
import {buildPageMetadata, buildProfilePageJsonLd, serializeJsonLd} from '../lib/seo';
import {repositoryName} from '../lib/contributions';
import {securityResearch} from '../content/profile';
import {SITE, formatUtcDate} from '../lib/site';
import {livePublishedPosts, liveSiteSettings, liveTalks, liveWorkCases} from '../lib/studio/published';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const site = await liveSiteSettings();
  return buildPageMetadata({
    description: site.bio,
    path: '/',
    type: 'profile',
    includeIdentityKeywords: true,
    site,
  });
}

export default async function Home() {
  const [site, publishedPosts, contributions, talks] = await Promise.all([
    liveSiteSettings(),
    livePublishedPosts(),
    liveWorkCases(),
    liveTalks(),
  ]);
  const latestPost = publishedPosts[0];
  const featuredTalk = talks.find((talk) => talk.status === 'Upcoming') ?? talks.find((talk) => talk.status === 'Delivered') ?? talks[0];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: serializeJsonLd(buildProfilePageJsonLd('/', site))}}
      />
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">Software engineer · Open source · Technical speaker</p>
          <h1>{site.websiteName}<span>.</span></h1>
          <p className="hero-lead">
            I want the mechanism. How it works, not the brochure for what it does.
          </p>
          <p className="hero-detail">
            I work at Sofrecom (Orange Group) and contribute to open source. I write and speak about <span>Java, observability, software security and AI.</span>
          </p>
          <div className="social-links">
            <a href={site.github} rel="me">GitHub</a>
            <a href={site.linkedin} rel="me">LinkedIn</a>
          </div>
        </div>
        <figure className="hero-art">
          <img
            src="/mohammed-figurine.png"
            alt={`${site.fullName} (${site.handle}), software engineer and technical speaker`}
            width="1024"
            height="1536"
          />
          <figcaption>small me, big rabbit holes.</figcaption>
          <blockquote className="hero-quote">
            <p>Act like the bug is already beaten. Then do the work that makes it true.</p>
          </blockquote>
        </figure>
      </section>
      <section className="profile-highlights" aria-label="Selected achievements">
        <a href="/security"><strong>{securityResearch.length}</strong><span>Published CVEs</span></a>
        <a href="/work"><strong>{contributions.length}</strong><span>Selected merged contributions</span></a>
        <a href="/speaking"><strong>{talks.filter((talk) => talk.status === 'Delivered').length}</strong><span>Delivered talks</span></a>
      </section>
      <div className="home-grid">
        <div className="home-main">
          <section className="latest" aria-labelledby="latest-heading">
            <div className="home-section-heading">
              <h2 id="latest-heading">Latest writing</h2>
              <div className="home-section-actions">
                <a href="/blog">All posts</a>
                <a href={SITE.rss}>RSS</a>
              </div>
            </div>
            {latestPost && (
              <article className="featured-post">
                <div className="post-meta">
                  <time dateTime={latestPost.publishedAt}>{formatUtcDate(latestPost.publishedAt)}</time>
                  <span>{latestPost.topics.join(' / ')}</span>
                </div>
                <h3>
                  <a href={`/blog/${latestPost.slug}`}>{latestPost.title}</a>
                </h3>
                <p>{latestPost.excerpt}</p>
                {latestPost.homeDiff && (
                  <div className="mini-diff" aria-label="Simplified change">
                    <code className="removed">− {latestPost.homeDiff.removed}</code>
                    <code className="added">+ {latestPost.homeDiff.added}</code>
                  </div>
                )}
                <a className="text-link" href={`/blog/${latestPost.slug}`}>Read the note →</a>
              </article>
            )}
            {publishedPosts.length > 1 ? (
              <ul className="home-note-list">
                {publishedPosts.slice(1, 4).map((post) => (
                  <li key={post.slug}>
                    <a href={`/blog/${post.slug}`}>{post.title}</a>
                    <span>{formatUtcDate(post.publishedAt)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </div>
        <aside className="home-sidebar">
          <section aria-labelledby="oss-heading">
            <h2 id="oss-heading">Open source</h2>
            <p className="sidebar-intro">Selected upstream contributions</p>
            <div className="contribution-list">
              {contributions.slice(0, 6).map((c) => (
                <a href={`/work/${c.slug}`} key={c.slug}>
                  <span className="pr-number">#{c.number}</span>
                  <span>{c.shortTitle}<small className="contribution-repo">{repositoryName(c)}</small></span>
                  <small>Merged</small>
                </a>
              ))}
            </div>
            <a className="text-link" href="/work">All contributions →</a>
          </section>
          <section className="speaking-summary" aria-labelledby="security-heading">
            <h2 id="security-heading">Security research</h2>
            <p>Two publicly disclosed vulnerabilities in Jackson Databind, with upstream advisories and reporter credit.</p>
            <a className="text-link" href="/security">View disclosures →</a>
          </section>
          <section className="speaking-summary" aria-labelledby="community-heading">
            <h2 id="community-heading">Community</h2>
            <p>Building pathways into open source and observability in Morocco.</p>
            <a className="text-link" href="/community">Community initiatives →</a>
          </section>
          {featuredTalk && (
            <section className="speaking-summary" aria-labelledby="speaking-heading">
              <h2 id="speaking-heading">Speaking</h2>
              <p className="event-meta">{featuredTalk.event}</p>
              <h3>{featuredTalk.title}</h3>
              <div className="inline-links">
                <a className="text-link" href="/speaking">Talk details →</a>
                <a className="text-link" href="/speaking#invite">Invite me →</a>
              </div>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
