/**
 * 리포트 페이지
 * 주간/월간 성과 분석과 피드백을 제공
 */

import React, { useState, useEffect } from 'react';
import { WeeklyReportView } from '../components/WeeklyReportView';
import { WeeklyReport } from '../../domain/entities/WeeklyReport';
import { GenerateWeeklyReportUseCase } from '../../application/use-cases/GenerateWeeklyReportUseCase';
import { LocalStorageTodoRepository } from '../../infrastructure/repositories/LocalStorageTodoRepository';
import { addWeeks, subWeeks, format } from 'date-fns';

export const ReportPage: React.FC = () => {
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState(new Date());

  // Use Case
  const todoRepository = new LocalStorageTodoRepository();
  const generateWeeklyReportUseCase = new GenerateWeeklyReportUseCase(todoRepository);

  useEffect(() => {
    loadReport();
  }, [currentWeek]);

  const loadReport = async () => {
    try {
      setIsLoading(true);
      const weeklyReport = await generateWeeklyReportUseCase.execute(currentWeek);
      setReport(weeklyReport);
    } catch (error) {
      console.error('리포트 생성 중 오류가 발생했습니다:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const goToPreviousWeek = () => {
    setCurrentWeek(prev => subWeeks(prev, 1));
  };

  const goToNextWeek = () => {
    const nextWeek = addWeeks(currentWeek, 1);
    const today = new Date();
    
    // 미래 주로는 이동하지 않음
    if (nextWeek <= today) {
      setCurrentWeek(nextWeek);
    }
  };

  const goToCurrentWeek = () => {
    setCurrentWeek(new Date());
  };

  const isCurrentWeek = () => {
    const today = new Date();
    const weekStart = report?.weekStartDate;
    const weekEnd = report?.weekEndDate;
    
    if (!weekStart || !weekEnd) return false;
    
    return today >= weekStart && today <= weekEnd;
  };

  const canGoToNextWeek = () => {
    const nextWeek = addWeeks(currentWeek, 1);
    const today = new Date();
    return nextWeek <= today;
  };

  return (
    <div className="report-page">
      {/* 페이지 헤더 */}
      <div className="page-header">
        <h1>📊 성과 리포트</h1>
        <p className="page-subtitle">주간 단위로 성과를 분석하고 패턴을 파악해보세요</p>
      </div>

      {/* 주간 네비게이션 */}
      <div className="week-navigation">
        <button 
          onClick={goToPreviousWeek}
          className="week-nav-button"
        >
          ← 이전 주
        </button>
        
        <div className="current-week-info">
          <span className="week-label">
            {report && (
              <>
                {format(report.weekStartDate, 'MM/dd')} ~ {format(report.weekEndDate, 'MM/dd')}
                {isCurrentWeek() && <span className="current-badge">현재 주</span>}
              </>
            )}
          </span>
        </div>
        
        <button 
          onClick={goToNextWeek}
          className="week-nav-button"
          disabled={!canGoToNextWeek()}
        >
          다음 주 →
        </button>
      </div>

      {/* 현재 주로 이동 버튼 */}
      {!isCurrentWeek() && (
        <div className="quick-nav">
          <button 
            onClick={goToCurrentWeek}
            className="current-week-button"
          >
            📅 현재 주로 이동
          </button>
        </div>
      )}

      {/* 리포트 내용 */}
      {report ? (
        <WeeklyReportView report={report} isLoading={isLoading} />
      ) : (
        <div className="report-placeholder">
          {isLoading ? (
            <p>리포트를 생성하는 중...</p>
          ) : (
            <div>
              <p>📊 해당 주의 데이터가 없습니다.</p>
              <p>할 일을 등록하고 완료하면 리포트가 생성됩니다.</p>
            </div>
          )}
        </div>
      )}

      {/* 인사이트 및 팁 */}
      {report && report.totalTodos > 0 && (
        <div className="insights-section">
          <h3>💡 인사이트 및 개선 팁</h3>
          <div className="insights-grid">
            
            {/* 완료율 기반 팁 */}
            {report.completionRate < 60 && (
              <div className="insight-card">
                <h4>완료율 개선</h4>
                <p>완료율이 다소 낮습니다. 할 일을 작고 구체적인 단위로 나누어보세요.</p>
              </div>
            )}

            {/* 우선순위 분포 기반 팁 */}
            {report.quadrantDistribution.do_first > report.totalTodos * 0.5 && (
              <div className="insight-card">
                <h4>우선순위 관리</h4>
                <p>긴급하고 중요한 일이 많습니다. 계획적인 일정 관리를 통해 예방해보세요.</p>
              </div>
            )}

            {report.quadrantDistribution.eliminate > report.totalTodos * 0.3 && (
              <div className="insight-card">
                <h4>할 일 정리</h4>
                <p>후순위 일들이 많습니다. 정말 필요한 일인지 다시 검토해보세요.</p>
              </div>
            )}

            {/* 생산성 패턴 팁 */}
            {report.mostProductiveDay !== '데이터 없음' && (
              <div className="insight-card">
                <h4>생산성 패턴</h4>
                <p>{report.mostProductiveDay}에 가장 생산적이었습니다. 이 패턴을 활용해보세요.</p>
              </div>
            )}

            {/* 일반적인 격려 */}
            <div className="insight-card">
              <h4>꾸준함의 힘</h4>
              <p>매일 조금씩이라도 꾸준히 실행하는 것이 가장 중요합니다. 화이팅!</p>
            </div>
          </div>
        </div>
      )}

      {/* 빠른 액션 */}
      <div className="quick-actions">
        <button 
          onClick={() => window.location.hash = '#/'}
          className="quick-action-button"
        >
          🏠 홈으로 가기
        </button>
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
      </div>
    </div>
  );
};

