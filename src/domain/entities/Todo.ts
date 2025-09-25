/**
 * Todo 엔티티 - 핵심 비즈니스 객체
 * Clean Architecture의 가장 중심부인 Entity 계층
 */

export enum ImportanceLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum UrgencyLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum PriorityQuadrant {
  DO_FIRST = 'do_first',      // 중요 & 긴급 → 즉시 실행
  SCHEDULE = 'schedule',      // 중요 & 비긴급 → 계획 필요
  DELEGATE = 'delegate',      // 긴급 & 비중요 → 위임 가능
  ELIMINATE = 'eliminate'     // 낮음 & 낮음 → 후순위
}

export interface Todo {
  id: string;
  title: string;
  memo?: string;
  dueDate?: Date;
  importance: ImportanceLevel;
  urgency: UrgencyLevel;
  tags: string[];
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

/**
 * Todo 관련 비즈니스 규칙을 담은 Value Object
 */
export class TodoPriority {
  constructor(
    private importance: ImportanceLevel,
    private urgency: UrgencyLevel
  ) {}

  /**
   * 아이젠하워 매트릭스에 따른 우선순위 계산
   */
  getQuadrant(): PriorityQuadrant {
    const isImportant = this.importance === ImportanceLevel.HIGH;
    const isUrgent = this.urgency === UrgencyLevel.HIGH;

    if (isImportant && isUrgent) {
      return PriorityQuadrant.DO_FIRST;
    }
    if (isImportant && !isUrgent) {
      return PriorityQuadrant.SCHEDULE;
    }
    if (!isImportant && isUrgent) {
      return PriorityQuadrant.DELEGATE;
    }
    return PriorityQuadrant.ELIMINATE;
  }

  /**
   * 우선순위 점수 계산 (0-100)
   * 높을수록 우선순위가 높음
   */
  getScore(): number {
    const importanceScore = this.getNumericValue(this.importance);
    const urgencyScore = this.getNumericValue(this.urgency);
    
    // 중요도에 더 높은 가중치 부여 (60:40)
    return Math.round(importanceScore * 0.6 + urgencyScore * 0.4);
  }

  private getNumericValue(level: ImportanceLevel | UrgencyLevel): number {
    switch (level) {
      case ImportanceLevel.LOW:
      case UrgencyLevel.LOW:
        return 25;
      case ImportanceLevel.MEDIUM:
      case UrgencyLevel.MEDIUM:
        return 50;
      case ImportanceLevel.HIGH:
      case UrgencyLevel.HIGH:
        return 100;
      default:
        return 0;
    }
  }
}

