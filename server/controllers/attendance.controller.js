import Attendance from '../models/Attendance.js';

/**
 * Bulk updates/creates attendance records for a construction site on a given date.
 * Payload body: { site: 'site_id', date: 'YYYY-MM-DD', records: [{ user: 'user_id', status: 'Present', checkInTime: '08:00', checkOutTime: '17:00' }] }
 */
export const markAttendance = async (req, res) => {
  const { site, date, records } = req.body;

  if (!site || !date || !records || !Array.isArray(records)) {
    return res.status(400).json({ success: false, message: 'Invalid format. Site, Date, and Records array are required.' });
  }

  try {
    const parsedDate = new Date(date);
    parsedDate.setUTCHours(0, 0, 0, 0); // standardize dates to start of day

    const bulkOps = records.map((rec) => ({
      updateOne: {
        filter: { user: rec.user, site, date: parsedDate },
        update: {
          $set: {
            status: rec.status,
            checkInTime: rec.checkInTime || '',
            checkOutTime: rec.checkOutTime || '',
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOps);

    return res.status(200).json({
      success: true,
      message: 'Attendance saved successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Retrieve attendance for a given site on a specific date.
 */
export const getSiteAttendance = async (req, res) => {
  const { siteId } = req.params;
  const { date } = req.query;

  try {
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setUTCHours(0, 0, 0, 0);

    const logs = await Attendance.find({ site: siteId, date: targetDate })
      .populate('user', 'name email role phone')
      .populate('markedBy', 'name email role');

    return res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Retrieve attendance history for a single worker/user.
 */
export const getUserAttendance = async (req, res) => {
  const { userId } = req.params;

  try {
    const history = await Attendance.find({ user: userId })
      .populate('site', 'name address')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
