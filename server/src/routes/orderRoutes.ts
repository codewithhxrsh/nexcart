import { Router } from 'express';
import { createCheckoutSession, getUserOrders, getOrderById } from '../controllers/orderController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.post('/checkout', authenticateJWT, createCheckoutSession);
router.get('/', authenticateJWT, getUserOrders);
router.get('/:id', authenticateJWT, getOrderById);

export default router;
