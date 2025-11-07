export interface Board {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  column_id: string;
  board_id: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface CreateBoardRequest {
  name: string;
}

export interface CreateCardRequest {
  title: string;
  description: string;
  columnId: string;
}

export interface UpdateCardRequest {
  title?: string;
  description?: string;
  columnId?: string;
  position?: number;
}
