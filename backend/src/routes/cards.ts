import { Router, Request, Response } from 'express';
import pool from '../database';
import { UpdateCardRequest } from '../types';

const router = Router();

router.put(
  '/:id',
  async (
    req: Request<{ id: string }, {}, UpdateCardRequest>,
    res: Response
  ) => {
    try {
      const { id } = req.params;
      const { title, description, columnId, position } = req.body;

      const updates: string[] = [];
      const values: (string | number)[] = [];
      let paramCount = 1;

      if (title !== undefined) {
        updates.push(`title = $${paramCount++}`);
        values.push(title.trim());
      }

      if (description !== undefined) {
        updates.push(`description = $${paramCount++}`);
        values.push(description.trim());
      }

      if (columnId !== undefined) {
        updates.push(`column_id = $${paramCount++}`);
        values.push(columnId);
      }

      if (position !== undefined) {
        updates.push(`position = $${paramCount++}`);
        values.push(position);
      }

      if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const query = `UPDATE cards SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;

      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Card not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error updating card:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM cards WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({ message: 'Card deleted successfully' });
  } catch (error) {
    console.error('Error deleting card:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
