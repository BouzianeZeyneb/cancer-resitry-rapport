const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');

// Auth routes
const { login, getProfile, changePassword } = require('../controllers/authController');
router.post('/auth/login', login);
router.get('/auth/profile', authMiddleware, getProfile);
router.put('/auth/password', authMiddleware, changePassword);

// Users routes
const { getAllUsers, createUser, updateUser, deleteUser } = require('../controllers/usersController');
router.get('/users', authMiddleware, requireRole('admin'), getAllUsers);
router.post('/users', authMiddleware, requireRole('admin'), createUser);
router.put('/users/:id', authMiddleware, requireRole('admin'), updateUser);
router.delete('/users/:id', authMiddleware, requireRole('admin'), deleteUser);

// Patients routes
const { getAllPatients, getPatientById, createPatient, updatePatient, deletePatient, mergePatients } = require('../controllers/patientsController');
router.get('/patients', authMiddleware, getAllPatients);
router.get('/patients/:id', authMiddleware, getPatientById);
router.post('/patients', authMiddleware, createPatient);
router.put('/patients/:id', authMiddleware, updatePatient);
router.delete('/patients/:id', authMiddleware, requireRole('admin', 'medecin'), deletePatient);
router.post('/patients/merge', authMiddleware, requireRole('admin'), mergePatients);

// Cancer cases routes
const { getCasesByPatient, getCaseById, createCase, updateCase, addTraitement, addRendezVous, getAllCases } = require('../controllers/casesController');
router.get('/cases', authMiddleware, getAllCases);
router.get('/cases/patient/:patientId', authMiddleware, getCasesByPatient);
router.get('/cases/:id', authMiddleware, getCaseById);
router.post('/cases', authMiddleware, createCase);
router.put('/cases/:id', authMiddleware, updateCase);
router.post('/traitements', authMiddleware, addTraitement);
router.post('/rendez-vous', authMiddleware, addRendezVous);
router.get('/rendez-vous', authMiddleware, async (req, res) => {
  try {
    const { pool } = require('../config/database');
    const [rdvs] = await pool.execute(`
      SELECT rv.*, 
        p.nom as patient_nom, p.prenom as patient_prenom,
        u.nom as medecin_nom, u.prenom as medecin_prenom
      FROM rendez_vous rv
      JOIN patients p ON rv.patient_id = p.id
      LEFT JOIN users u ON rv.medecin_id = u.id
      ORDER BY rv.date_rdv DESC
    `);
    res.json(rdvs);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Statistics routes
const { getDashboardStats, getAuditLogs } = require('../controllers/statsController');
router.get('/stats/dashboard', authMiddleware, getDashboardStats);
router.get('/stats/audit', authMiddleware, requireRole('admin'), getAuditLogs);

// Chat routes
const { getConversations, getOrCreateConversation, getMessages, sendMessage, getUsers: getChatUsers } = require('../controllers/chatController');
router.get('/chat/users', authMiddleware, getChatUsers);
router.get('/chat/conversations', authMiddleware, getConversations);
router.get('/chat/conversation/:userId', authMiddleware, getOrCreateConversation);
router.get('/chat/messages/:convId', authMiddleware, getMessages);
router.post('/chat/messages', authMiddleware, sendMessage);

module.exports = router;
