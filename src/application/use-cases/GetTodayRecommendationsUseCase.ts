/**
 * 오늘의 할 일 추천 Use Case
 * 아이젠하워 매트릭스와 마감일을 고려하여 오늘 집중할 할 일을 추천
 */

import { Todo, TodoPriority, PriorityQuadrant } from '../../domain/entities/Todo';
import { TodoRepository } from '../../domain/repositories/TodoRepository';
import { isToday, isPast, addDays } from 'date-fns';

export interface TodayRecommendation {
  todo: Todo;
  quadrant: PriorityQuadrant;
  priorityScore: number;
  reason: string;
}

export class GetTodayRecommendationsUseCase {
  constructor(private todoRepository: TodoRepository) {}

  async execute(): Promise<TodayRecommendation[]> {
    // 완료되지 않은 모든 할 일 조회
    const incompleteTodos = await this.todoRepository.findByCompleted(false);
    
    // 각 할 일에 대한 추천 점수 계산
    const recommendations = incompleteTodos.map(todo => {
      const priority = new TodoPriority(todo.importance, todo.urgency);
      const quadrant = priority.getQuadrant();
      let priorityScore = priority.getScore();
      let reason = this.getQuadrantDescription(quadrant);

      // 마감일 가중치 적용
      if (todo.dueDate) {
        const dueDateWeight = this.calculateDueDateWeight(todo.dueDate);
        priorityScore += dueDateWeight;
        
        if (isToday(todo.dueDate)) {
          reason += ' (오늘이 마감일)';
        } else if (isPast(todo.dueDate)) {
          reason += ' (마감일 초과)';
        }
      }

      return {
        todo,
        quadrant,
        priorityScore,
        reason
      };
    });

    // 우선순위 점수 순으로 정렬하고 상위 3-5개 추천
    return recommendations
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 5);
  }

  private getQuadrantDescription(quadrant: PriorityQuadrant): string {
    switch (quadrant) {
      case PriorityQuadrant.DO_FIRST:
        return '중요하고 긴급한 일 - 즉시 실행 필요';
      case PriorityQuadrant.SCHEDULE:
        return '중요하지만 긴급하지 않은 일 - 계획적 실행';
      case PriorityQuadrant.DELEGATE:
        return '긴급하지만 중요하지 않은 일 - 위임 고려';
      case PriorityQuadrant.ELIMINATE:
        return '중요하지도 긴급하지도 않은 일 - 후순위';
      default:
        return '';
    }
  }

  private calculateDueDateWeight(dueDate: Date): number {
    const today = new Date();
    
    if (isPast(dueDate)) {
      // 마감일이 지난 경우 높은 가중치
      return 50;
    }
    
    if (isToday(dueDate)) {
      // 오늘이 마감일인 경우
      return 30;
    }
    
    // 내일부터 7일 이내인 경우 점진적 가중치
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue <= 7) {
      return Math.max(0, 20 - (daysUntilDue * 3));
    }
    
    return 0;
  }
}

