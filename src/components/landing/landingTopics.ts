import { Files, GitPullRequest, Globe, Layers, ListChecks, ShieldCheck } from 'lucide-react'

export const landingTopics = [
  { id: 'the-problem', key: 'storyProblem', icon: Files },
  { id: 'solution', key: 'solution', icon: Layers },
  { id: 'how-it-works', key: 'howItWorks', icon: GitPullRequest },
  { id: 'capabilities', key: 'capabilities', icon: ListChecks },
  { id: 'security', key: 'security', icon: ShieldCheck },
  { id: 'languages', key: 'multilingual', icon: Globe },
] as const

export type LandingTopic = (typeof landingTopics)[number]

export function topicPath(id: LandingTopic['id']) {
  return '/explore/' + id
}
