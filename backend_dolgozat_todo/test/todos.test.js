const test = require('node:test');
const assert = require('node:assert/strict');

const app = require('../app');
const { closePool } = require('../db');

test('test_todos_TC01', async () => {
  const server = app.listen(0);

  try {
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/todos`);
    const todos = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(todos));
    assert.ok(todos.length > 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  }
});
