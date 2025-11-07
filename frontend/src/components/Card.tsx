import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { updateCard, deleteCard } from '../store/boardSlice';
import { Card as CardType } from '../types';
import './Card.css';

interface CardProps {
  card: CardType;
}

const Card: React.FC<CardProps> = ({ card }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const dispatch = useDispatch<AppDispatch>();

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', card.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSave = () => {
    if (title.trim()) {
      dispatch(
        updateCard({
          cardId: card.id,
          title: title.trim(),
          description: description.trim(),
        })
      );
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setTitle(card.title);
    setDescription(card.description);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      dispatch(deleteCard(card.id));
    }
  };

  if (isEditing) {
    return (
      <div className="card editing">
        <div className="card-form">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Card title"
            className="card-title-input"
            autoFocus
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Card description"
            className="card-description-input"
            rows={3}
          />
          <div className="card-actions">
            <button onClick={handleSave} className="save-button">
              Save
            </button>
            <button onClick={handleCancel} className="cancel-button">
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card" draggable onDragStart={handleDragStart}>
      <div className="card-content">
        <h4 className="card-title">{card.title}</h4>
        {card.description && (
          <p className="card-description">{card.description}</p>
        )}
      </div>
      <div className="card-actions">
        <button
          onClick={() => setIsEditing(true)}
          className="edit-button"
          title="Edit card"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="delete-button"
          title="Delete card"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default Card;
