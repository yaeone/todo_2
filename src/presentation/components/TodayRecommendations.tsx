/**
 * 오늘의 할 일 추천 컴포넌트
 * 아이젠하워 매트릭스 기반으로 추천된 할 일들을 표시
 */

import React, { useState } from 'react';
import { TodayRecommendation } from '../../application/use-cases/GetTodayRecommendationsUseCase';
import { TodoItem } from './TodoItem';

interface TodayRecommendationsProps {
  recommendations: TodayRecommendation[];
  onComplete: (todoId: string) => Promise<void>;
  onConfirmToday?: (todoIds: string[]) => void;
  isLoading?: boolean;
}

export const TodayRecommendations: React.FC<TodayRecommendationsProps> = ({
  recommendations,
  onComplete,
  onConfirmToday,
  isLoading = false
}) => {
  const [selectedTodos, setSelectedTodos] = useState<string[]>([]);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleTodoSelection = (todoId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedTodos(prev => [...prev, todoId]);
    } else {
      setSelectedTodos(prev => prev.filter(id => id !== todoId));
    }
  };

  const handleConfirmToday = () => {
    if (onConfirmToday && selectedTodos.length > 0) {
      onConfirmToday(selectedTodos);
      setIsConfirmed(true);
    }
  };

  const handleSelectAll = () => {
    const incompleteTodos = recommendations
      .filter(rec => !rec.todo.isCompleted)
      .map(rec => rec.todo.id);
    setSelectedTodos(incompleteTodos);
  };

  const handleDeselectAll = () => {
    setSelectedTodos([]);
  };

  if (isLoading) {
    return (
      <div className="today-recommendations loading">
        <h2>오늘의 추천 할 일</h2>
        <p>추천 할 일을 불러오는 중...</p>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="today-recommendations empty">
        <h2>오늘의 추천 할 일</h2>
        <p>🎉 모든 할 일을 완료했거나 등록된 할 일이 없습니다!</p>
      </div>
    );
  }

  const incompleteTodos = recommendations.filter(rec => !rec.todo.isCompleted);
  const completedTodos = recommendations.filter(rec => rec.todo.isCompleted);

  return (
    <div className="today-recommendations">
      <div className="recommendations-header">
        <h2>📋 오늘의 추천 할 일</h2>
        <p className="recommendations-subtitle">
          우선순위와 마감일을 고려하여 오늘 집중할 만한 할 일들을 추천해드려요
        </p>
      </div>

      {incompleteTodos.length > 0 && (
        <div className="incomplete-section">
          <div className="section-header">
            <h3>추천 할 일 ({incompleteTodos.length}개)</h3>
            
            {onConfirmToday && !isConfirmed && (
              <div className="selection-controls">
                <button 
                  onClick={handleSelectAll}
                  className="select-button"
                  disabled={selectedTodos.length === incompleteTodos.length}
                >
                  전체 선택
                </button>
                <button 
                  onClick={handleDeselectAll}
                  className="select-button"
                  disabled={selectedTodos.length === 0}
                >
                  선택 해제
                </button>
                <button 
                  onClick={handleConfirmToday}
                  className="confirm-button primary"
                  disabled={selectedTodos.length === 0}
                >
                  오늘 할 일 확정 ({selectedTodos.length}개)
                </button>
              </div>
            )}
          </div>

          <div className="recommendations-list">
            {incompleteTodos.map((recommendation, index) => (
              <div key={recommendation.todo.id} className="recommendation-item">
                <div className="recommendation-rank">#{index + 1}</div>
                
                <div className="recommendation-content">
                  {onConfirmToday && !isConfirmed && (
                    <input
                      type="checkbox"
                      checked={selectedTodos.includes(recommendation.todo.id)}
                      onChange={(e) => handleTodoSelection(recommendation.todo.id, e.target.checked)}
                      className="recommendation-checkbox"
                    />
                  )}
                  
                  <TodoItem
                    todo={recommendation.todo}
                    onComplete={onComplete}
                    showPriority={false}
                  />
                  
                  <div className="recommendation-reason">
                    <span className="reason-text">💡 {recommendation.reason}</span>
                    <span className="priority-score">우선순위 점수: {recommendation.priorityScore}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {isConfirmed && (
            <div className="confirmation-message">
              ✅ 오늘 할 일이 확정되었습니다! 화이팅! 💪
            </div>
          )}
        </div>
      )}

      {completedTodos.length > 0 && (
        <div className="completed-section">
          <h3>✅ 완료된 할 일 ({completedTodos.length}개)</h3>
          <div className="completed-list">
            {completedTodos.map((recommendation) => (
              <TodoItem
                key={recommendation.todo.id}
                todo={recommendation.todo}
                onComplete={onComplete}
                showPriority={false}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

