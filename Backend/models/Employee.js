// models/Employee.js
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  EmpId: {
    type: String,
    required: true
  },
  UserName: {
    type: String,
    required: true
  },
  Password: {
    type: String,
    required: true
  },
  Department: {
    type: String,
    required: true
  },
  Roles: {
    type: String,
    default: null
  },
  Verticle: {
    type: String,
    default: null
  },
  Location: {
    type: String,
    default: null
  },
  Shift: {
    type: String,
    default: null
  },
  IsActive: {
    type: String,
    default: 'Y'
  },
  JobcardStatus: {
    type: String,
    default: null
  },
  Panels: {
    type: String,
    default: null
  },
  Process: {
    type: String,
    default: null
  }
}, {
  collection: 'employees', // Explicitly specify collection name
  timestamps: true // This will handle createdAt and updatedAt automatically
});

// Create model
const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;