const LibraryAttendant = require("../models/LibraryAttendant");
const jwt = require("jsonwebtoken");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// @desc    Create (register) a library attendant
// @route   POST /api/attendants
const createAttendant = async (req, res) => {
  try {
    const { name, staffId, email, password, role } = req.body;

    const existing = await LibraryAttendant.findOne({ staffId });
    if (existing) {
      return res.status(409).json({ success: false, message: "An attendant with this staff ID already exists" });
    }

    if (email) {
      const emailExists = await LibraryAttendant.findOne({ email });
      if (emailExists) {
        return res.status(409).json({ success: false, message: "An attendant with this email already exists" });
      }
    }

    const attendant = await LibraryAttendant.create({ name, staffId, email, password, role });

    const response = {
      success: true,
      data: {
        _id: attendant._id,
        name: attendant.name,
        staffId: attendant.staffId,
        email: attendant.email,
        role: attendant.role,
        createdAt: attendant.createdAt,
      },
    };

    // Include token if password was set
    if (password) {
      response.token = generateToken(attendant._id);
    }

    res.status(201).json(response);
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({ success: false, message: `Duplicate value for field: ${field}` });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all attendants
// @route   GET /api/attendants
const getAllAttendants = async (req, res) => {
  try {
    const attendants = await LibraryAttendant.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: attendants.length, data: attendants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login attendant
// @route   POST /api/attendants/login
const loginAttendant = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password" });
    }

    const attendant = await LibraryAttendant.findOne({ email }).select("+password");
    if (!attendant || !(await attendant.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      token: generateToken(attendant._id),
      data: {
        _id: attendant._id,
        name: attendant.name,
        staffId: attendant.staffId,
        email: attendant.email,
        role: attendant.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged-in attendant's profile
// @route   GET /api/attendants/me
const getMe = async (req, res) => {
  res.status(200).json({ success: true, data: req.attendant });
};

// @desc    Get attendant by ID
// @route   GET /api/attendants/:id
const getAttendantById = async (req, res) => {
  try {
    const attendant = await LibraryAttendant.findById(req.params.id);
    if (!attendant) {
      return res.status(404).json({ success: false, message: "Attendant not found" });
    }
    res.status(200).json({ success: true, data: attendant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update attendant
// @route   PUT /api/attendants/:id
const updateAttendant = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    const attendant = await LibraryAttendant.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true, runValidators: true }
    );

    if (!attendant) {
      return res.status(404).json({ success: false, message: "Attendant not found" });
    }

    res.status(200).json({ success: true, data: attendant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete attendant
// @route   DELETE /api/attendants/:id
const deleteAttendant = async (req, res) => {
  try {
    const attendant = await LibraryAttendant.findByIdAndDelete(req.params.id);
    if (!attendant) {
      return res.status(404).json({ success: false, message: "Attendant not found" });
    }
    res.status(200).json({ success: true, message: "Attendant deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};  


module.exports = {
  createAttendant,
  getAllAttendants,
  loginAttendant,
  getMe,
  getAttendantById,
  updateAttendant,
  deleteAttendant,
};

