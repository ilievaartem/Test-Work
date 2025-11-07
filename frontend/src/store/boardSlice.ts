import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Board, Card, Column, BoardState } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

const transformCard = (backendCard: any): Card => ({
  id: backendCard.id,
  title: backendCard.title,
  description: backendCard.description,
  columnId: backendCard.column_id,
  boardId: backendCard.board_id,
  position: backendCard.position,
  createdAt: backendCard.created_at,
  updatedAt: backendCard.updated_at,
});

const transformBoard = (backendBoard: any): Board => ({
  id: backendBoard.id,
  name: backendBoard.name,
  createdAt: backendBoard.created_at,
  updatedAt: backendBoard.updated_at,
});

export const fetchBoard = createAsyncThunk(
  'board/fetchBoard',
  async (boardId: string) => {
    const response = await fetch(`${API_BASE_URL}/boards/${boardId}`);
    if (!response.ok) {
      throw new Error('Board not found');
    }
    const backendBoard = await response.json();

    const cardsResponse = await fetch(
      `${API_BASE_URL}/boards/${boardId}/cards`
    );
    const backendCards = await cardsResponse.json();

    const board = transformBoard(backendBoard);
    const cards = backendCards.map(transformCard);

    return { board, cards };
  }
);

export const createBoard = createAsyncThunk(
  'board/createBoard',
  async (name: string) => {
    const response = await fetch(`${API_BASE_URL}/boards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const backendBoard = await response.json();
    return transformBoard(backendBoard);
  }
);

export const createCard = createAsyncThunk(
  'board/createCard',
  async ({
    boardId,
    columnId,
    title,
    description,
  }: {
    boardId: string;
    columnId: string;
    title: string;
    description: string;
  }) => {
    console.log('Creating card:', { boardId, columnId, title, description });
    const url = `${API_BASE_URL}/boards/${boardId}/cards`;
    console.log('Request URL:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columnId, title, description }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Create card failed:', response.status, errorText);
      throw new Error(`Failed to create card: ${response.status}`);
    }

    const result = await response.json();
    console.log('Card created:', result);
    return transformCard(result);
  }
);

export const updateCard = createAsyncThunk(
  'board/updateCard',
  async ({
    cardId,
    title,
    description,
    columnId,
  }: {
    cardId: string;
    title?: string;
    description?: string;
    columnId?: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/cards/${cardId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, columnId }),
    });
    const result = await response.json();
    return transformCard(result);
  }
);

export const moveCard = createAsyncThunk(
  'board/moveCard',
  async ({
    cardId,
    destinationColumnId,
  }: {
    cardId: string;
    destinationColumnId: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/cards/${cardId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columnId: destinationColumnId }),
    });

    if (!response.ok) {
      throw new Error('Failed to move card');
    }

    const result = await response.json();
    return transformCard(result);
  }
);

export const deleteCard = createAsyncThunk(
  'board/deleteCard',
  async (cardId: string) => {
    await fetch(`${API_BASE_URL}/cards/${cardId}`, {
      method: 'DELETE',
    });
    return cardId;
  }
);

const initialState: BoardState = {
  currentBoard: null,
  columns: [
    { id: 'todo', name: 'ToDo', boardId: '', position: 0 },
    { id: 'inprogress', name: 'In Progress', boardId: '', position: 1 },
    { id: 'done', name: 'Done', boardId: '', position: 2 },
  ],
  cards: [],
  loading: false,
  error: null,
};

const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    clearBoard: (state) => {
      state.currentBoard = null;
      state.cards = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBoard.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBoard = action.payload.board;
        state.cards = action.payload.cards;
        state.columns = state.columns.map((col) => ({
          ...col,
          boardId: action.payload.board.id,
        }));
      })
      .addCase(fetchBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch board';
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.currentBoard = action.payload;
        state.cards = [];
        state.columns = state.columns.map((col) => ({
          ...col,
          boardId: action.payload.id,
        }));
      })
      .addCase(createCard.pending, (state) => {
        console.log('Creating card - pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(createCard.fulfilled, (state, action) => {
        console.log('Creating card - fulfilled:', action.payload);
        state.loading = false;
        state.cards.push(action.payload);
      })
      .addCase(createCard.rejected, (state, action) => {
        console.log('Creating card - rejected:', action.error);
        state.loading = false;
        state.error = action.error.message || 'Failed to create card';
      })
      .addCase(updateCard.fulfilled, (state, action) => {
        const index = state.cards.findIndex(
          (card) => card.id === action.payload.id
        );
        if (index !== -1) {
          state.cards[index] = action.payload;
        }
      })
      .addCase(moveCard.fulfilled, (state, action) => {
        const index = state.cards.findIndex(
          (card) => card.id === action.payload.id
        );
        if (index !== -1) {
          state.cards[index] = action.payload;
        }
      })
      .addCase(deleteCard.fulfilled, (state, action) => {
        state.cards = state.cards.filter((card) => card.id !== action.payload);
      });
  },
});

export const { clearBoard } = boardSlice.actions;
export default boardSlice.reducer;
