import express from 'express';
import multer from 'multer';
import { App } from '../models/appSchema.js';
import path from 'path';
import fs from 'fs';
import { execFile } from "child_process";

const router = express.Router();

// Create upload folders if not exist
const uploadsDir = path.join(process.cwd(), 'uploads');
const iconsDir = path.join(uploadsDir, 'icons');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir);

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'icon') {
      cb(null, iconsDir); // icons go here
    } else if (file.fieldname === 'exeFile') {
      cb(null, uploadsDir); // exe files go here
    }
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage });

// Serve icons statically
router.use('/uploads/icons', express.static(iconsDir));

// Upload website
router.post('/website', upload.single('icon'), async (req, res) => {
  try {
    const { name, url } = req.body;
    let iconPath = '';

    if (req.file) {
      iconPath = `uploads/icons/${req.file.filename}`; // relative path to serve to frontend
    }

    const newApp = new App({ name, type: 'website', url, icon: iconPath });
    await newApp.save();

    res.json({ success: true, data: newApp });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to save website app' });
  }
});

// Upload exe
router.post('/exe', upload.fields([{ name: 'exeFile' }, { name: 'icon' }]), async (req, res) => {
  try {
    const { name } = req.body;
    const exeFile = req.files['exeFile'] ? req.files['exeFile'][0].path : '';
    let iconPath = '';

    if (req.files['icon'] && req.files['icon'][0]) {
      iconPath = `uploads/icons/${req.files['icon'][0].filename}`;
    }

    const newApp = new App({ name, type: 'exe', filePath: exeFile, icon: iconPath });
    await newApp.save();

    res.json({ success: true, data: newApp });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to save exe app' });
  }
});

// Fetch all apps
router.get('/button-apps', async (req, res) => {
  try {
    const apps = await App.find();
    res.json({ success: true, data: apps });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch apps' });
  }
});

// Delete an app by id
router.delete('/button-apps/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedApp = await App.findByIdAndDelete(id);

    if (!deletedApp) {
      return res.status(404).json({ success: false, message: "App not found" });
    }

    res.json({ success: true, message: "App deleted successfully", deletedApp });
  } catch (err) {
    console.error("❌ Delete App Error:", err);
    res.status(500).json({ success: false, message: "Failed to delete app" });
  }
});

// Open exe
router.post("/open-exe", async (req, res) => {
  try {
    const { filePath } = req.body;
    if (!filePath) return res.status(400).json({ success: false, message: "File path missing" });

    execFile(filePath, (err) => {
      if (err) {
        console.error("Error opening exe:", err);
        return res.status(500).json({ success: false, message: "Failed to open exe" });
      }
      res.json({ success: true, message: "Exe launched successfully" });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error launching exe" });
  }
});

export default router;
