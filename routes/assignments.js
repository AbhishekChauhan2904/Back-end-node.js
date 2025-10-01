const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

// Create assignment (teacher)
router.post('/', auth, async (req, res) => {
  if(req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  const { title, description, dueDate } = req.body;
  try {
    const a = new Assignment({ title, description, dueDate, teacher: req.user._id });
    await a.save();
    res.json(a);
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Get assignments (teacher can filter by status, student sees only Published)
router.get('/', auth, async (req, res) => {
  try {
    const { status, page=1, limit=20 } = req.query;
    const q = {};
    if(req.user.role === 'teacher') {
      q.teacher = req.user._id;
      if(status) q.status = status;
    } else {
      q.status = 'Published';
    }
    const skip = (page-1)*limit;
    const items = await Assignment.find(q).sort({ createdAt:-1 }).skip(parseInt(skip)).limit(parseInt(limit));
    res.json(items);
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Get single assignment with submissions (teacher only)
router.get('/:id', auth, async (req, res) => {
  try {
    const a = await Assignment.findById(req.params.id);
    if(!a) return res.status(404).json({ message: 'Not found' });
    if(req.user.role === 'teacher') {
      if(String(a.teacher) !== String(req.user._id)) return res.status(403).json({ message: 'Access denied' });
      const subs = await Submission.find({ assignment: a._id }).populate('student','name email');
      return res.json({ assignment: a, submissions: subs });
    } else {
      // student: only if published
      if(a.status !== 'Published') return res.status(403).json({ message: 'Not available' });
      return res.json({ assignment: a });
    }
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Update assignment (teacher) - allow state transitions
router.put('/:id', auth, async (req, res) => {
  if(req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  try {
    const a = await Assignment.findById(req.params.id);
    if(!a) return res.status(404).json({ message: 'Not found' });
    if(String(a.teacher)!==String(req.user._id)) return res.status(403).json({ message: 'Access denied' });

    // Disallow edits if Completed
    if(a.status === 'Completed') return res.status(400).json({ message: 'Cannot edit completed assignment' });

    const { title, description, dueDate, status } = req.body;

    // State machine: Draft -> Published -> Completed
    if(status) {
      const allowed = ['Draft','Published','Completed'];
      if(!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });
      // Prevent illegal state changes (simple enforcement)
      if(a.status === 'Draft' && status === 'Completed') return res.status(400).json({ message: 'Invalid transition' });
      // once Published, can move to Completed
      a.status = status;
    }

    if(title) a.title = title;
    if(description) a.description = description;
    if(dueDate) a.dueDate = dueDate;

    await a.save();
    res.json(a);
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Delete assignment (teacher) only if Draft
router.delete('/:id', auth, async (req, res) => {
  if(req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  try {
    const a = await Assignment.findById(req.params.id);
    if(!a) return res.status(404).json({ message: 'Not found' });
    if(String(a.teacher)!==String(req.user._id)) return res.status(403).json({ message: 'Access denied' });
    if(a.status !== 'Draft') return res.status(400).json({ message: 'Only Draft assignments can be deleted' });
    await a.remove();
    res.json({ message: 'Deleted' });
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
