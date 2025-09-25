/**
 * 전체 할 일 목록 페이지
 * 필터링, 정렬 기능과 함께 모든 할 일을 표시
 */

import React, { useState, useEffect } from 'react';
import { TodoItem } from '../components/TodoItem';
import { Todo, ImportanceLevel, UrgencyLevel, PriorityQuadrant, TodoPriority } from '../../domain/entities/Todo';
import { CompleteTodoUseCase } from '../../application/use-cases/CompleteTodoUseCase';
import { LocalStorageTodoRepository } from '../../infrastructure/repositories/LocalStorageTodoRepository';

type FilterType = 'all' | 'incomplete' | 'completed' | PriorityQuadrant;
type SortType = 'priority' | 'dueDate' | 'createdAt' | 'title';

export const TodoListPage: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filteredTodos, setFilteredTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('priority');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Use Cases
  const todoRepository = new LocalStorageTodoRepository();
  const completeTodoUseCase = new CompleteTodoUseCase(todoRepository);

  useEffect(() => {
    loadTodos();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [todos, filter, sortBy, selectedTags, searchQuery]);

  const loadTodos = async () => {
    try {
      setIsLoading(true);
      const allTodos = await todoRepository.findAll();
      setTodos(allTodos);
    } catch (error) {
      console.error('할 일 목록을 불러오는 중 오류가 발생했습니다:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async (todoId: string) => {
    try {
      await completeTodoUseCase.execute(todoId);
      await loadTodos(); // 목록 새로고침
    } catch (error) {
      console.error('할 일 완료 처리 중 오류가 발생했습니다:', error);
      alert('할 일 완료 처리 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (todoId: string) => {
    if (window.confirm('정말로 이 할 일을 삭제하시겠습니까?')) {
      try {
        await todoRepository.delete(todoId);
        await loadTodos();
      } catch (error) {
        console.error('할 일 삭제 중 오류가 발생했습니다:', error);
        alert('할 일 삭제 중 오류가 발생했습니다.');
      }
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...todos];

    // 검색 필터
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(query) ||
        (todo.memo && todo.memo.toLowerCase().includes(query)) ||
        todo.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // 상태 필터
    if (filter === 'incomplete') {
      filtered = filtered.filter(todo => !todo.isCompleted);
    } else if (filter === 'completed') {
      filtered = filtered.filter(todo => todo.isCompleted);
    } else if (Object.values(PriorityQuadrant).includes(filter as PriorityQuadrant)) {
      filtered = filtered.filter(todo => {
        const priority = new TodoPriority(todo.importance, todo.urgency);
        return priority.getQuadrant() === filter;
      });
    }

    // 태그 필터
    if (selectedTags.length > 0) {
      filtered = filtered.filter(todo =>
        selectedTags.some(tag => todo.tags.includes(tag))
      );
    }

    // 정렬
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority': {
          const priorityA = new TodoPriority(a.importance, a.urgency).getScore();
          const priorityB = new TodoPriority(b.importance, b.urgency).getScore();
          return priorityB - priorityA; // 높은 우선순위부터
        }
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.getTime() - b.dueDate.getTime();
        }
        case 'createdAt':
          return b.createdAt.getTime() - a.createdAt.getTime(); // 최신 순
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredTodos(filtered);
  };

  const getAllTags = () => {
    const tagSet = new Set<string>();
    todos.forEach(todo => {
      todo.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const getFilterName = (filter: FilterType) => {
    switch (filter) {
      case 'all':
        return '전체';
      case 'incomplete':
        return '미완료';
      case 'completed':
        return '완료';
      case PriorityQuadrant.DO_FIRST:
        return '즉시 실행';
      case PriorityQuadrant.SCHEDULE:
        return '계획 필요';
      case PriorityQuadrant.DELEGATE:
        return '위임 가능';
      case PriorityQuadrant.ELIMINATE:
        return '후순위';
      default:
        return '';
    }
  };

  const getSortName = (sort: SortType) => {
    switch (sort) {
      case 'priority':
        return '우선순위순';
      case 'dueDate':
        return '마감일순';
      case 'createdAt':
        return '생성일순';
      case 'title':
        return '제목순';
      default:
        return '';
    }
  };

  const allTags = getAllTags();
  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.isCompleted).length,
    incomplete: todos.filter(t => !t.isCompleted).length,
    filtered: filteredTodos.length
  };

  if (isLoading) {
    return (
      <div className="todo-list-page loading">
        <h1>할 일 목록</h1>
        <p>할 일 목록을 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="todo-list-page">
      {/* 페이지 헤더 */}
      <div className="page-header">
        <h1>📋 할 일 목록</h1>
        <div className="stats-summary">
          <span>전체 {stats.total}개</span>
          <span>완료 {stats.completed}개</span>
          <span>미완료 {stats.incomplete}개</span>
          {filter !== 'all' && <span>필터된 결과 {stats.filtered}개</span>}
        </div>
      </div>

      {/* 검색 및 필터 */}
      <div className="controls">
        {/* 검색 */}
        <div className="search-section">
          <input
            type="text"
            placeholder="제목, 메모, 태그로 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {/* 필터 및 정렬 */}
        <div className="filter-sort-section">
          <div className="filter-group">
            <label>필터:</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value as FilterType)}>
              <option value="all">전체</option>
              <option value="incomplete">미완료</option>
              <option value="completed">완료</option>
              <optgroup label="우선순위별">
                <option value={PriorityQuadrant.DO_FIRST}>🔥 즉시 실행</option>
                <option value={PriorityQuadrant.SCHEDULE}>📅 계획 필요</option>
                <option value={PriorityQuadrant.DELEGATE}>👥 위임 가능</option>
                <option value={PriorityQuadrant.ELIMINATE}>⏰ 후순위</option>
              </optgroup>
            </select>
          </div>

          <div className="sort-group">
            <label>정렬:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortType)}>
              <option value="priority">우선순위순</option>
              <option value="dueDate">마감일순</option>
              <option value="createdAt">생성일순</option>
              <option value="title">제목순</option>
            </select>
          </div>
        </div>

        {/* 태그 필터 */}
        {allTags.length > 0 && (
          <div className="tag-filter-section">
            <label>태그 필터:</label>
            <div className="tag-filters">
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`tag-filter ${selectedTags.includes(tag) ? 'active' : ''}`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 현재 필터 표시 */}
      <div className="active-filters">
        <span>현재 보기: {getFilterName(filter)}</span>
        <span>정렬: {getSortName(sortBy)}</span>
        {selectedTags.length > 0 && (
          <span>태그: {selectedTags.map(tag => `#${tag}`).join(', ')}</span>
        )}
      </div>

      {/* 할 일 목록 */}
      <div className="todos-container">
        {filteredTodos.length === 0 ? (
          <div className="empty-state">
            {searchQuery || selectedTags.length > 0 || filter !== 'all' ? (
              <p>🔍 조건에 맞는 할 일이 없습니다.</p>
            ) : (
              <div>
                <p>📝 아직 등록된 할 일이 없습니다.</p>
                <button 
                  onClick={() => window.location.hash = '#/add'}
                  className="primary"
                >
                  첫 번째 할 일 추가하기
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="todos-list">
            {filteredTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onComplete={handleComplete}
                onDelete={handleDelete}
                showPriority={true}
              />
            ))}
          </div>
        )}
      </div>

      {/* 빠른 액션 */}
      <div className="quick-actions">
        <button 
          onClick={() => window.location.hash = '#/add'}
          className="quick-action-button primary"
        >
          ➕ 새 할 일 추가
        </button>
        <button 
          onClick={() => window.location.hash = '#/'}
          className="quick-action-button"
        >
          🏠 홈으로 가기
        </button>
      </div>
    </div>
  );
};

