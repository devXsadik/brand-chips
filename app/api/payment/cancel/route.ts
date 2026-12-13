import { handleFailOrCancel } from '@/lib/payment-callback';

export const POST = (req: Request) => handleFailOrCancel(req, 'cancel');
