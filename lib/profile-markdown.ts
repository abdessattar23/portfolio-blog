import {securityResearch, communityInitiatives} from '../content/profile';
import type {Talk} from './content/schema';

export function securityMarkdown(): string {
  return securityResearch.map((record) => [
    `- **${record.cve}**: ${record.title} (${record.project}; ${record.role}; published ${record.publishedAt}).`,
    `  - [Upstream advisory](https://github.com/FasterXML/jackson-databind/security/advisories/${record.ghsa})`,
    `  - [CVE record](https://www.cve.org/CVERecord?id=${record.cve})`,
  ].join('\n')).join('\n');
}

export function communityMarkdown(): string {
  return communityInitiatives.map((initiative) =>
    `- **${initiative.name}** (${initiative.status}): ${initiative.description}`,
  ).join('\n');
}

export function talkResourcesMarkdown(talk: Talk): string {
  return [
    talk.date ? `Date: ${talk.date}` : '',
    talk.recordingUrl ? `[Recording](${talk.recordingUrl})` : '',
    talk.slidesUrl ? `[Slides](${talk.slidesUrl})` : '',
    talk.eventUrl ? `[Event page](${talk.eventUrl})` : '',
  ].filter(Boolean).join(' · ');
}
