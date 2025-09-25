/**
 * 메인 App 컴포넌트
 * 라우팅과 전역 상태 관리
 */

import React, { useState, useEffect } from 'react';
import './App.css';
import { HomePage } from './presentation/pages/HomePage';
import { AddTodoPage } from './presentation/pages/AddTodoPage';
import { TodoListPage } from './presentation/pages/TodoListPage';
import { ReportPage } from './presentation/pages/ReportPage';

type Route = 'home' | 'add' | 'todos' | 'report';

const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<Route>('home');

  useEffect(() => {
    // URL 해시 기반 라우팅
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1); // '#' 제거
      switch (hash) {
        case '/add':
          setCurrentRoute('add');
          break;
        case '/todos':
          setCurrentRoute('todos');
          break;
        case '/report':
          setCurrentRoute('report');
          break;
        case '/':
        case '':
        default:
          setCurrentRoute('home');
          break;
      }
    };

    // 초기 라우트 설정
    handleHashChange();

    // 해시 변경 이벤트 리스너 등록
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const renderCurrentPage = () => {
    switch (currentRoute) {
      case 'add':
        return <AddTodoPage />;
      case 'todos':
        return <TodoListPage />;
      case 'report':
        return <ReportPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  const navigateTo = (route: Route) => {
    const routeMap = {
      home: '#/',
      add: '#/add',
      todos: '#/todos',
      report: '#/report'
    };
    window.location.hash = routeMap[route];
  };

  return (
    <div className="app">
      {/* 네비게이션 헤더 */}
      <header className="app-header">
        <div className="nav-container">
          <div className="logo" onClick={() => navigateTo('home')}>
            <span className="logo-icon">✅</span>
            <span className="logo-text">Prioritask</span>
          </div>
          
          <nav className="main-nav">
            <button 
              className={`nav-button ${currentRoute === 'home' ? 'active' : ''}`}
              onClick={() => navigateTo('home')}
            >
              🏠 홈
            </button>
            <button 
              className={`nav-button ${currentRoute === 'add' ? 'active' : ''}`}
              onClick={() => navigateTo('add')}
            >
              ➕ 추가
            </button>
            <button 
              className={`nav-button ${currentRoute === 'todos' ? 'active' : ''}`}
              onClick={() => navigateTo('todos')}
            >
              📋 목록
            </button>
            <button 
              className={`nav-button ${currentRoute === 'report' ? 'active' : ''}`}
              onClick={() => navigateTo('report')}
            >
              📊 리포트
            </button>
          </nav>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="app-main">
        <div className="content-container">
          {renderCurrentPage()}
        </div>
      </main>

      {/* 푸터 */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>Prioritask MVP - 우선순위 기반 할 일 관리</p>
          <p className="footer-subtitle">아이젠하워 매트릭스로 중요한 일에 집중하세요</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
