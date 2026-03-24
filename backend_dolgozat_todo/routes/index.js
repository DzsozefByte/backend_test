const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'TODO API is running' });
});

module.exports = router;
