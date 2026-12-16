import type {Metadata} from 'next';
import {communityInitiatives} from '../../content/profile';
import {buildPageMetadata} from '../../lib/seo';
import {liveSiteSettings} from '../../lib/studio/published';

export async function generateMetadata(): Promise<Metadata> {
  const site = await liveSiteSettings();
  return buildPageMetadata({title: 'Community', description: 'Open-source and observability community initiatives in Morocco, by ' + site.fullName, path: '/community', site});
}

export default function Community() {
  return <>
    <section className="page-intro"><div className="eyebrow">Community / building together</div><h1>From using technology<br /><em>to building it.</em></h1><p>I want more developers to participate in the projects and communities behind the software they use.</p></section>
    <section className="case-list">{communityInitiatives.map((initiative) => <article className="case" key={initiative.name}><div className="case-index">↗</div><div><div className="eyebrow">{initiative.status}</div><h2>{initiative.name}</h2><p>{initiative.description}</p></div></article>)}</section>
    <section className="speaking-close"><div className="eyebrow">Collaborate</div><h2>Build something together<span>.</span></h2><p>For venue partnerships, community collaborations or speaking invitations, get in touch.</p><a className="button" href="mailto:elyagoubiabdessattarmoh@gmail.com">Email me</a></section>
  </>;
}
