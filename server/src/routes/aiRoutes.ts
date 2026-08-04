import { Router } from 'express';
import { smartSearch, getRecommendations } from '../controllers/aiController';

const router = Router();

router.post('/search', smartSearch);
router.get('/recommendations', getRecommendations);

export default router;
