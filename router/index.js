import { Router } from 'express';
import UserController from '../controllers/user-controller.js';
import MessageController from '../controllers/message-controller.js';
import authMiddleware from '../middlewares/auth-middleware.js';

const router = new Router();

router.post('/registration', UserController.registration);
router.post('/login', UserController.login);
router.get('/users', authMiddleware, UserController.getUsers);
router.get('/users/:userId', authMiddleware, UserController.getUser);

router.get('/messages/:userId', authMiddleware, MessageController.getMessages);
router.delete('/messages/:messageId', authMiddleware, MessageController.deleteMessage);

export default router;
