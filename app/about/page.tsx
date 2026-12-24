import type {Metadata} from 'next';
import {buildPageMetadata, buildProfilePageJsonLd, serializeJsonLd} from '../../lib/seo';
import {SITE} from '../../lib/site';
import {liveSiteSettings} from '../../lib/studio/published';

const email = 'elyagoubiabdessattarmoh@gmail.com';

export async function generateMetadata(): Promise<Metadata> {
  const site = await liveSiteSettings();
  return buildPageMetadata({
    title: 'About',
    description: site.bio,
    path: '/about',
    type: 'profile',
    includeIdentityKeywords: true,
    site,
  });
}

export default async function About() {
  const site = await liveSiteSettings();

  return (
    <div className="about-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: serializeJsonLd(buildProfilePageJsonLd('/about', site))}}
      />
      <header className="about-intro">
        <p className="eyebrow">About / {site.location}</p>
        <h1>{site.fullName}<span>.</span></h1>
        <p className="about-role">Java developer, open-source contributor and technical speaker.</p>
        <p className="about-lead">
          I work at {site.employer} in Rabat. Outside my day-to-day engineering work, I investigate how software works, why it fails, and how to fix it upstream.
        </p>
        <p className="muted">I write and speak for myself. <a className="text-link" href="/disclaimer">More about my affiliations</a></p>
        <div className="about-actions">
          <a className="button" href={`mailto:${email}`}>Get in touch</a>
          <a className="text-link" href="/speaking#invite">Invite me to speak ↗</a>
        </div>
      </header>

      <div className="about-layout">
        <article className="about-story">
          <section aria-labelledby="engineering-heading">
            <h2 id="engineering-heading">Engineering</h2>
            <p>I build and maintain software in the Java and Spring ecosystem, with a particular interest in distributed systems, observability and software reliability.</p>
            <p>My approach is to understand a system before trying to improve it. That means reading source code, reproducing problems, testing assumptions and following the evidence.</p>
          </section>

          <section aria-labelledby="upstream-heading">
            <h2 id="upstream-heading">Open source and security</h2>
            <p>I contribute to OpenTelemetry Java, Jackson Databind and Jakarta REST. My work includes fixes for resource management, metric collection, configuration handling and API correctness.</p>
            <p>Through responsible disclosure, I reported two vulnerabilities in Jackson Databind: <a href="/security">CVE-2026-142548 and CVE-2026-150521</a>. I also contributed to the upstream fix for the latter.</p>
            <div className="inline-links">
              <a href="/work">Explore the casebook ↗</a>
              <a href="/security">Security research ↗</a>
            </div>
          </section>

          <section aria-labelledby="talks-heading">
            <h2 id="talks-heading">Speaking</h2>
            <p>I share what I learn through technical talks and live demonstrations. I have spoken at Devoxx Morocco, JCONF Peru, YouCode Nador and DevFest Kenitra, covering open source, debugging Java dependencies and engineering in the AI era.</p>
            <a className="text-link" href="/speaking">Talks and recordings ↗</a>
          </section>

          <section aria-labelledby="community-heading">
            <h2 id="community-heading">Community</h2>
            <p>I am developing AdoptOpenSource and have been a community organizer with Grafana &amp; Friends Morocco since December 2026. I want to make it easier for developers in Morocco to participate in open source and learn from each other.</p>
            <a className="text-link" href="/community">Community initiatives ↗</a>
          </section>

          <section aria-labelledby="writing-heading">
            <h2 id="writing-heading">Writing</h2>
            <p>This site is my public engineering notebook. I write about Java, the JVM, observability, software security and AI, keeping the explanations close to the source code, tests and review discussions.</p>
            <a className="text-link" href="/blog">Read the technical notes ↗</a>
          </section>
        </article>

        <aside className="about-sidebar" aria-label="Profile and contact information">
          <section>
            <h2 className="eyebrow">At a glance</h2>
            <dl>
              <div><dt>Role</dt><dd>Java developer</dd></div>
              <div><dt>Employer</dt><dd>{site.employer}</dd></div>
              <div><dt>Based in</dt><dd>{site.location}</dd></div>
              <div><dt>Focus</dt><dd>Java, observability, security, open source</dd></div>
            </dl>
          </section>
          <section>
            <h2 className="eyebrow">Find me</h2>
            <nav aria-label="External profiles">
              <a href={site.github} rel="me">GitHub <span>@{site.handle} ↗</span></a>
              <a href={site.linkedin} rel="me">LinkedIn <span>↗</span></a>
              <a href={`mailto:${email}`}>Email <span>↗</span></a>
            </nav>
          </section>
          <section className="about-citation">
            <h2 className="eyebrow">Name and citation</h2>
            <p>Full name: {site.fullName}. My name also appears as Mohammed Abdessattar Elyagoubi or Mohamed Elyagoubi. On GitHub, I use <code>{site.handle}</code>.</p>
            <a className="text-link" href={SITE.llms}>Machine-readable profile ↗</a>
          </section>
        </aside>
      </div>
    </div>
  );
}
