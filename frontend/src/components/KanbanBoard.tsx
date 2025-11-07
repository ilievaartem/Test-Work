import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { Card } from '../types';
import { moveCard } from '../store/boardSlice';
import CardComponent from './Card';
import AddCard from './AddCard';
import './KanbanBoard.css';

const KanbanBoard: React.FC = () => {
  const { currentBoard, columns, cards, loading, error } = useSelector(
    (state: RootState) => state.board
  );
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(
    null
  );
  const dispatch = useDispatch<AppDispatch>();

  const getCardsForColumn = (columnId: string): Card[] => {
    return cards
      .filter((card) => card.columnId === columnId)
      .sort((a, b) => a.position - b.position);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggedOverColumn(columnId);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if we're leaving the column entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDraggedOverColumn(null);
    }
  };

  const handleDrop = (e: React.DragEvent, destinationColumnId: string) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');
    setDraggedOverColumn(null);

    if (cardId) {
      dispatch(moveCard({ cardId, destinationColumnId }));
    }
  };

  if (loading) {
    return (
      <div className="kanban-board">
        <div className="no-board">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="kanban-board">
        <div className="no-board">Error: {error}</div>
      </div>
    );
  }

  if (!currentBoard) {
    return (
      <div className="kanban-board">
        <div className="no-board">
          <p>No board loaded. Please enter a board ID or create a new board.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kanban-board">
      <div className="board-info">
        <h2>{currentBoard.name}</h2>
        <p>Board ID: {currentBoard.id}</p>
      </div>

      <div className="columns-container">
        {columns.map((column) => (
          <div
            key={column.id}
            className={`column ${draggedOverColumn === column.id ? 'drag-over' : ''}`}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className="column-header">
              <h3>{column.name}</h3>
              <span className="card-count">
                {getCardsForColumn(column.id).length}
              </span>
            </div>

            <div className="column-content">
              {getCardsForColumn(column.id).map((card) => (
                <div key={card.id} className="card-wrapper">
                  <CardComponent card={card} />
                </div>
              ))}

              <AddCard columnId={column.id} boardId={currentBoard.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KanbanBoard;
