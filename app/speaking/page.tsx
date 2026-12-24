import type {Metadata} from 'next';
import {buildPageMetadata, buildSpeakingEventJsonLd, serializeJsonLd} from '../../lib/seo';
import {liveSiteSettings, liveTalks} from '../../lib/studio/published';
import {SITE, formatUtcDate} from '../../lib/site';
import type {Talk} from '../../lib/content/schema';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const site = await liveSiteSettings();
  return buildPageMetadata({
    title: 'Speaking',
    description: `Conference talks by ${site.fullName} (${site.handle}) on open source and observability engineering, including Devoxx Morocco, JCONF Peru and DevFest Kenitra.`,
    path: '/speaking',
    includeIdentityKeywords: true,
    keywords: ['Devoxx Morocco 2026', 'The Future of Open Source Has New Faces', 'Conference Speaker'],
    site,
  });
}

function readableSummary(summary: string): string | null {
  const text = summary.trim();
  if (!text || /^[.\s…-]+$/.test(text)) return null;
  return text;
}

function TalkFacts({talk}: {talk: Talk}) {
  return (
    <dl className="talk-facts">
      <div>
        <dt>Event</dt>
        <dd>{talk.event}</dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>{talk.status}</dd>
      </div>
      {talk.date && <div><dt>Date</dt><dd><time dateTime={talk.date}>{formatUtcDate(talk.date)}</time></dd></div>}
      {talk.location && talk.location !== 'TBD' ? (
        <div>
          <dt>{talk.location.toLowerCase() === 'webinar' || talk.location.toLowerCase() === 'online' ? 'Format' : 'Place'}</dt>
          <dd>{talk.location}</dd>
        </div>
      ) : null}
    </dl>
  );
}

function TalkResources({talk}: {talk: Talk}) {
  if (!talk.recordingUrl && !talk.slidesUrl && !talk.eventUrl) return null;
  return <div className="inline-links talk-resources">
    {talk.recordingUrl && <a className="text-link" href={talk.recordingUrl}>Watch recording ↗</a>}
    {talk.slidesUrl && <a className="text-link" href={talk.slidesUrl}>Slides ↗</a>}
    {talk.eventUrl && <a className="text-link" href={talk.eventUrl}>Event page ↗</a>}
  </div>;
}

export default async function Speaking() {
  const allTalks = await liveTalks();
  const upcomingTalks = allTalks.filter((talk) => talk.status === 'Upcoming').sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
  const deliveredTalks = allTalks.filter((talk) => talk.status === 'Delivered').sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  const proposalTalks = allTalks.filter((talk) => talk.status === 'Proposal');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: serializeJsonLd(buildSpeakingEventJsonLd())}}
      />
      <section className="page-intro speaking-intro">
        <div className="eyebrow">Speaking / sharing the work</div>
        <h1>
          From the code<br />
          to the conversation<span>.</span>
        </h1>
        <p>Talks about observability, Java, the JVM, and open source. The mechanism, not the brochure.</p>
        <a className="button" href="#invite">Invite me to a talk</a>
      </section>

      {deliveredTalks.map((featured) => {
        const featuredSummary = readableSummary(featured.summary);
        return (
        <article className="talk-feature" key={featured.slug}>
          <p className="eyebrow">Delivered</p>
          <h2>{featured.title}</h2>
          <p className="talk-feature-event">{featured.event}</p>
          <TalkFacts talk={featured} />
          {featuredSummary ? <p>{featuredSummary}</p> : null}
          {featured.detail ? <p className="muted">{featured.detail}</p> : null}
          {featured.slug === "future-of-open-source" ? (
            <p>Start with the work behind the talk: <a href="/blog/pooled-hashmap">a collection iteration bug</a>, <a href="/blog/how-http-client-creates-too-many-threads">a bounded HTTP sender</a>, <a href="/work/jaeger-interval">a configuration key mismatch</a>, and <a href="/work/configuration-errors">safer configuration errors</a>.</p>
          ) : null}
          <TalkResources talk={featured} />
        </article>
        );
      })}

      {upcomingTalks.length > 0 ? (
        <section className="talk-schedule" aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading">Upcoming</h2>
          <ul>
            {upcomingTalks.map((talk) => {
              const summary = readableSummary(talk.summary);
              return (
                <li key={talk.slug}>
                  <p className="eyebrow">{talk.status}</p>
                  <h3>{talk.title}</h3>
                  <TalkFacts talk={talk} />
                  {summary ? <p>{summary}</p> : null}
                  {talk.detail ? <p className="muted">{talk.detail}</p> : null}
                  <TalkResources talk={talk} />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {proposalTalks.map((talk) => {
        const summary = readableSummary(talk.summary);
        return (
          <section className="proposal" key={talk.slug}>
            <div className="eyebrow">Proposal / not an accepted appearance</div>
            <h3>{talk.title}</h3>
            {summary ? <p>{summary}</p> : null}
            <a className="text-link" href="/work">Explore the underlying contributions ↗</a>
          </section>
        );
      })}

      <section className="proposal" id="speaker-bio">
        <div className="eyebrow">For event programs</div>
        <h2>Speaker bio</h2>
        <p>Mohammed Abdessetar Elyagoubi is a Java developer based in Rabat, Morocco. He contributes to OpenTelemetry Java and speaks about observability, open source and debugging Java dependencies.</p>
        <p>I speak in a personal capacity. You can mention my employer in the bio. Please leave company logos off event materials unless you have permission from the brand owner.</p>
        <a className="text-link" href="/disclaimer">Speaking and affiliations ↗</a>
      </section>

      <section className="speaking-close" id="invite">
        <div className="eyebrow">For organizers</div>
        <h2>Invite me<span>.</span></h2>
        <p>
          I speak at conferences, meetups, and internal engineering sessions. The subjects are observability, Java, the JVM, open source, and how a system actually works.
        </p>
        <p className="muted">
          Tell me the event, the city or that it is online, the date, who is in the room, and how long you want.
        </p>
        <a className="button" href="mailto:elyagoubiabdessattarmoh@gmail.com">Email me</a>
      </section>
    </>
  );
}
