import express from "express";
import { getDepartments ,getEmployeesByDepartment } from "../db.js";
import { Button } from "../mogoservice.js";
import { EmployeeButtons } from '../models/EmployeeButtons.js';
const router = express.Router();

/**
 * Get all departments
 */
// ✅ Get all departments
router.get('/departments', async (req, res) => {
  try {
    const departments = await getDepartments();
    
    // ✅ Just log the data
    console.log("departments route:", departments);

    // ✅ Send response once
    res.set('Cache-Control', 'no-store'); // prevent 304 Not Modified
    res.json(departments);
  } catch (error) {
    console.error('❌ Error fetching departments:', error.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to fetch departments' });
    }
  }
});


// ✅ Get employees by department
router.get('/employees/:department', async (req, res) => {
  try {
    const { department } = req.params;
    console.log("Fetching employees for department:", department)
    const employees = await getEmployeesByDepartment(department);
       res.json({ success: true, data: employees });
  } catch (error) {
    console.error('❌ Error fetching employees:', error.message);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

/**
 * Get all buttons
 */
// Example admin.js
router.get("/buttons", async (req, res) => {
  try {
    const buttons = await Button.find();

    res.json(buttons); // ✅ send array only
  } catch (error) {
    console.error("Error fetching buttons:", error);
    res.status(500).json({ error: "Failed to fetch buttons" });
  }
});

// ✅ Get buttons by department
router.get('/buttons/:department', async (req, res) => {
  try {
    const { department } = req.params;
    // Fetch buttons associated with the department
    const buttons = await Button.find({ department });
    res.json(buttons);
  } catch (error) {
    console.error('❌ Error fetching buttons by department:', error.message);
    res.status(500).json({ error: 'Failed to fetch buttons by department' });
  }
});

// Get allowed buttons for a specific employee
router.get('/employee-buttons/:empId', async (req, res) => {
  try {
    const { empId } = req.params;

    const employeeButtons = await EmployeeButtons.findOne({ empId });

    if (!employeeButtons) {
      return res.json({
        allowedButtons: [],
        showSettings: false
      });
    }

res.json({
  success: true,
  data: {
    allowedButtons: employeeButtons.allowedButtons || [],
    showSettings: employeeButtons.showSettings ?? false,
  }
});

  } catch (error) {
    console.error('Error fetching employee buttons:', error);
    res.status(500).json({ message: 'Failed to fetch employee buttons' });
  }
});



// Assign buttons to a single employee
router.post("/assign-buttons", async (req, res) => {
  try {
    console.log("Request body:", req.body);

    const { empId, buttonIds, showSettings } = req.body; // 👈 include flag

    const updated = await EmployeeButtons.findOneAndUpdate(
      { empId },
      { 
        allowedButtons: buttonIds,
        showSettings: showSettings ?? false, // 👈 save it
      },
       { upsert: true, new: true, runValidators: true }
    );
console.log("Updated employee buttons:", updated)
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error("Error assigning buttons to employee:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});



// Assign buttons (and optionally settings) to all employees in a department
router.post("/assign-department-buttons", async (req, res) => {
  try {
    console.log("saved department buttons:", req.body); 
    const { department, buttonIds, showSettings } = req.body;

    const employees = await getEmployeesByDepartment(department);

    const ops = employees.map(emp => ({
      updateOne: {
        filter: { empId: emp.EmpId },
        update: { 
          allowedButtons: buttonIds,
          ...(showSettings !== undefined && { showSettings }) // 👈 only update if sent
        },
        upsert: true,
      }
    }));

    await EmployeeButtons.bulkWrite(ops);

    res.json({ success: true, message: "Buttons (and settings) updated for department" });
  } catch (err) {
    console.error("Error assigning buttons to department:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});


export default router;
