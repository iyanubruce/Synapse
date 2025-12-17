import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as cardsHandler from '../request-handlers/cards';
import * as cardsValidation from '../validations/cards';

const router = Router();

router.use(verifyApiKey());

// Card routes
router.get('/', cardsHandler.listCards);
router.get('/:cardId', cardsHandler.getCard);
router.post('/user/:userId', cardsHandler.createCard);
router.post('/fund', cardsHandler.fundCard);
router.post('/withdraw', cardsHandler.withdrawFromCard);
router.post('/:cardId/freeze', cardsHandler.freezeCard);
router.post('/:cardId/unfreeze', cardsHandler.unfreezeCard);
router.patch('/:cardId/secure-settings', cardsHandler.updateSecureSettings);
router.delete('/:cardId', cardsHandler.terminateCard);

// Card Users
router.post('/users/register', cardsHandler.registerVirtualCardUser);
router.get('/users', validateRequest(cardsValidation.listCardUsersSchema), cardsHandler.listCardUsers);
router.get('/users/:cardUserId', validateRequest(cardsValidation.getCardUserSchema), cardsHandler.getCardUser);

export default router;
