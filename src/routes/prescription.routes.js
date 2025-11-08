const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescription.controller');
const { validate } = require('../middleware/validator');

router.post('/', validate('createPrescription'), prescriptionController.createPrescription.bind(prescriptionController));
router.get('/', validate('searchQuery'), prescriptionController.getPrescriptions.bind(prescriptionController));
router.get('/:id', prescriptionController.getPrescription.bind(prescriptionController));
router.get('/patient/:patient_id', prescriptionController.getPrescriptionsByPatient.bind(prescriptionController));
router.get('/appointment/:appointment_id', prescriptionController.getPrescriptionByAppointment.bind(prescriptionController));

module.exports = router;
