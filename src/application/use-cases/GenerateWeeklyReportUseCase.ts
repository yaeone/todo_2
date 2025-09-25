/**
 * 주간 리포트 생성 Use Case
 * 사용자의 주간 성과와 패턴을 분석하여 리포트 생성
 */

import { WeeklyReport, QuadrantDistribution, TagUsage } from '../../domain/entities/WeeklyReport';
import { Todo, TodoPriority, PriorityQuadrant } from '../../domain/entities/Todo';
import { TodoRepository } from '../../domain/repositories/TodoRepository';
import { startOfWeek, endOfWeek, format, getDay } from 'date-fns';

export class GenerateWeeklyReportUseCase {
  constructor(private todoRepository: TodoRepository) {}

  async execute(targetDate: Date = new Date()): Promise<WeeklyReport> {
    // 주간 범위 계산 (월요일 시작)
    const weekStart = startOfWeek(targetDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(targetDate, { weekStartsOn: 1 });

    // 해당 주의 모든 할 일 조회
    const weekTodos = await this.todoRepository.findByDateRange(weekStart, weekEnd);
    
    const totalTodos = weekTodos.length;
    const completedTodos = weekTodos.filter(todo => todo.isCompleted).length;
    const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

    // 아이젠하워 매트릭스 분포 분석
    const quadrantDistribution = this.analyzeQuadrantDistribution(weekTodos);

    // 가장 생산적인 요일 분석
    const mostProductiveDay = this.findMostProductiveDay(weekTodos);

    // 일일 평균 완료 개수
    const averageDailyCompletion = Math.round((completedTodos / 7) * 10) / 10;

    // 태그별 사용 분석
    const topTags = this.analyzeTagUsage(weekTodos);

    return {
      weekStartDate: weekStart,
      weekEndDate: weekEnd,
      totalTodos,
      completedTodos,
      completionRate,
      quadrantDistribution,
      mostProductiveDay,
      averageDailyCompletion,
      topTags
    };
  }

  private analyzeQuadrantDistribution(todos: Todo[]): QuadrantDistribution {
    const distribution: QuadrantDistribution = {
      [PriorityQuadrant.DO_FIRST]: 0,
      [PriorityQuadrant.SCHEDULE]: 0,
      [PriorityQuadrant.DELEGATE]: 0,
      [PriorityQuadrant.ELIMINATE]: 0
    };

    todos.forEach(todo => {
      const priority = new TodoPriority(todo.importance, todo.urgency);
      const quadrant = priority.getQuadrant();
      distribution[quadrant]++;
    });

    return distribution;
  }

  private findMostProductiveDay(todos: Todo[]): string {
    const dayNames = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const dailyCompletion: { [key: number]: number } = {};

    // 각 요일별 완료 개수 계산
    todos.filter(todo => todo.isCompleted && todo.completedAt).forEach(todo => {
      const dayOfWeek = getDay(todo.completedAt!);
      dailyCompletion[dayOfWeek] = (dailyCompletion[dayOfWeek] || 0) + 1;
    });

    // 가장 많이 완료한 요일 찾기
    let maxDay = 0;
    let maxCount = 0;
    
    Object.entries(dailyCompletion).forEach(([day, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxDay = parseInt(day);
      }
    });

    return maxCount > 0 ? dayNames[maxDay] : '데이터 없음';
  }

  private analyzeTagUsage(todos: Todo[]): TagUsage[] {
    const tagStats: { [tag: string]: { total: number; completed: number } } = {};

    // 태그별 통계 수집
    todos.forEach(todo => {
      todo.tags.forEach(tag => {
        if (!tagStats[tag]) {
          tagStats[tag] = { total: 0, completed: 0 };
        }
        tagStats[tag].total++;
        if (todo.isCompleted) {
          tagStats[tag].completed++;
        }
      });
    });

    // TagUsage 객체로 변환하고 사용 빈도순 정렬
    return Object.entries(tagStats)
      .map(([tag, stats]) => ({
        tag,
        count: stats.total,
        completionRate: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // 상위 5개만
  }
}

