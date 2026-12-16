import type {WorkCase} from './content/schema';
export type {WorkCase as Contribution} from './content/schema';
export {getWorkCase as getContribution, workCases as contributions} from './content/load';

export const DEFAULT_REPOSITORY = 'open-telemetry/opentelemetry-java';
export const repositoryName = (work: Pick<WorkCase, 'repository'>) => work.repository ?? DEFAULT_REPOSITORY;
export const repositoryUrl = (work: Pick<WorkCase, 'repository'>) => `https://github.com/${repositoryName(work)}`;
export const prUrl = (work: number | Pick<WorkCase, 'repository' | 'number'>) =>
  typeof work === 'number' ? `https://github.com/${DEFAULT_REPOSITORY}/pull/${work}` : `${repositoryUrl(work)}/pull/${work.number}`;
