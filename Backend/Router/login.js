// login.js
import express from 'express';
import jwt from 'jsonwebtoken';
import { getUserByEmpId } from '../db.js';

const router = express.Router();

// 🔧 Production mode: expire after 15 days
const EXPIRY_DAYS = 15;

router.post('/login', async (req, res) => {
  try {
    const { emtId, password } = req.body;

    if (!emtId || !password) {
      return res.status(400).json({ success: false, message: 'emtId and password are required' });
    }

    const user = await getUserByEmpId(emtId);
console.log('DB User Result:', user);

    if (!user || user.Password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // ✅ Calculate password age
    let daysSinceChange = 0;
    if (user.ActiveDate) {
      const lastChanged = new Date(user.ActiveDate);
      const now = new Date();
      daysSinceChange = Math.floor((now - lastChanged) / (1000 * 60 * 60 * 24));
    }

    // 🚨 Expired check
    if (daysSinceChange >= EXPIRY_DAYS) {
      return res.status(403).json({
        success: false,
        expired: true,
        message: 'Password expired. Please reset your password.'
      });
    }

    // ⚠️ Warning (day before expiry)
    let warningMessage = null;
    if (daysSinceChange === EXPIRY_DAYS - 1) {
      warningMessage = `Your password will expire tomorrow. .`;
    }

    // ✅ Create JWT token
    const token = jwt.sign(
      { empId: user.EmpId, department: user.Department },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      empId: user.EmpId,
      name: user.UserName,
      department: user.Department,
      warning: warningMessage
    });

  } catch (err) {
    console.error('❌ Login Error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
