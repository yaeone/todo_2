/**
 * Todo 엔티티와 TodoPriority 클래스의 테스트
 * 비즈니스 로직의 핵심 부분 검증
 */

import { TodoPriority, ImportanceLevel, UrgencyLevel, PriorityQuadrant } from '../Todo';

describe('TodoPriority', () => {
  describe('getQuadrant', () => {
    it('중요하고 긴급한 경우 DO_FIRST를 반환해야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.HIGH, UrgencyLevel.HIGH);
      expect(priority.getQuadrant()).toBe(PriorityQuadrant.DO_FIRST);
    });

    it('중요하지만 긴급하지 않은 경우 SCHEDULE을 반환해야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.HIGH, UrgencyLevel.LOW);
      expect(priority.getQuadrant()).toBe(PriorityQuadrant.SCHEDULE);
    });

    it('긴급하지만 중요하지 않은 경우 DELEGATE를 반환해야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.LOW, UrgencyLevel.HIGH);
      expect(priority.getQuadrant()).toBe(PriorityQuadrant.DELEGATE);
    });

    it('중요하지도 긴급하지도 않은 경우 ELIMINATE를 반환해야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.LOW, UrgencyLevel.LOW);
      expect(priority.getQuadrant()).toBe(PriorityQuadrant.ELIMINATE);
    });
  });

  describe('getScore', () => {
    it('높은 중요도와 높은 긴급도의 경우 높은 점수를 반환해야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.HIGH, UrgencyLevel.HIGH);
      expect(priority.getScore()).toBe(100);
    });

    it('낮은 중요도와 낮은 긴급도의 경우 낮은 점수를 반환해야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.LOW, UrgencyLevel.LOW);
      expect(priority.getScore()).toBe(25);
    });

    it('중요도에 더 높은 가중치가 적용되어야 한다', () => {
      const highImportanceLowUrgency = new TodoPriority(ImportanceLevel.HIGH, UrgencyLevel.LOW);
      const lowImportanceHighUrgency = new TodoPriority(ImportanceLevel.LOW, UrgencyLevel.HIGH);
      
      expect(highImportanceLowUrgency.getScore()).toBeGreaterThan(lowImportanceHighUrgency.getScore());
    });

    it('중간 값들의 점수가 올바르게 계산되어야 한다', () => {
      const priority = new TodoPriority(ImportanceLevel.MEDIUM, UrgencyLevel.MEDIUM);
      expect(priority.getScore()).toBe(50); // (50 * 0.6) + (50 * 0.4) = 50
    });
  });
});

