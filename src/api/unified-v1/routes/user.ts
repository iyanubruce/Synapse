import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as userHandler from '../request-handlers/user';
import { createUserSchema, getUserSchema, listUsersSchema, updateUserSchema } from '../validations/user';

const router = Router();

// Apply API key verification to all routes
router.use(verifyApiKey());

// Routes

/**
 * @route   POST /api/unified/v1/user
 * @desc    Create a new user (individual or business)
 * @access  Private (requires API key)
 */
router.post('/', userHandler.createUser);

router.post('/business', userHandler.createBusiness);

/**
 * @route   GET /api/unified/v1/user
 * @desc    List all users
 * @access  Private (requires API key)
 */
router.get('/', validateRequest(listUsersSchema), userHandler.listUsers);

/**
 * @route   GET /api/unified/v1/user/:userId
 * @desc    Get a specific user by ID
 * @access  Private (requires API key)
 */
router.get('/:userId', validateRequest(getUserSchema), userHandler.getUser);

/**
 * @route   PATCH /api/unified-v1/user/:userId
 * @desc    Update a user
 * @access  Private (requires API key)
 */
router.patch('/:userId', validateRequest(updateUserSchema), userHandler.updateUser);

export default router;
