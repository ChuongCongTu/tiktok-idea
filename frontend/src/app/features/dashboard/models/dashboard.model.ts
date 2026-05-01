import { Idea } from '../../ideas/models/idea.model';

export interface IdeaStats {
  total: number;
  draft: number;
  ready: number;
  scheduled: number;
  posted: number;
  archived: number;
}

export interface DashboardSummary {
  stats: IdeaStats;
  upcomingScheduled: Idea[];
  recentIdeas: Idea[];
  recentlyPosted: Idea[];
}