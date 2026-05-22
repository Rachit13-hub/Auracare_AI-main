const Routine = require('../models/Routine');
const Analysis = require('../models/Analysis');
const { generateRoutine } = require('../utils/routineEngine');

exports.getLatest = async (req, res) => {
  try {
    const routine = await Routine.findOne({ userId: req.user._id, isActive: true })
      .populate('analysisId', 'skinType concerns healthScore createdAt')
      .sort({ createdAt: -1 });
    if (!routine) return res.status(404).json({ message: 'No routine found. Run a skin analysis first.' });
    res.json({ routine });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.generate = async (req, res) => {
  try {
    const { analysisId } = req.body;
    const analysis = await Analysis.findOne({ _id: analysisId, userId: req.user._id });
    if (!analysis) return res.status(404).json({ message: 'Analysis not found' });

    const concernNames = analysis.concerns.map(c => c.name);
    const routineData = generateRoutine(analysis.skinType, concernNames, req.user.preferences);

    await Routine.updateMany({ userId: req.user._id, isActive: true }, { isActive: false });

    const routine = new Routine({
      userId: req.user._id,
      analysisId: analysis._id,
      ...routineData,
    });
    await routine.save();

    res.status(201).json({ routine });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { amRoutine, pmRoutine, weeklyTreatments, notes } = req.body;
    const routine = await Routine.findOne({ _id: req.params.id, userId: req.user._id });
    if (!routine) return res.status(404).json({ message: 'Routine not found' });

    if (amRoutine) routine.amRoutine = amRoutine;
    if (pmRoutine) routine.pmRoutine = pmRoutine;
    if (weeklyTreatments) routine.weeklyTreatments = weeklyTreatments;
    if (notes !== undefined) routine.notes = notes;

    await routine.save();
    res.json({ routine });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const routines = await Routine.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('analysisId', 'skinType healthScore createdAt');
    res.json({ routines });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
