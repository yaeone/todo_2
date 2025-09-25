/**
 * Todo 생성 Use Case
 * 비즈니스 로직을 담은 Application Layer
 */

import { v4 as uuidv4 } from 'uuid';
import { Todo, ImportanceLevel, UrgencyLevel } from '../../domain/entities/Todo';
import { TodoRepository } from '../../domain/repositories/TodoRepository';

export interface CreateTodoRequest {
  title: string;
  memo?: string;
  dueDate?: Date;
  importance: ImportanceLevel;
  urgency: UrgencyLevel;
  tags: string[];
}

export class CreateTodoUseCase {
  constructor(private todoRepository: TodoRepository) {}

  async execute(request: CreateTodoRequest): Promise<Todo> {
    // 입력 검증
    if (!request.title || request.title.trim() === '') {
      throw new Error('할 일 제목은 필수입니다.');
    }

    if (request.title.length > 100) {
      throw new Error('할 일 제목은 100자를 초과할 수 없습니다.');
    }

    // Todo 엔티티 생성
    const now = new Date();
    const todo: Todo = {
      id: uuidv4(),
      title: request.title.trim(),
      memo: request.memo?.trim() || undefined,
      dueDate: request.dueDate,
      importance: request.importance,
      urgency: request.urgency,
      tags: request.tags.filter(tag => tag.trim() !== ''),
      isCompleted: false,
      createdAt: now,
      updatedAt: now
    };

    // 저장
    return await this.todoRepository.save(todo);
  }
}

