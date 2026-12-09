import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadProjectImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router
  .route('/')
  .get(getProjects)
  .post(protect, uploadProjectImage, createProject);
router
  .route('/:id')
  .get(getProjectById)
  .put(protect, uploadProjectImage, updateProject)
  .delete(protect, deleteProject);

export default router;
