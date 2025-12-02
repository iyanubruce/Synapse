import { Router, Request, Response, NextFunction } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import { errResponse } from '../../../utils/response';
import { createUserSchema, updateUserSchema, listUsersSchema } from '../validations/user';

const router = Router();

router.use(verifyApiKey());

const getProviderAdapter = (provider: string): IProviderAdapter => {
  switch (provider) {
    case 'hifi-bridge':
      return new HifiBridgeAdapter();
    case 'graph':
      return new GraphAdapter();
    case 'brail':
      return new BrailsAdapter();
    default:
      throw new BadRequestError('Invalid provider');
  }
};

// Routes

/**
 * @route   POST /api/unified/v1/user
 * @desc    Create a new user (individual or business)
 * @access  Private (requires API key)
 */
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error, value } = createUserSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const { provider, ...userData } = value;
    const workspaceId = res.locals.workspaceId;

    if (!workspaceId) {
      throw new BadRequestError('Workspace ID not found');
    }

    const adapter = getProviderAdapter(provider);
    const user = await adapter.createUser(userData, workspaceId);

    return errResponse(res, user, 201);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/unified/v1/user
 * @desc    List all users
 * @access  Private (requires API key)
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate query parameters
    const { error, value } = listUsersSchema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const { provider, limit, skip, sort } = value as any;
    const workspaceId = res.locals.workspaceId;

    if (!workspaceId) {
      throw new BadRequestError('Workspace ID not found');
    }

    const adapter = getProviderAdapter(provider);
    const users = await adapter.listUsers(workspaceId, { limit, skip, sort });

    return errResponse(res, { users, count: users.length }, 200);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/unified/v1/user/:userId
 * @desc    Get a specific user by ID
 * @access  Private (requires API key)
 */
router.get('/:userId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const provider = req.query.provider as string;
    const workspaceId = res.locals.workspaceId;

    if (!provider) {
      throw new BadRequestError('Provider is required as query parameter');
    }

    if (!workspaceId) {
      throw new BadRequestError('Workspace ID not found');
    }

    const adapter = getProviderAdapter(provider);
    const user = await adapter.getUser(userId, workspaceId);

    return errResponse(res, user, 200);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/unified/v1/user/:userId
 * @desc    Update a user
 * @access  Private (requires API key)
 */
router.patch('/:userId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error, value } = updateUserSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const { userId } = req.params;
    const { provider, ...updateData } = value;
    const workspaceId = res.locals.workspaceId;

    if (!workspaceId) {
      throw new BadRequestError('Workspace ID not found');
    }

    const adapter = getProviderAdapter(provider);
    const user = await adapter.updateUser(workspaceId, userId, updateData);

    return errResponse(res, user, 200);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/unified/v1/user/test
 * @desc    Test endpoint to verify API key middleware
 * @access  Private (requires API key)
 */
router.get('/test', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'API key verification successful',
    workspaceId: res.locals.workspaceId
  });
});

export default router;
