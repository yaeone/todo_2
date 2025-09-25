/**
 * 주간 리포트 표시 컴포넌트
 * 사용자의 주간 성과와 패턴을 시각적으로 보여줌
 */

import React from 'react';
import { WeeklyReport } from '../../domain/entities/WeeklyReport';
import { PriorityQuadrant } from '../../domain/entities/Todo';
import { format } from 'date-fns';

interface WeeklyReportViewProps {
  report: WeeklyReport;
  isLoading?: boolean;
}

export const WeeklyReportView: React.FC<WeeklyReportViewProps> = ({ report, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="weekly-report loading">
        <h2>주간 리포트</h2>
        <p>리포트를 생성하는 중...</p>
      </div>
    );
  }

  const getQuadrantName = (quadrant: PriorityQuadrant) => {
    switch (quadrant) {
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

  const getQuadrantEmoji = (quadrant: PriorityQuadrant) => {
    switch (quadrant) {
      case PriorityQuadrant.DO_FIRST:
        return '🔥';
      case PriorityQuadrant.SCHEDULE:
        return '📅';
      case PriorityQuadrant.DELEGATE:
        return '👥';
      case PriorityQuadrant.ELIMINATE:
        return '⏰';
      default:
        return '';
    }
  };

  const getCompletionRateColor = (rate: number) => {
    if (rate >= 80) return 'excellent';
    if (rate >= 60) return 'good';
    if (rate >= 40) return 'average';
    return 'poor';
  };

  const getProgressBarWidth = (value: number, total: number) => {
    return total > 0 ? (value / total) * 100 : 0;
  };

  return (
    <div className="weekly-report">
      <div className="report-header">
        <h2>📊 주간 리포트</h2>
        <p className="report-period">
          {format(report.weekStartDate, 'MM/dd')} ~ {format(report.weekEndDate, 'MM/dd')}
        </p>
      </div>

      {/* 전체 완료율 */}
      <div className="completion-overview">
        <div className={`completion-rate ${getCompletionRateColor(report.completionRate)}`}>
          <h3>전체 완료율</h3>
          <div className="rate-display">
            <span className="rate-number">{report.completionRate}%</span>
            <span className="rate-detail">
              ({report.completedTodos}/{report.totalTodos})
            </span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${report.completionRate}%` }}
            />
          </div>
        </div>

        <div className="daily-average">
          <h4>일일 평균 완료</h4>
          <span className="average-number">{report.averageDailyCompletion}개</span>
        </div>
      </div>

      {/* 우선순위 분포 */}
      <div className="priority-distribution">
        <h3>우선순위별 분포</h3>
        <div className="quadrant-grid">
          {Object.entries(report.quadrantDistribution).map(([quadrant, count]) => {
            const quadrantKey = quadrant as PriorityQuadrant;
            const percentage = report.totalTodos > 0 ? Math.round((count / report.totalTodos) * 100) : 0;
            
            return (
              <div key={quadrant} className={`quadrant-item ${quadrant}`}>
                <div className="quadrant-header">
                  <span className="quadrant-emoji">{getQuadrantEmoji(quadrantKey)}</span>
                  <span className="quadrant-name">{getQuadrantName(quadrantKey)}</span>
                </div>
                <div className="quadrant-stats">
                  <span className="count">{count}개</span>
                  <span className="percentage">({percentage}%)</span>
                </div>
                <div className="quadrant-bar">
                  <div 
                    className="bar-fill"
                    style={{ width: `${getProgressBarWidth(count, report.totalTodos)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 가장 생산적인 요일 */}
      <div className="productive-day">
        <h3>가장 생산적인 요일</h3>
        <div className="day-highlight">
          <span className="day-emoji">🌟</span>
          <span className="day-name">{report.mostProductiveDay}</span>
        </div>
      </div>

      {/* 상위 태그 */}
      {report.topTags.length > 0 && (
        <div className="top-tags">
          <h3>주요 태그</h3>
          <div className="tags-list">
            {report.topTags.map((tagUsage, index) => (
              <div key={tagUsage.tag} className="tag-item">
                <div className="tag-rank">#{index + 1}</div>
                <div className="tag-info">
                  <span className="tag-name">#{tagUsage.tag}</span>
                  <div className="tag-stats">
                    <span className="tag-count">{tagUsage.count}회 사용</span>
                    <span className="tag-completion">완료율 {tagUsage.completionRate}%</span>
                  </div>
                </div>
                <div className="tag-progress">
                  <div 
                    className="progress-fill"
                    style={{ width: `${tagUsage.completionRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 격려 메시지 */}
      <div className="encouragement">
        {report.completionRate >= 80 && (
          <p>🎉 정말 훌륭한 한 주였어요! 이런 페이스를 유지해보세요!</p>
        )}
        {report.completionRate >= 60 && report.completionRate < 80 && (
          <p>👍 좋은 성과를 보이고 있어요! 조금만 더 노력하면 완벽해요!</p>
        )}
        {report.completionRate >= 40 && report.completionRate < 60 && (
          <p>💪 절반 이상 달성했어요! 다음 주는 더 좋은 결과를 기대해봐요!</p>
        )}
        {report.completionRate < 40 && (
          <p>🌱 시작이 반이에요! 작은 목표부터 차근차근 달성해나가세요!</p>
        )}
      </div>
    </div>
  );
};

