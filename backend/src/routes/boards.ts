import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database';
import { CreateBoardRequest } from '../types';

const router = Router();

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query('SELECT * FROM boards WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Board not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching board:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post(
  '/',
  async (req: Request<{}, {}, CreateBoardRequest>, res: Response) => {
    try {
      const { name } = req.body;

      if (!name || name.trim().length === 0) {
        return res.status(400).json({ error: 'Board name is required' });
      }

      const id = uuidv4();
      const result = await pool.query(
        'INSERT INTO boards (id, name) VALUES ($1, $2) RETURNING *',
        [id, name.trim()]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Error creating board:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Board name is required' });
    }

    const result = await pool.query(
      'UPDATE boards SET name = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [name.trim(), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Board not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating board:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM boards WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Board not found' });
    }

    res.json({ message: 'Board deleted successfully' });
  } catch (error) {
    console.error('Error deleting board:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id/cards', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM cards WHERE board_id = $1 ORDER BY column_id, position, created_at',
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching cards:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:id/cards', async (req: Request, res: Response) => {
  try {
    const { id: boardId } = req.params;
    const { title, description, columnId } = req.body;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Card title is required' });
    }

    if (!columnId) {
      return res.status(400).json({ error: 'Column ID is required' });
    }

    const positionResult = await pool.query(
      'SELECT COALESCE(MAX(position), -1) + 1 as next_position FROM cards WHERE board_id = $1 AND column_id = $2',
      [boardId, columnId]
    );

    const nextPosition = positionResult.rows[0].next_position;
    const cardId = uuidv4();

    const result = await pool.query(
      'INSERT INTO cards (id, title, description, column_id, board_id, position) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [
        cardId,
        title.trim(),
        description?.trim() || '',
        columnId,
        boardId,
        nextPosition,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating card:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
