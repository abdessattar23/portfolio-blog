import type {Metadata} from 'next';
import {securityResearch} from '../../content/profile';
import {buildPageMetadata} from '../../lib/seo';
import {formatUtcDate} from '../../lib/site';
import {liveSiteSettings} from '../../lib/studio/published';

export async function generateMetadata(): Promise<Metadata> {
  const site = await liveSiteSettings();
  return buildPageMetadata({title: 'Security research', description: 'Responsible vulnerability disclosures and published CVEs by ' + site.fullName, path: '/security', site});
}

export default function Security() {
  return <>
    <section className="page-intro"><div className="eyebrow">Research / responsible disclosure</div><h1>Find the failure.<br /><em>Fix it upstream.</em></h1><p>Publicly disclosed vulnerabilities that I reported to maintainers. Each record links to the original evidence.</p></section>
    <section className="case-list">{securityResearch.map((record) => <article className="case" key={record.cve}>
      <div className="case-index">CVE<span>{record.role}</span></div>
      <div><div className="eyebrow">{record.project} · {formatUtcDate(record.publishedAt)}</div><h2>{record.cve}</h2><p>{record.title}</p>
        <div className="inline-links"><a href={`https://github.com/FasterXML/jackson-databind/security/advisories/${record.ghsa}`}>Upstream advisory ↗</a><a href={`https://www.cve.org/CVERecord?id=${record.cve}`}>CVE record ↗</a></div>
      </div>
    </article>)}</section>
  </>;
}
