import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { createCard } from '../store/boardSlice';
import './AddCard.css';

interface AddCardProps {
  columnId: string;
  boardId: string;
}

const AddCard: React.FC<AddCardProps> = ({ columnId, boardId }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const dispatch = useDispatch<AppDispatch>();

  const handleAddCard = () => {
    if (title.trim()) {
      console.log('AddCard: Dispatching createCard', {
        boardId,
        columnId,
        title: title.trim(),
        description: description.trim(),
      });
      dispatch(
        createCard({
          boardId,
          columnId,
          title: title.trim(),
          description: description.trim(),
        })
      );
      setTitle('');
      setDescription('');
      setIsAdding(false);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setIsAdding(false);
  };

  if (isAdding) {
    return (
      <div className="add-card-form">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter card title"
          className="card-title-input"
          autoFocus
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter card description (optional)"
          className="card-description-input"
          rows={3}
        />
        <div className="card-form-actions">
          <button onClick={handleAddCard} className="save-button">
            Add Card
          </button>
          <button onClick={handleCancel} className="cancel-button">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button onClick={() => setIsAdding(true)} className="add-card-button">
      <span className="plus-icon">+</span>
      <span>Add a card</span>
    </button>
  );
};

export default AddCard;
