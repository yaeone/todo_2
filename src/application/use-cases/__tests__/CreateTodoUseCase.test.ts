/**
 * CreateTodoUseCase 테스트
 * 할 일 생성 로직의 비즈니스 규칙 검증
 */

import { CreateTodoUseCase, CreateTodoRequest } from '../CreateTodoUseCase';
import { TodoRepository } from '../../../domain/repositories/TodoRepository';
import { Todo, ImportanceLevel, UrgencyLevel } from '../../../domain/entities/Todo';

// Mock Repository
class MockTodoRepository implements TodoRepository {
  private todos: Todo[] = [];

  async findAll(): Promise<Todo[]> {
    return [...this.todos];
  }

  async findById(id: string): Promise<Todo | null> {
    return this.todos.find(todo => todo.id === id) || null;
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Todo[]> {
    return this.todos.filter(todo => 
      todo.createdAt >= startDate && todo.createdAt <= endDate
    );
  }

  async findByCompleted(isCompleted: boolean): Promise<Todo[]> {
    return this.todos.filter(todo => todo.isCompleted === isCompleted);
  }

  async findByTags(tags: string[]): Promise<Todo[]> {
    return this.todos.filter(todo => 
      tags.some(tag => todo.tags.includes(tag))
    );
  }

  async save(todo: Todo): Promise<Todo> {
    this.todos.push(todo);
    return todo;
  }

  async update(todo: Todo): Promise<Todo> {
    const index = this.todos.findIndex(t => t.id === todo.id);
    if (index >= 0) {
      this.todos[index] = todo;
    }
    return todo;
  }

  async delete(id: string): Promise<void> {
    this.todos = this.todos.filter(todo => todo.id !== id);
  }

  // 테스트용 헬퍼 메서드
  clear(): void {
    this.todos = [];
  }
}

describe('CreateTodoUseCase', () => {
  let useCase: CreateTodoUseCase;
  let mockRepository: MockTodoRepository;

  beforeEach(() => {
    mockRepository = new MockTodoRepository();
    useCase = new CreateTodoUseCase(mockRepository);
  });

  describe('성공 케이스', () => {
    it('유효한 요청으로 할 일을 생성해야 한다', async () => {
      const request: CreateTodoRequest = {
        title: '테스트 할 일',
        memo: '테스트 메모',
        importance: ImportanceLevel.HIGH,
        urgency: UrgencyLevel.MEDIUM,
        tags: ['테스트', '프로젝트']
      };

      const result = await useCase.execute(request);

      expect(result.id).toBeDefined();
      expect(result.title).toBe('테스트 할 일');
      expect(result.memo).toBe('테스트 메모');
      expect(result.importance).toBe(ImportanceLevel.HIGH);
      expect(result.urgency).toBe(UrgencyLevel.MEDIUM);
      expect(result.tags).toEqual(['테스트', '프로젝트']);
      expect(result.isCompleted).toBe(false);
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('선택적 필드 없이도 할 일을 생성해야 한다', async () => {
      const request: CreateTodoRequest = {
        title: '간단한 할 일',
        importance: ImportanceLevel.LOW,
        urgency: UrgencyLevel.LOW,
        tags: []
      };

      const result = await useCase.execute(request);

      expect(result.title).toBe('간단한 할 일');
      expect(result.memo).toBeUndefined();
      expect(result.dueDate).toBeUndefined();
      expect(result.tags).toEqual([]);
    });

    it('제목의 앞뒤 공백을 제거해야 한다', async () => {
      const request: CreateTodoRequest = {
        title: '  공백이 있는 제목  ',
        importance: ImportanceLevel.MEDIUM,
        urgency: UrgencyLevel.MEDIUM,
        tags: []
      };

      const result = await useCase.execute(request);

      expect(result.title).toBe('공백이 있는 제목');
    });

    it('빈 태그를 필터링해야 한다', async () => {
      const request: CreateTodoRequest = {
        title: '태그 테스트',
        importance: ImportanceLevel.LOW,
        urgency: UrgencyLevel.LOW,
        tags: ['유효한태그', '', '  ', '또다른태그']
      };

      const result = await useCase.execute(request);

      expect(result.tags).toEqual(['유효한태그', '또다른태그']);
    });
  });

  describe('실패 케이스', () => {
    it('빈 제목인 경우 에러를 발생시켜야 한다', async () => {
      const request: CreateTodoRequest = {
        title: '',
        importance: ImportanceLevel.LOW,
        urgency: UrgencyLevel.LOW,
        tags: []
      };

      await expect(useCase.execute(request)).rejects.toThrow('할 일 제목은 필수입니다.');
    });

    it('공백만 있는 제목인 경우 에러를 발생시켜야 한다', async () => {
      const request: CreateTodoRequest = {
        title: '   ',
        importance: ImportanceLevel.LOW,
        urgency: UrgencyLevel.LOW,
        tags: []
      };

      await expect(useCase.execute(request)).rejects.toThrow('할 일 제목은 필수입니다.');
    });

    it('제목이 100자를 초과하는 경우 에러를 발생시켜야 한다', async () => {
      const longTitle = 'a'.repeat(101);
      const request: CreateTodoRequest = {
        title: longTitle,
        importance: ImportanceLevel.LOW,
        urgency: UrgencyLevel.LOW,
        tags: []
      };

      await expect(useCase.execute(request)).rejects.toThrow('할 일 제목은 100자를 초과할 수 없습니다.');
    });
  });
});

