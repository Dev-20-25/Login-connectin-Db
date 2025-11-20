// resetPassword.js
import express from 'express';
import { updateUserPassword } from '../db.js';

const router = express.Router();

router.post('/reset-password', async (req, res) => {
console.log("🔍 Reset request body:", req.body);
  try {
    const { emtId, newPassword } = req.body;

    if (!emtId || !newPassword) {
      return res.status(400).json({ success: false, message: 'emtId and newPassword are required' });
    }

    const updated = await updateUserPassword(emtId, newPassword);

    if (!updated) {
      return res.status(500).json({ success: false, message: 'Failed to update password' });
    }

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. Please login again.'
    });

  } catch (err) {
    console.error('❌ Reset Password Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
