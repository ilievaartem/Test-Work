import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { fetchBoard, createBoard } from '../store/boardSlice';
import './BoardHeader.css';

const BoardHeader: React.FC = () => {
  const [boardId, setBoardId] = useState('');
  const [boardName, setBoardName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  const handleLoadBoard = () => {
    if (boardId.trim()) {
      dispatch(fetchBoard(boardId.trim()));
    }
  };

  const handleCreateBoard = () => {
    if (boardName.trim()) {
      dispatch(createBoard(boardName.trim()));
      setBoardName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="board-header">
      <div className="board-header-content">
        <h1>Kanban Board</h1>

        <div className="board-actions">
          <div className="load-board">
            <input
              type="text"
              placeholder="Enter a board ID here"
              value={boardId}
              onChange={(e) => setBoardId(e.target.value)}
              className="board-input"
            />
            <button onClick={handleLoadBoard} className="load-button">
              Load
            </button>
          </div>

          <div className="create-board">
            {!isCreating ? (
              <button
                onClick={() => setIsCreating(true)}
                className="create-button"
              >
                Create New Board
              </button>
            ) : (
              <div className="create-form">
                <input
                  type="text"
                  placeholder="Enter board name"
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  className="board-input"
                />
                <button onClick={handleCreateBoard} className="create-button">
                  Create
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="cancel-button"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoardHeader;
