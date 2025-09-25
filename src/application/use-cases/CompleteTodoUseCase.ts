/**
 * Todo 완료 처리 Use Case
 * 할 일 완료 시 비즈니스 로직과 피드백 처리
 */

import { Todo } from '../../domain/entities/Todo';
import { TodoRepository } from '../../domain/repositories/TodoRepository';

export interface CompletionFeedback {
  message: string;
  completionRate: number;
  streak: number; // 연속 완료 일수
}

export class CompleteTodoUseCase {
  constructor(private todoRepository: TodoRepository) {}

  async execute(todoId: string): Promise<CompletionFeedback> {
    // Todo 조회
    const todo = await this.todoRepository.findById(todoId);
    if (!todo) {
      throw new Error('할 일을 찾을 수 없습니다.');
    }

    if (todo.isCompleted) {
      throw new Error('이미 완료된 할 일입니다.');
    }

    // Todo 완료 처리
    const completedTodo: Todo = {
      ...todo,
      isCompleted: true,
      completedAt: new Date(),
      updatedAt: new Date()
    };

    await this.todoRepository.update(completedTodo);

    // 피드백 생성
    const feedback = await this.generateCompletionFeedback(completedTodo);
    
    return feedback;
  }

  private async generateCompletionFeedback(completedTodo: Todo): Promise<CompletionFeedback> {
    // 오늘 완료한 할 일들 조회
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
    
    const todayTodos = await this.todoRepository.findByDateRange(startOfDay, endOfDay);
    const todayCompleted = todayTodos.filter(todo => todo.isCompleted).length;
    const todayTotal = todayTodos.length;
    
    const completionRate = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 100;

    // 격려 메시지 생성
    const message = this.generateEncouragementMessage(completedTodo, completionRate);

    // TODO: 실제로는 연속 완료 일수를 계산해야 하지만 MVP에서는 간단히 처리
    const streak = 1;

    return {
      message,
      completionRate,
      streak
    };
  }

  private generateEncouragementMessage(todo: Todo, completionRate: number): string {
    const messages = [
      '훌륭합니다! 한 걸음 더 나아갔네요! 🎉',
      '잘하고 있어요! 꾸준히 실행하는 것이 가장 중요해요! 💪',
      '완료! 오늘도 생산적인 하루를 보내고 있네요! ⭐',
      '좋아요! 작은 성취가 모여 큰 변화를 만들어요! 🌟',
      '성공! 계속 이런 식으로 해나가세요! 🚀'
    ];

    let baseMessage = messages[Math.floor(Math.random() * messages.length)];
    
    if (completionRate >= 80) {
      baseMessage += ' 오늘 목표 달성률이 높네요!';
    } else if (completionRate >= 50) {
      baseMessage += ' 오늘 절반 이상 달성했어요!';
    }

    return baseMessage;
  }
}

