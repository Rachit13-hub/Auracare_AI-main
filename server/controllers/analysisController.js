const Analysis = require('../models/Analysis');
const Routine = require('../models/Routine');
const { analyzeImage } = require('../utils/analysisEngine');
const { generateRoutine } = require('../utils/routineEngine');
const { cloudinary, hasCloudinary } = require('../middleware/upload');

exports.uploadAndAnalyze = async (req, res) => {
  try {
    let imageUrl = null;
    let imagePublicId = null;

    if (req.file) {
      if (hasCloudinary && req.file.path) {
        // Cloudinary uploaded
        imageUrl = req.file.path;
        imagePublicId = req.file.filename;
      } else if (req.file.buffer) {
        // In-memory storage — encode buffer as data URI
        imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      }
    }

    const imageIdentifier = req.file?.originalname || req.body.filename || `analysis-${Date.now()}`;

    // Build imageBuffer for the ML service:
    // - In-memory storage (no Cloudinary): buffer is directly on req.file
    // - Cloudinary storage: buffer was streamed upstream, so re-fetch from the CDN URL
    let imageBuffer = null;
    if (req.file?.buffer) {
      imageBuffer = req.file.buffer;
    } else if (imageUrl?.startsWith('http')) {
      try {
        const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(8000) });
        imageBuffer = Buffer.from(await imgRes.arrayBuffer());
      } catch (fetchErr) {
        console.warn('[analysisController] Could not fetch image for ML service:', fetchErr.message);
      }
    }

    const result = await analyzeImage(imageIdentifier, imageBuffer);

    const analysis = new Analysis({
      userId: req.user._id,
      imageUrl,
      imagePublicId,
      skinType: result.skinType,
      skinTypeConfidence: result.skinTypeConfidence,
      fitzpatrickScale: result.fitzpatrickScale,
      concerns: result.concerns,
      healthScore: result.healthScore,
      metadata: result.metadata,
    });
    await analysis.save();

    // Auto-generate routine
    const concernNames = result.concerns.map(c => c.name);
    const routineData = generateRoutine(result.skinType, concernNames, req.user.preferences);

    // Deactivate previous routines
    await Routine.updateMany({ userId: req.user._id, isActive: true }, { isActive: false });

    const routine = new Routine({
      userId: req.user._id,
      analysisId: analysis._id,
      ...routineData,
    });
    await routine.save();

    analysis.routineId = routine._id;
    await analysis.save();

    res.status(201).json({ analysis, routine });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('routineId');
    if (!analysis) return res.status(404).json({ message: 'Analysis not found' });
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [analyses, total] = await Promise.all([
      Analysis.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-concerns.regions'),
      Analysis.countDocuments({ userId: req.user._id }),
    ]);

    res.json({ analyses, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user._id });
    if (!analysis) return res.status(404).json({ message: 'Analysis not found' });

    // Delete Cloudinary image if present
    if (analysis.imagePublicId && hasCloudinary) {
      await cloudinary.uploader.destroy(analysis.imagePublicId);
    }

    await analysis.deleteOne();
    res.json({ message: 'Analysis deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProgressData = async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id })
      .sort({ createdAt: 1 })
      .select('healthScore skinType concerns createdAt');

    const progressPoints = analyses.map(a => ({
      date: a.createdAt,
      healthScore: a.healthScore,
      skinType: a.skinType,
      concerns: a.concerns.map(c => ({ name: c.name, severity: c.severity })),
    }));

    res.json({ progressPoints });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
