const TrackingEntry = require('../models/TrackingEntry');

exports.getCalendar = async (req, res) => {
  try {
    const { month } = req.query; // YYYY-MM
    const [year, m] = (month || new Date().toISOString().slice(0, 7)).split('-');
    const start = `${year}-${m}-01`;
    const end = `${year}-${m}-31`;

    const entries = await TrackingEntry.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end },
    });

    res.json({ entries, month: `${year}-${m}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkIn = async (req, res) => {
  try {
    const { date, amCompleted, pmCompleted, amSteps, pmSteps, notes, mood, skinFeeling } = req.body;
    const entryDate = date || new Date().toISOString().slice(0, 10);

    const entry = await TrackingEntry.findOneAndUpdate(
      { userId: req.user._id, date: entryDate },
      { amCompleted, pmCompleted, amSteps, pmSteps, notes, mood, skinFeeling },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ entry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const entries = await TrackingEntry.find({ userId: req.user._id }).sort({ date: -1 });
    if (!entries.length) return res.json({ streak: 0, adherence: 0, totalDays: 0, amRate: 0, pmRate: 0 });

    // Calculate streak
    let streak = 0;
    const today = new Date().toISOString().slice(0, 10);
    let checkDate = today;

    for (const entry of entries) {
      if (entry.date === checkDate && (entry.amCompleted || entry.pmCompleted)) {
        streak++;
        const d = new Date(checkDate);
        d.setDate(d.getDate() - 1);
        checkDate = d.toISOString().slice(0, 10);
      } else if (entry.date < checkDate) {
        break;
      }
    }

    const totalDays = entries.length;
    const amRate = Math.round(entries.filter(e => e.amCompleted).length / totalDays * 100);
    const pmRate = Math.round(entries.filter(e => e.pmCompleted).length / totalDays * 100);
    const adherence = Math.round((amRate + pmRate) / 2);

    res.json({ streak, adherence, totalDays, amRate, pmRate });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getToday = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const entry = await TrackingEntry.findOne({ userId: req.user._id, date: today });
    res.json({ entry: entry || { date: today, amCompleted: false, pmCompleted: false } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
