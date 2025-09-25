/**
 * Todo 생성/편집 폼 컴포넌트
 * 사용자가 할 일을 등록할 수 있는 폼
 */

import React, { useState } from 'react';
import { ImportanceLevel, UrgencyLevel } from '../../domain/entities/Todo';
import { CreateTodoRequest } from '../../application/use-cases/CreateTodoUseCase';

interface TodoFormProps {
  onSubmit: (request: CreateTodoRequest) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export const TodoForm: React.FC<TodoFormProps> = ({ onSubmit, onCancel, isLoading = false }) => {
  const [formData, setFormData] = useState<CreateTodoRequest>({
    title: '',
    memo: '',
    dueDate: undefined,
    importance: ImportanceLevel.MEDIUM,
    urgency: UrgencyLevel.MEDIUM,
    tags: []
  });
  
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 클라이언트 사이드 검증
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.title.trim()) {
      newErrors.title = '할 일 제목은 필수입니다.';
    }
    
    if (formData.title.length > 100) {
      newErrors.title = '할 일 제목은 100자를 초과할 수 없습니다.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    
    try {
      await onSubmit(formData);
      // 폼 초기화
      setFormData({
        title: '',
        memo: '',
        dueDate: undefined,
        importance: ImportanceLevel.MEDIUM,
        urgency: UrgencyLevel.MEDIUM,
        tags: []
      });
      setTagInput('');
    } catch (error) {
      setErrors({ submit: '할 일 저장 중 오류가 발생했습니다.' });
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div className="todo-form">
      <h2>새로운 할 일 등록</h2>
      
      <form onSubmit={handleSubmit}>
        {/* 제목 입력 */}
        <div className="form-group">
          <label htmlFor="title">제목 *</label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="할 일을 입력하세요"
            className={errors.title ? 'error' : ''}
            disabled={isLoading}
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
        </div>

        {/* 메모 입력 */}
        <div className="form-group">
          <label htmlFor="memo">메모</label>
          <textarea
            id="memo"
            value={formData.memo}
            onChange={(e) => setFormData(prev => ({ ...prev, memo: e.target.value }))}
            placeholder="추가 설명이나 메모를 입력하세요"
            rows={3}
            disabled={isLoading}
          />
        </div>

        {/* 마감일 입력 */}
        <div className="form-group">
          <label htmlFor="dueDate">마감일</label>
          <input
            type="date"
            id="dueDate"
            value={formData.dueDate ? formData.dueDate.toISOString().split('T')[0] : ''}
            onChange={(e) => setFormData(prev => ({ 
              ...prev, 
              dueDate: e.target.value ? new Date(e.target.value) : undefined 
            }))}
            disabled={isLoading}
          />
        </div>

        {/* 중요도 및 긴급도 */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="importance">중요도</label>
            <select
              id="importance"
              value={formData.importance}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                importance: e.target.value as ImportanceLevel 
              }))}
              disabled={isLoading}
            >
              <option value={ImportanceLevel.LOW}>낮음</option>
              <option value={ImportanceLevel.MEDIUM}>중간</option>
              <option value={ImportanceLevel.HIGH}>높음</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="urgency">긴급도</label>
            <select
              id="urgency"
              value={formData.urgency}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                urgency: e.target.value as UrgencyLevel 
              }))}
              disabled={isLoading}
            >
              <option value={UrgencyLevel.LOW}>낮음</option>
              <option value={UrgencyLevel.MEDIUM}>중간</option>
              <option value={UrgencyLevel.HIGH}>높음</option>
            </select>
          </div>
        </div>

        {/* 태그 입력 */}
        <div className="form-group">
          <label>태그</label>
          <div className="tag-input-container">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleTagKeyPress}
              placeholder="태그를 입력하고 Enter를 누르세요"
              disabled={isLoading}
            />
            <button 
              type="button" 
              onClick={handleAddTag}
              disabled={isLoading || !tagInput.trim()}
            >
              추가
            </button>
          </div>
          
          {/* 태그 목록 */}
          {formData.tags.length > 0 && (
            <div className="tags">
              {formData.tags.map((tag, index) => (
                <span key={index} className="tag">
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    disabled={isLoading}
                    className="tag-remove"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 에러 메시지 */}
        {errors.submit && (
          <div className="error-message">{errors.submit}</div>
        )}

        {/* 버튼 */}
        <div className="form-actions">
          <button type="submit" disabled={isLoading} className="primary">
            {isLoading ? '저장 중...' : '할 일 등록'}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} disabled={isLoading}>
              취소
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

