// Import required packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB Connection
const MONGODB_URI = 'mongodb+srv://emergetechsoftware1_db_user:eJ4svb6jGFwdbuQa@cluster0.ydqgf4o.mongodb.net/test';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log('✅ Connected to MongoDB database: test');
    console.log('📁 Collection: employees');
})
.catch((error) => {
    console.error('❌ MongoDB connection error:', error);
});

// Employee Schema
const employeeSchema = new mongoose.Schema({
  _id: String,
  EmpId: String,
  UserName: String,
  Password: String,
  Department: String,
  Roles: String,
  Verticle: String,
  Location: String,
  Shift: String,
  IsActive: String,
  JobcardStatus: String,
  Panels: String,
  Process: String
}, {
  collection: 'employees',
  timestamps: true
});

// Create Employee Model
const Employee = mongoose.model('Employee', employeeSchema);

// ONLY LOGIN ENDPOINT
app.post('/api/login', async (req, res) => {
  try {
    const { emtId, password } = req.body;

    console.log(`🔄 Login attempt for EMT ID: ${emtId}`);

    // Check MongoDB connection first
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        success: false,
        message: 'Database connection failed',
        mongoDBConnected: false,
        connectionMessage: '❌ MongoDB not connected'
      });
    }

    if (!emtId || !password) {
      return res.json({
        success: false,
        message: 'EMT ID and password are required',
        mongoDBConnected: true,
        connectionMessage: '✅ MongoDB connected, but missing credentials'
      });
    }

    console.log('✅ MongoDB is connected, searching for user...');

    // Search for user
    const user = await Employee.findOne({
      _id: emtId.toUpperCase().trim(),
      Password: password.trim()
    });

    if (!user) {
      console.log('❌ User not found');
      return res.json({
        success: false,
        message: 'Invalid EMT ID or password',
        mongoDBConnected: true,
        connectionMessage: '✅ MongoDB connected, but user not found'
      });
    }

    // Check if user is active
    if (user.IsActive !== 'Y') {
      console.log('❌ User account is inactive');
      return res.json({
        success: false,
        message: 'Account is inactive',
        mongoDBConnected: true,
        connectionMessage: '✅ MongoDB connected, but account inactive'
      });
    }

    console.log(`✅ Login successful for: ${user.UserName}`);

    // SUCCESS RESPONSE
    res.json({
      success: true,
      message: 'Login successful',
      mongoDBConnected: true,
      connectionMessage: '✅ MongoDB connected successfully!',
      user: {
        empId: user._id,
        name: user.UserName,
        department: user.Department
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.json({
      success: false,
      message: 'Server error',
      mongoDBConnected: false,
      connectionMessage: '❌ Database connection error'
    });
  }
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 MongoDB Status: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
});