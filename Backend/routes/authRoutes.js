import express from 'express';
import { getHealth } from '../controllers/healthController.js';
import { login } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { loginValidator } from '../validators/authValidators.js';


const router = express.Router();

router.get("/health", getHealth);

router.post('/login', validate(loginValidator), login);


export default router;