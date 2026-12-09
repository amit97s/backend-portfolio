import { Router } from 'express';
import { getContacts, submitContact } from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.route('/').get(protect, getContacts).post(submitContact);

export default router;
