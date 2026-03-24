const express = require('express');

const { query } = require('../db');

const router = express.Router();

const TABLE = '`gyakorlas.todos`';
const PRIORITIES = ['alsó', 'középső', 'felső'];

function parseId(rawId) {
  const id = Number.parseInt(rawId, 10);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

function normalizeText(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const text = String(value).trim();

  return text || null;
}

async function getTodo(id) {
  const rows = await query(
    `SELECT id, title, description, priority FROM ${TABLE} WHERE id = ?`,
    [id]
  );

  return rows[0] || null;
}

router.get('/', async (req, res) => {
  try {
    const todos = await query(
      `SELECT id, title, description, priority FROM ${TABLE} ORDER BY id`
    );

    res.status(200).json(todos);
  } catch (error) {
    console.error('Hiba a feladatok lekérése közben:', error);
    res.status(500).json({ error: 'Belső szerverhiba' });
  }
});

router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(404).json({ error: 'A teendő nem található' });
  }

  try {
    const todo = await getTodo(id);

    if (!todo) {
      return res.status(404).json({ error: 'A teendő nem található' });
    }

    res.status(200).json(todo);
  } catch (error) {
    console.error('Hiba egy feladat lekérése közben:', error);
    res.status(500).json({ error: 'Adatbázis hiba' });
  }
});

router.post('/', async (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const desc = normalizeText(req.body.description);
  const prio = req.body.priority || 'középső';

  if (!title) {
    return res
      .status(400)
      .json({ error: 'Hiányos adatok (title megadása kötelező)' });
  }

  if (!PRIORITIES.includes(prio)) {
    return res.status(400).json({ error: 'Hibás priority érték' });
  }

  try {
    const result = await query(
      `INSERT INTO ${TABLE} (title, description, priority) VALUES (?, ?, ?)`,
      [title, desc, prio]
    );

    const todo = await getTodo(result.insertId);

    res.status(201).json(todo);
  } catch (error) {
    console.error('Hiba új feladat létrehozása közben:', error);
    res.status(500).json({ error: 'Hiba történt a mentés során' });
  }
});

router.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const prio = req.body.priority;

  if (!id) {
    return res.status(404).json({ error: 'Nincs ilyen ID-vel rendelkező teendő.' });
  }

  if (!PRIORITIES.includes(prio)) {
    return res.status(400).json({ error: 'Hibás priority érték' });
  }

  try {
    const result = await query(
      `UPDATE ${TABLE} SET priority = ? WHERE id = ?`,
      [prio, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Nincs ilyen ID-vel rendelkező teendő.' });
    }

    const todo = await getTodo(id);

    res.status(200).json(todo);
  } catch (error) {
    console.error('Hiba a feladat frissítése közben:', error);
    res.status(500).json({ error: 'Hiba az adatbázis művelet során' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(404).json({ error: 'Nincs ilyen teendő' });
  }

  try {
    const result = await query(`DELETE FROM ${TABLE} WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Nincs ilyen teendő' });
    }

    res.status(200).json({ message: 'Sikeres törlés' });
  } catch (error) {
    console.error('Hiba a feladat törlése közben:', error);
    res.status(500).json({ error: 'Hiba történt a törlés során' });
  }
});

module.exports = router;
