import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as cardsHandler from '../request-handlers/cards';
import * as cardsValidation from '../validations/cards';

const router = Router();

router.use(verifyApiKey());

// Card routes
router.get('/', validateRequest(cardsValidation.listCardsSchema), cardsHandler.listCards);
router.get('/:cardId', validateRequest(cardsValidation.getCardSchema), cardsHandler.getCard);
router.post('/user/:userId', validateRequest(cardsValidation.createCardSchema), cardsHandler.createCard);
router.post('/fund', validateRequest(cardsValidation.fundCardSchema), cardsHandler.fundCard);
router.post('/withdraw', validateRequest(cardsValidation.withdrawFromCardSchema), cardsHandler.withdrawFromCard);
router.post('/:cardId/freeze', validateRequest(cardsValidation.cardIdParamsSchema), cardsHandler.freezeCard);
router.post('/:cardId/unfreeze', validateRequest(cardsValidation.cardIdParamsSchema), cardsHandler.unfreezeCard);
router.patch(
  '/:cardId/secure-settings',
  validateRequest(cardsValidation.updateSecureSettingsSchema),
  cardsHandler.updateSecureSettings
);
router.delete('/:cardId', validateRequest(cardsValidation.cardIdParamsSchema), cardsHandler.terminateCard);

// Card Users
router.post(
  '/users/register',
  validateRequest(cardsValidation.registerVirtualCardUserSchema),
  cardsHandler.registerVirtualCardUser
);
router.get('/users', validateRequest(cardsValidation.listCardUsersSchema), cardsHandler.listCardUsers);
router.get('/users/:cardUserId', validateRequest(cardsValidation.getCardUserSchema), cardsHandler.getCardUser);

export default router;
