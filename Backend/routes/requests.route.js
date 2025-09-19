import express from 'express';
import {submitRequest, handleRequest,getRequests } from '../controllers/requests.controller.js';
import {protect,isManager, isSurveyor, iseveryone} from '../middleware/auth.js';


const router = express.Router();

// Surveyor submits a request
router.post('/submit', protect, isSurveyor, submitRequest);

// Manager handles a request (approve/reject)
router.post('/handle/:requestId', protect, isManager, handleRequest);

// Get all requests (for manager and surveyor)
router.get('/', protect, iseveryone, getRequests);

export default router;