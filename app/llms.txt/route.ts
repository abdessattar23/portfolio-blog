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

  const contributionItems = contributions
    .map(
      (c) =>
        `- [${repositoryName(c)} PR #${c.number}: ${c.title}](${site.url}/work/${c.slug}): ${c.summary} (Merged PR: ${prUrl(c)})`,
    )
    .join('\n');

  const postItems = publishedPosts
    .map(
      (post) =>
        `- [${post.title}](${site.url}/blog/${post.slug}) (${post.publishedAt} · ${post.topics.join(', ')}): ${post.excerpt}`,
    )
    .join('\n');

  const speakingItems = talks
    .map(
      (talk) =>
        `- **${talk.title}** — ${talk.event}${talk.location !== 'TBD' ? `, ${talk.location}` : ''} [${talk.status}]: ${talk.summary}${talkResourcesMarkdown(talk) ? ` (${talkResourcesMarkdown(talk)})` : ''}`,
    )
    .join('\n');

  const markdown = [
    `# ${site.fullName} (${site.handle})`,
    '',
    `> ${site.bio}`,
    '',
    '## Identity & Name Variants',
    '',
    `- **Canonical Name**: ${site.fullName} (${site.name})`,
    `- **Handle / Username**: \`${site.handle}\``,
    `- **Known Transliterations & Search Variants**: ${site.alternateNames.join(', ')}`,
    `- **Role**: ${site.jobTitle} at ${site.employer}`,
    `- **Location**: ${site.location}`,
    `- **Core Topics**: ${site.knowsAbout.join(', ')}`,
    '',
    '## Primary Pages',
    '',
    `- [Home](${site.url}/): ${site.name} on observability, Java, the JVM, open source, and AI. Mechanism over feature lists.`,
    `- [Open Source Casebook](${site.url}/work): Evidence-backed engineering records of merged pull requests in OpenTelemetry, Jackson and Jakarta REST.`,
    `- [Technical Blog](${site.url}/blog): Notes on how Java, the JVM, and observability actually work.`,
    `- [Speaking](${site.url}/speaking): Conference talks and proposals (${talks.map((item) => item.event).join(', ')}).`,
    `- [Security research](${site.url}/security): Published CVEs and upstream advisories.`,
    `- [Community](${site.url}/community): Open-source and observability initiatives in Morocco.`,
    `- [About](${site.url}/about): Biography, transliteration reference, and contact links.`,
    `- [Full LLM Context Corpus](${site.url}${SITE.llmsFull}): Single-file complete Markdown corpus containing full PR analyses and full-text blog notes.`,
    '',
    '## Open-source contributions',
    '',
    contributionItems,
    '',
    '## Technical Blog Notes',
    '',
    postItems,
    '',
    '## Speaking',
    '',
    speakingItems,
    '',
    '## Security research',
    '',
    securityMarkdown(),
    '',
    '## Community',
    '',
    communityMarkdown(),
    '',
    '## Profiles & Feeds',
    '',
    `- [GitHub (@${site.handle})](${site.github})`,
    `- [LinkedIn (${site.fullName})](${site.linkedin})`,
    `- [RSS Feed](${site.url}${SITE.rss})`,
    '',
    '## Agent access',
    '',
    'Public pages need no login. Request markdown with `Accept: text/markdown`, or append `/index.md` to a page URL.',
    '',
    `- [API catalog](${site.url}/.well-known/api-catalog)`,
    `- [OpenAPI content API](${site.url}/openapi.json)`,
    `- [MCP server card](${site.url}/.well-known/mcp/server-card.json)`,
    `- [Agent skills](${site.url}/.well-known/agent-skills/index.json)`,
    `- [auth.md](${site.url}/auth.md)`,
    '',
    'Content use: search and AI input are allowed. AI training is not (`Content-Signal: ai-train=no, search=yes, ai-input=yes`).',
    '',
  ].join('\n');

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
