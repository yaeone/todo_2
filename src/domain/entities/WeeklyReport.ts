/**
 * 주간 리포트 엔티티
 * 사용자의 주간 성과와 패턴을 분석한 데이터
 */

import { PriorityQuadrant } from './Todo';

export interface WeeklyReport {
  weekStartDate: Date;
  weekEndDate: Date;
  totalTodos: number;
  completedTodos: number;
  completionRate: number;
  quadrantDistribution: QuadrantDistribution;
  mostProductiveDay: string;
  averageDailyCompletion: number;
  topTags: TagUsage[];
}

export interface QuadrantDistribution {
  [PriorityQuadrant.DO_FIRST]: number;
  [PriorityQuadrant.SCHEDULE]: number;
  [PriorityQuadrant.DELEGATE]: number;
  [PriorityQuadrant.ELIMINATE]: number;
}

export interface TagUsage {
  tag: string;
  count: number;
  completionRate: number;
}

