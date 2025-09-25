/**
 * Todo Repository 인터페이스
 * Clean Architecture의 Repository Pattern 구현
 * 데이터 접근 계층의 추상화
 */

import { Todo } from '../entities/Todo';

export interface TodoRepository {
  findAll(): Promise<Todo[]>;
  findById(id: string): Promise<Todo | null>;
  findByDateRange(startDate: Date, endDate: Date): Promise<Todo[]>;
  findByCompleted(isCompleted: boolean): Promise<Todo[]>;
  findByTags(tags: string[]): Promise<Todo[]>;
  save(todo: Todo): Promise<Todo>;
  update(todo: Todo): Promise<Todo>;
  delete(id: string): Promise<void>;
}

