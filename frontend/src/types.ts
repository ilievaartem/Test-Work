export interface Card {
  id: string;
  title: string;
  description: string;
  columnId: string;
  boardId: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  name: string;
  boardId: string;
  position: number;
}

export interface Board {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface BoardState {
  currentBoard: Board | null;
  columns: Column[];
  cards: Card[];
  loading: boolean;
  error: string | null;
}
