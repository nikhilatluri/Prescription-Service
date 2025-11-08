const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');
const axios = require('axios');

const APPOINTMENT_SERVICE_URL = process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:3003';

class PrescriptionController {
  async validateAppointment(appointmentId) {
    try {
      const response = await axios.get(`${APPOINTMENT_SERVICE_URL}/v1/appointments/${appointmentId}`);
      return response.data.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new AppError('Appointment not found', 404, 'APPOINTMENT_NOT_FOUND');
      }
      throw new AppError('Failed to validate appointment', 503, 'SERVICE_UNAVAILABLE');
    }
  }

  async createPrescription(req, res, next) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { appointment_id, patient_id, doctor_id, medications, diagnosis, notes } = req.body;

      await this.validateAppointment(appointment_id);

      const result = await client.query(
        `INSERT INTO prescriptions (appointment_id, patient_id, doctor_id, medications, diagnosis, notes)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [appointment_id, patient_id, doctor_id, JSON.stringify(medications), diagnosis, notes]
      );

      await client.query('COMMIT');
      logger.info('Prescription created', {
        correlationId: req.correlationId,
        prescriptionId: result.rows[0].prescription_id
      });

      res.status(201).json({ success: true, data: result.rows[0], correlationId: req.correlationId });
    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  async getPrescription(req, res, next) {
    try {
      const { id } = req.params;
      const result = await pool.query('SELECT * FROM prescriptions WHERE prescription_id = $1', [id]);
      if (result.rows.length === 0) {
        throw new AppError('Prescription not found', 404, 'PRESCRIPTION_NOT_FOUND');
      }
      res.json({ success: true, data: result.rows[0], correlationId: req.correlationId });
    } catch (error) {
      next(error);
    }
  }

  async getPrescriptionsByPatient(req, res, next) {
    try {
      const { patient_id } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      const countResult = await pool.query('SELECT COUNT(*) FROM prescriptions WHERE patient_id = $1', [patient_id]);
      const totalCount = parseInt(countResult.rows[0].count);

      const result = await pool.query(
        'SELECT * FROM prescriptions WHERE patient_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
        [patient_id, limit, offset]
      );

      res.json({
        success: true,
        data: result.rows,
        pagination: { page: parseInt(page), limit: parseInt(limit), totalCount, totalPages: Math.ceil(totalCount / limit) },
        correlationId: req.correlationId
      });
    } catch (error) {
      next(error);
    }
  }

  async getPrescriptionByAppointment(req, res, next) {
    try {
      const { appointment_id } = req.params;
      const result = await pool.query('SELECT * FROM prescriptions WHERE appointment_id = $1', [appointment_id]);
      if (result.rows.length === 0) {
        throw new AppError('Prescription not found for this appointment', 404, 'PRESCRIPTION_NOT_FOUND');
      }
      res.json({ success: true, data: result.rows[0], correlationId: req.correlationId });
    } catch (error) {
      next(error);
    }
  }

  async getPrescriptions(req, res, next) {
    try {
      const { doctor_id, page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      let query, params;
      if (doctor_id) {
        query = 'SELECT COUNT(*) FROM prescriptions WHERE doctor_id = $1';
        params = [doctor_id];
      } else {
        query = 'SELECT COUNT(*) FROM prescriptions';
        params = [];
      }

      const countResult = await pool.query(query, params);
      const totalCount = parseInt(countResult.rows[0].count);

      if (doctor_id) {
        query = 'SELECT * FROM prescriptions WHERE doctor_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
        params = [doctor_id, limit, offset];
      } else {
        query = 'SELECT * FROM prescriptions ORDER BY created_at DESC LIMIT $1 OFFSET $2';
        params = [limit, offset];
      }

      const result = await pool.query(query, params);

      res.json({
        success: true,
        data: result.rows,
        pagination: { page: parseInt(page), limit: parseInt(limit), totalCount, totalPages: Math.ceil(totalCount / limit) },
        correlationId: req.correlationId
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PrescriptionController();
