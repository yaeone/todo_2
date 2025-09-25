/**
 * Todo 아이템 컴포넌트
 * 개별 할 일을 표시하고 완료 체크 등의 기능 제공
 */

import React from 'react';
import { Todo, TodoPriority, PriorityQuadrant } from '../../domain/entities/Todo';
import { format } from 'date-fns';

interface TodoItemProps {
  todo: Todo;
  onComplete: (todoId: string) => Promise<void>;
  onEdit?: (todo: Todo) => void;
  onDelete?: (todoId: string) => void;
  showPriority?: boolean;
}

export const TodoItem: React.FC<TodoItemProps> = ({ 
  todo, 
  onComplete, 
  onEdit, 
  onDelete, 
  showPriority = true 
}) => {
  const priority = new TodoPriority(todo.importance, todo.urgency);
  const quadrant = priority.getQuadrant();
  const priorityScore = priority.getScore();

  const handleComplete = async () => {
    if (!todo.isCompleted) {
      await onComplete(todo.id);
    }
  };

  const getQuadrantInfo = (quadrant: PriorityQuadrant) => {
    switch (quadrant) {
      case PriorityQuadrant.DO_FIRST:
        return { label: '즉시 실행', className: 'priority-do-first', emoji: '🔥' };
      case PriorityQuadrant.SCHEDULE:
        return { label: '계획 필요', className: 'priority-schedule', emoji: '📅' };
      case PriorityQuadrant.DELEGATE:
        return { label: '위임 가능', className: 'priority-delegate', emoji: '👥' };
      case PriorityQuadrant.ELIMINATE:
        return { label: '후순위', className: 'priority-eliminate', emoji: '⏰' };
      default:
        return { label: '', className: '', emoji: '' };
    }
  };

  const quadrantInfo = getQuadrantInfo(quadrant);

  const formatDate = (date: Date) => {
    return format(date, 'MM/dd');
  };

  const getDueDateStatus = () => {
    if (!todo.dueDate) return null;
    
    const today = new Date();
    const dueDate = new Date(todo.dueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff < 0) {
      return { status: 'overdue', label: '마감일 초과', className: 'due-overdue' };
    } else if (daysDiff === 0) {
      return { status: 'today', label: '오늘 마감', className: 'due-today' };
    } else if (daysDiff <= 3) {
      return { status: 'soon', label: `${daysDiff}일 남음`, className: 'due-soon' };
    }
    
    return null;
  };

  const dueDateStatus = getDueDateStatus();

  return (
    <div className={`todo-item ${todo.isCompleted ? 'completed' : ''} ${quadrantInfo.className}`}>
      <div className="todo-main">
        {/* 완료 체크박스 */}
        <input
          type="checkbox"
          checked={todo.isCompleted}
          onChange={handleComplete}
          className="todo-checkbox"
          disabled={todo.isCompleted}
        />

        {/* 할 일 내용 */}
        <div className="todo-content">
          <h3 className="todo-title">{todo.title}</h3>
          {todo.memo && <p className="todo-memo">{todo.memo}</p>}
          
          {/* 메타 정보 */}
          <div className="todo-meta">
            {/* 우선순위 정보 */}
            {showPriority && (
              <span className={`priority-badge ${quadrantInfo.className}`}>
                {quadrantInfo.emoji} {quadrantInfo.label} (점수: {priorityScore})
              </span>
            )}
            
            {/* 마감일 정보 */}
            {todo.dueDate && (
              <span className={`due-date ${dueDateStatus?.className || ''}`}>
                📅 {formatDate(todo.dueDate)}
                {dueDateStatus && ` (${dueDateStatus.label})`}
              </span>
            )}
            
            {/* 태그 */}
            {todo.tags.length > 0 && (
              <div className="todo-tags">
                {todo.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="todo-actions">
          {onEdit && !todo.isCompleted && (
            <button
              onClick={() => onEdit(todo)}
              className="action-button edit"
              title="수정"
            >
              ✏️
            </button>
          )}
          
          {onDelete && (
            <button
              onClick={() => onDelete(todo.id)}
              className="action-button delete"
              title="삭제"
            >
              🗑️
            </button>
          )}
        </div>
      </div>

      {/* 완료 시간 */}
      {todo.isCompleted && todo.completedAt && (
        <div className="completion-info">
          ✅ {format(todo.completedAt, 'MM/dd HH:mm')}에 완료
        </div>
      )}
    </div>
  );
};

