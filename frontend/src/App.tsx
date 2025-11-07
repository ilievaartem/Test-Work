import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import BoardHeader from './components/BoardHeader';
import KanbanBoard from './components/KanbanBoard';
import './App.css';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <div className="app">
        <BoardHeader />
        <KanbanBoard />
      </div>
    </Provider>
  );
};

export default App;
