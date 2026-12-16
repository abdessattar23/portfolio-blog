export const securityResearch = [
  {cve: 'CVE-2026-142548', ghsa: 'GHSA-x6mh-m44j-q5vw', title: 'Default typing ignores unsafe polymorphic base-type blocking', project: 'Jackson Databind', publishedAt: '2026-12-14', role: 'Reporter'},
  {cve: 'CVE-2026-150521', ghsa: 'GHSA-6rrf-47c2-6jh9', title: 'Polymorphic deduction accepts explicit type identifiers', project: 'Jackson Databind', publishedAt: '2026-12-14', role: 'Reporter'},
] as const;

export const communityInitiatives = [
  {name: 'AdoptOpenSource', status: 'In development', description: 'A Morocco-first initiative to help developers move from using open-source software to participating in global projects. The first meetup is being planned.'},
  {name: 'Grafana & Friends Morocco', status: 'Organizer onboarding', description: 'Working with the Grafana community team to build a community across Morocco for observability, monitoring and open-source conversations. The first event is not yet confirmed.'},
  {name: 'Moroccan Tech Mafia', status: 'Community moderator', description: 'Supporting a Moroccan technology community and its developer conversations.'},
] as const;
