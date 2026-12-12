import { Router } from 'express';
import * as taskController from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Every task route is private and scoped to req.user.
router.use(protect);

router.route('/').get(taskController.list).post(taskController.create);
router.route('/:id').get(taskController.getOne).put(taskController.update).delete(taskController.remove);

export default router;
