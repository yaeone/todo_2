/**
 * 할 일 추가 페이지
 * TodoForm 컴포넌트를 사용하여 새로운 할 일을 등록
 */

import React, { useState } from 'react';
import { TodoForm } from '../components/TodoForm';
import { CreateTodoUseCase, CreateTodoRequest } from '../../application/use-cases/CreateTodoUseCase';
import { LocalStorageTodoRepository } from '../../infrastructure/repositories/LocalStorageTodoRepository';

export const AddTodoPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Use Case 인스턴스 생성
  const todoRepository = new LocalStorageTodoRepository();
  const createTodoUseCase = new CreateTodoUseCase(todoRepository);

  const handleSubmit = async (request: CreateTodoRequest) => {
    try {
      setIsLoading(true);
      setSuccessMessage(null);
      
      const createdTodo = await createTodoUseCase.execute(request);
      
      setSuccessMessage(`"${createdTodo.title}" 할 일이 성공적으로 등록되었습니다!`);
      
      // 3초 후 성공 메시지 숨기기
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      
    } catch (error) {
      console.error('할 일 등록 중 오류가 발생했습니다:', error);
      throw error; // TodoForm에서 에러 처리
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    window.history.back();
  };

  const handleGoToHome = () => {
    window.location.hash = '#/';
  };

  const handleGoToTodos = () => {
    window.location.hash = '#/todos';
  };

  return (
    <div className="add-todo-page">
      {/* 페이지 헤더 */}
      <div className="page-header">
        <h1>새로운 할 일 등록</h1>
        <p className="page-subtitle">중요도와 긴급도를 설정하여 우선순위를 자동으로 계산해드려요</p>
      </div>

      {/* 성공 메시지 */}
      {successMessage && (
        <div className="success-notification">
          <div className="success-content">
            <span className="success-icon">✅</span>
            <span className="success-text">{successMessage}</span>
          </div>
          <div className="success-actions">
            <button onClick={handleGoToHome} className="success-button">
              홈으로 가기
            </button>
            <button onClick={handleGoToTodos} className="success-button">
              전체 목록 보기
            </button>
          </div>
        </div>
      )}

      {/* 할 일 등록 폼 */}
      <div className="form-container">
        <TodoForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </div>

      {/* 우선순위 가이드 */}
      <div className="priority-guide">
        <h3>📚 우선순위 가이드</h3>
        <div className="guide-grid">
          <div className="guide-item do-first">
            <div className="guide-header">
              <span className="guide-emoji">🔥</span>
              <span className="guide-title">즉시 실행</span>
            </div>
            <p>중요하고 긴급한 일</p>
            <small>중요도: 높음 + 긴급도: 높음</small>
          </div>
          
          <div className="guide-item schedule">
            <div className="guide-header">
              <span className="guide-emoji">📅</span>
              <span className="guide-title">계획 필요</span>
            </div>
            <p>중요하지만 긴급하지 않은 일</p>
            <small>중요도: 높음 + 긴급도: 낮음</small>
          </div>
          
          <div className="guide-item delegate">
            <div className="guide-header">
              <span className="guide-emoji">👥</span>
              <span className="guide-title">위임 가능</span>
            </div>
            <p>긴급하지만 중요하지 않은 일</p>
            <small>중요도: 낮음 + 긴급도: 높음</small>
          </div>
          
          <div className="guide-item eliminate">
            <div className="guide-header">
              <span className="guide-emoji">⏰</span>
              <span className="guide-title">후순위</span>
            </div>
            <p>중요하지도 긴급하지도 않은 일</p>
            <small>중요도: 낮음 + 긴급도: 낮음</small>
          </div>
        </div>
      </div>

      {/* 팁 섹션 */}
      <div className="tips-section">
        <h3>💡 할 일 등록 팁</h3>
        <ul className="tips-list">
          <li>제목은 구체적이고 명확하게 작성하세요</li>
          <li>마감일이 있는 경우 반드시 설정하여 우선순위를 정확히 계산하세요</li>
          <li>태그를 활용하여 프로젝트별, 영역별로 분류하세요</li>
          <li>중요도는 '내 목표에 얼마나 중요한가?'를 기준으로 판단하세요</li>
          <li>긴급도는 '언제까지 완료해야 하는가?'를 기준으로 판단하세요</li>
        </ul>
      </div>
    </div>
  );
};

