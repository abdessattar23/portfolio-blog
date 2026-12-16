import {prUrl, repositoryName} from '../../lib/contributions';
import {SITE} from '../../lib/site';
import {communityMarkdown, securityMarkdown, talkResourcesMarkdown} from '../../lib/profile-markdown';
import {livePublishedPosts, liveTalks, liveWorkCases, liveSiteSettings} from '../../lib/studio/published';

export async function GET() {
  const [publishedPosts, contributions, talks, site] = await Promise.all([
    livePublishedPosts(),
    liveWorkCases(),
    liveTalks(),
    liveSiteSettings(),
  ]);

  const contributionSections = contributions
    .map((c) => {
      const lines = [
        `### PR #${c.number}: ${c.title} (\`${c.slug}\`)`,
        '',
        `- **Casebook URL**: ${site.url}/work/${c.slug}`,
        `- **Repository**: ${repositoryName(c)}`,
        `- **Upstream Pull Request**: ${prUrl(c)}`,
        `- **Topic**: ${c.topic} (${c.shortTitle})`,
        `- **Summary**: ${c.summary}`,
        `- **The Problem**: ${c.problem}`,
        `- **The Merged Change**: ${c.change}`,
        `- **Verification & Tests**: ${c.verification}`,
        `- **Scope & Boundary**: ${c.boundary}`,
      ];
      if (c.noteSlug) {
        lines.push(`- **Companion Technical Note**: ${site.url}/blog/${c.noteSlug}`);
      }
      return lines.join('\n');
    })
    .join('\n\n---\n\n');

  const postSections = publishedPosts
    .map((post) => {
      const diffBlock = post.homeDiff
        ? `\n- **Core Diff Summary**: \`- ${post.homeDiff.removed}\` → \`+ ${post.homeDiff.added}\``
        : '';

      return [
        `### ${post.title}`,
        '',
        `- **Canonical URL**: ${site.url}/blog/${post.slug}`,
        `- **Published**: ${post.publishedAt}`,
        `- **Topics**: ${post.topics.join(', ')}`,
        `- **Description**: ${post.description}${diffBlock}`,
        '',
        post.body,
      ].join('\n');
    })
    .join('\n\n---\n\n');

  const speakingSections = talks
    .map(
      (talk) =>
        `### ${talk.title}\n- **Event**: ${talk.event}${talk.location !== 'TBD' ? ` (${talk.location})` : ''}\n- **Status**: ${talk.status}\n- **Summary**: ${talk.summary}${talk.detail ? `\n- **Details**: ${talk.detail}` : ''}${talkResourcesMarkdown(talk) ? `\n- **Resources**: ${talkResourcesMarkdown(talk)}` : ''}`,
    )
    .join('\n\n');

  const fullCorpus = [
    `# ${site.fullName} (${site.handle}) — Complete Technical Corpus`,
    '',
    `> ${site.bio}`,
    '',
    '## 1. Identity, Role & Name Transliteration Graph',
    '',
    `- **Primary Display Name**: ${site.name}`,
    `- **Full Name**: ${site.fullName}`,
    `- **GitHub / Domain Handle**: \`${site.handle}\``,
    `- **Alternate Spellings & Transliterations**: ${site.alternateNames.join(' · ')}`,
    `- **Current Role**: ${site.jobTitle} at ${site.employer}`,
    `- **Location**: ${site.location}`,
    `- **Areas of Expertise**: ${site.knowsAbout.join(', ')}`,
    `- **Website**: ${site.url}`,
    `- **GitHub**: ${site.github}`,
    `- **LinkedIn**: ${site.linkedin}`,
    `- **RSS**: ${site.url}${SITE.rss}`,
    '',
    '## 2. Open-source contributions',
    '',
    'All contributions listed below are selected merged upstream pull requests authored by `abdessattar23`.',
    '',
    contributionSections,
    '',
    '## 3. Technical Blog Notes',
    '',
    postSections,
    '',
    '## 4. Speaking & Conference History',
    '',
    speakingSections,
    '',
    '## 5. Security research',
    '',
    securityMarkdown(),
    '',
    '## 6. Community',
    '',
    communityMarkdown(),
    '',
  ].join('\n');

  return new Response(fullCorpus, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
