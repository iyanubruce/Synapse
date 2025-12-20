// controllers/webhookController.ts
import { Request, Response } from 'express';
import { handleGraphWebhookEvent } from '../../../helpers/webhooks/graph';
import { handleBrailWebhookEvent } from '../../../helpers/webhooks/brail';
// Handle Graph webhooks
export const handleGraphWebhook = async (req: Request, res: Response) => {
  try {
    const eventData = req.body;

    if (!eventData.event_type || !eventData.entity || !eventData.data) {
      console.warn('Invalid Graph webhook payload:', eventData);
      return res.status(400).send('Bad Request');
    }

    await handleGraphWebhookEvent(eventData);

    return res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling Graph webhook:', error);
    return res.status(500).send('Internal Server Error');
  }
};

export const handleBrailWebhook = async (req: Request, res: Response) => {
  try {
    const eventData = req.body;

    if (!eventData.event || !eventData.data) {
      console.warn('Invalid Brail webhook payload:', eventData);
      return res.status(400).send('Bad Request');
    }

    // Assuming a similar function exists for Brail webhooks
    await handleBrailWebhookEvent(eventData);

    return res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling Brail webhook:', error);
    return res.status(500).send('Internal Server Error');
  }
};
