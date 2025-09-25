/**
 * LocalStorage를 사용한 TodoRepository 구현
 * Clean Architecture의 Infrastructure 계층
 * MVP에서는 간단한 로컬 스토리지 사용
 */

import { Todo } from '../../domain/entities/Todo';
import { TodoRepository } from '../../domain/repositories/TodoRepository';

const STORAGE_KEY = 'prioritask_todos';

export class LocalStorageTodoRepository implements TodoRepository {
  
  async findAll(): Promise<Todo[]> {
    const todos = this.getTodosFromStorage();
    return todos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async findById(id: string): Promise<Todo | null> {
    const todos = this.getTodosFromStorage();
    return todos.find(todo => todo.id === id) || null;
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Todo[]> {
    const todos = this.getTodosFromStorage();
    return todos.filter(todo => {
      const createdAt = new Date(todo.createdAt);
      return createdAt >= startDate && createdAt <= endDate;
    });
  }

  async findByCompleted(isCompleted: boolean): Promise<Todo[]> {
    const todos = this.getTodosFromStorage();
    return todos.filter(todo => todo.isCompleted === isCompleted);
  }

  async findByTags(tags: string[]): Promise<Todo[]> {
    const todos = this.getTodosFromStorage();
    return todos.filter(todo => 
      tags.some(tag => todo.tags.includes(tag))
    );
  }

  async save(todo: Todo): Promise<Todo> {
    const todos = this.getTodosFromStorage();
    const todoToSave = this.convertDatesToStrings(todo);
    todos.push(todoToSave);
    this.saveTodosToStorage(todos);
    return this.convertDatesFromStrings(todoToSave);
  }

  async update(todo: Todo): Promise<Todo> {
    const todos = this.getTodosFromStorage();
    const index = todos.findIndex(t => t.id === todo.id);
    
    if (index === -1) {
      throw new Error('할 일을 찾을 수 없습니다.');
    }

    const todoToSave = this.convertDatesToStrings(todo);
    todos[index] = todoToSave;
    this.saveTodosToStorage(todos);
    return this.convertDatesFromStrings(todoToSave);
  }

  async delete(id: string): Promise<void> {
    const todos = this.getTodosFromStorage();
    const filteredTodos = todos.filter(todo => todo.id !== id);
    this.saveTodosToStorage(filteredTodos);
  }

  private getTodosFromStorage(): any[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      
      const todos = JSON.parse(data);
      return todos.map((todo: any) => this.convertDatesFromStrings(todo));
    } catch (error) {
      console.error('스토리지에서 할 일 목록을 불러오는 중 오류가 발생했습니다:', error);
      return [];
    }
  }

  private saveTodosToStorage(todos: any[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error('스토리지에 할 일 목록을 저장하는 중 오류가 발생했습니다:', error);
      throw new Error('할 일을 저장할 수 없습니다.');
    }
  }

  private convertDatesToStrings(todo: Todo): any {
    return {
      ...todo,
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
      dueDate: todo.dueDate?.toISOString(),
      completedAt: todo.completedAt?.toISOString()
    };
  }

  private convertDatesFromStrings(todo: any): Todo {
    return {
      ...todo,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
      dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      completedAt: todo.completedAt ? new Date(todo.completedAt) : undefined
    };
  }
}

