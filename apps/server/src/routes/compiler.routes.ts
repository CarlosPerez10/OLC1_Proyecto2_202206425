import { Router } from 'express';
import { compileCode } from '../controllers/compiler.controller';

const router = Router();

router.post('/compile', compileCode);

export default router;