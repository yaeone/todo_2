/**
 * 홈 페이지 컴포넌트
 * 오늘의 추천 할 일과 진행 현황을 표시하는 메인 화면
 */

import React, { useState, useEffect } from 'react';
import { TodayRecommendations } from '../components/TodayRecommendations';
import { TodayRecommendation, GetTodayRecommendationsUseCase } from '../../application/use-cases/GetTodayRecommendationsUseCase';
import { CompleteTodoUseCase, CompletionFeedback } from '../../application/use-cases/CompleteTodoUseCase';
import { LocalStorageTodoRepository } from '../../infrastructure/repositories/LocalStorageTodoRepository';

export const HomePage: React.FC = () => {
  const [recommendations, setRecommendations] = useState<TodayRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<CompletionFeedback | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // Use Cases 인스턴스 생성
  const todoRepository = new LocalStorageTodoRepository();
  const getTodayRecommendationsUseCase = new GetTodayRecommendationsUseCase(todoRepository);
  const completeTodoUseCase = new CompleteTodoUseCase(todoRepository);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      setIsLoading(true);
      const todayRecommendations = await getTodayRecommendationsUseCase.execute();
      setRecommendations(todayRecommendations);
    } catch (error) {
      console.error('추천 할 일을 불러오는 중 오류가 발생했습니다:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async (todoId: string) => {
    try {
      const completionFeedback = await completeTodoUseCase.execute(todoId);
      setFeedback(completionFeedback);
      setShowFeedback(true);
      
      // 추천 목록 새로고침
      await loadRecommendations();
      
      // 3초 후 피드백 숨기기
      setTimeout(() => {
        setShowFeedback(false);
      }, 3000);
    } catch (error) {
      console.error('할 일 완료 처리 중 오류가 발생했습니다:', error);
      alert('할 일 완료 처리 중 오류가 발생했습니다.');
    }
  };

  const handleConfirmToday = (todoIds: string[]) => {
    // MVP에서는 단순히 선택된 할 일들을 로컬 스토리지에 저장
    // 실제 서비스에서는 서버에 저장하거나 더 복잡한 로직 구현
    localStorage.setItem('today_confirmed_todos', JSON.stringify(todoIds));
    console.log('오늘 할 일로 확정된 Todo IDs:', todoIds);
  };

  const getTodayStats = () => {
    const incompleteTodos = recommendations.filter(rec => !rec.todo.isCompleted);
    const completedTodos = recommendations.filter(rec => rec.todo.isCompleted);
    const totalTodos = recommendations.length;
    const completionRate = totalTodos > 0 ? Math.round((completedTodos.length / totalTodos) * 100) : 0;

    return {
      total: totalTodos,
      completed: completedTodos.length,
      incomplete: incompleteTodos.length,
      completionRate
    };
  };

  const stats = getTodayStats();

  return (
    <div className="home-page">
      {/* 피드백 알림 */}
      {showFeedback && feedback && (
        <div className="feedback-notification">
          <div className="feedback-content">
            <h3>🎉 할 일 완료!</h3>
            <p>{feedback.message}</p>
            <div className="feedback-stats">
              <span>오늘 완료율: {feedback.completionRate}%</span>
              {feedback.streak > 1 && <span>연속 {feedback.streak}일 달성!</span>}
            </div>
          </div>
        </div>
      )}

      {/* 페이지 헤더 */}
      <div className="page-header">
        <h1>Prioritask</h1>
        <p className="page-subtitle">우선순위 기반 할 일 관리</p>
      </div>

      {/* 오늘의 진행 현황 */}
      <div className="today-stats">
        <h2>📈 오늘의 진행 현황</h2>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">전체</span>
            <span className="stat-value">{stats.total}개</span>
          </div>
          <div className="stat-item completed">
            <span className="stat-label">완료</span>
            <span className="stat-value">{stats.completed}개</span>
          </div>
          <div className="stat-item incomplete">
            <span className="stat-label">진행중</span>
            <span className="stat-value">{stats.incomplete}개</span>
          </div>
          <div className="stat-item rate">
            <span className="stat-label">완료율</span>
            <span className="stat-value">{stats.completionRate}%</span>
          </div>
        </div>
        
        {stats.total > 0 && (
          <div className="progress-overview">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 오늘의 추천 할 일 */}
      <TodayRecommendations
        recommendations={recommendations}
        onComplete={handleComplete}
        onConfirmToday={handleConfirmToday}
        isLoading={isLoading}
      />

      {/* 빠른 액션 */}
      <div className="quick-actions">
        <button 
          onClick={() => window.location.hash = '#/add'}
          className="quick-action-button primary"
        >
          ➕ 새 할 일 추가
        </button>
        <button 
          onClick={() => window.location.hash = '#/todos'}
          className="quick-action-button"
        >
          📋 전체 할 일 보기
        </button>
        <button 
          onClick={() => window.location.hash = '#/report'}
          className="quick-action-button"
        >
          📊 주간 리포트
        </button>
      </div>
    </div>
  );
};

