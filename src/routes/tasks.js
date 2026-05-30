const router = require('express').Router();
const auth = require('../middleware/auth');
const { tasks } = require('../db');

const STAGES = ['Todo', 'In Progress', 'Done'];

// All task routes require auth
router.use(auth);

// GET /api/tasks
router.get('/', async (req, res) => {
  try {
    const userTasks = await tasks.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ tasks: userTasks.map(clean) });
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const { title, description = '', stage = 'Todo' } = req.body;

    if (!title || !title.trim())
      return res.status(400).json({ error: 'Title is required' });

    if (!STAGES.includes(stage))
      return res.status(400).json({ error: 'Invalid stage' });

    const task = await tasks.insert({
      userId: req.userId,
      title: title.trim(),
      description: description.trim(),
      stage,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    res.status(201).json({ task: clean(task) });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/tasks/:id
router.put('/:id', async (req, res) => {
  try {
    const task = await tasks.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { title, description, stage } = req.body;
    const updates = { updatedAt: new Date().toISOString() };

    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ error: 'Title cannot be empty' });
      updates.title = title.trim();
    }
    if (description !== undefined) updates.description = description.trim();
    if (stage !== undefined) {
      if (!STAGES.includes(stage)) return res.status(400).json({ error: 'Invalid stage' });
      updates.stage = stage;
    }

    await tasks.update({ _id: req.params.id }, { $set: updates });
    const updated = await tasks.findOne({ _id: req.params.id });
    res.json({ task: clean(updated) });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const count = await tasks.remove({ _id: req.params.id, userId: req.userId });
    if (count === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

function clean(task) {
  return {
    id: task._id,
    title: task.title,
    description: task.description,
    stage: task.stage,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

module.exports = router;
