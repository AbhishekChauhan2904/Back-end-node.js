const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');

// Student submits answer (one per student per assignment)
router.post('/:assignmentId', auth, async (req, res) => {
  if(req.user.role !== 'student') return res.status(403).json({ message: 'Access denied' });
  const { answer } = req.body;
  try {
    const a = await Assignment.findById(req.params.assignmentId);
    if(!a) return res.status(404).json({ message: 'Assignment not found' });
    if(a.status !== 'Published') return res.status(400).json({ message: 'Assignment not open for submissions' });
    if(a.dueDate && new Date(a.dueDate) < new Date()) return res.status(400).json({ message: 'Due date passed' });

    const exists = await Submission.findOne({ assignment: a._id, student: req.user._id });
    if(exists) return res.status(400).json({ message: 'Already submitted' });

    const s = new Submission({ assignment: a._id, student: req.user._id, answer });
    await s.save();
    res.json(s);
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Get student's submission for an assignment
router.get('/mine/:assignmentId', auth, async (req, res) => {
  try {
    const s = await Submission.findOne({ assignment: req.params.assignmentId, student: req.user._id });
    res.json(s);
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

// Teacher mark submission reviewed
router.put('/:submissionId/review', auth, async (req, res) => {
  if(req.user.role !== 'teacher') return res.status(403).json({ message: 'Access denied' });
  try {
    const s = await Submission.findById(req.params.submissionId).populate('assignment');
    if(!s) return res.status(404).json({ message: 'Not found' });
    if(String(s.assignment.teacher) !== String(req.user._id)) return res.status(403).json({ message: 'Access denied' });
    s.reviewed = true;
    await s.save();
    res.json(s);
  } catch(err){ console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
