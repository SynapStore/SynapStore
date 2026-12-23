import { Router, Response, Request } from 'express';
import payuService from '../../../lib/payu';
import { sendError, sendSuccess } from '../../../lib/api';
import { authenticate } from '../../../middleware/authenticate';
import prisma from '../../../lib/prisma';

const router = Router();

// 1. Initiate Payment Endpoint
router.post('/initiate', authenticate, async (req: any, res: Response) => {
    try {
        const { email, name, phone, orderId } = req.body;
        
        if (!email || !name || !phone || !orderId) {
            return sendError(res, "Missing required fields", 400);
        }

        // Charge the amount stored on the sale, never one sent by the client,
        // and only for a sale in a store the caller belongs to.
        const sale = await prisma.sale.findUnique({
            where: { id: String(orderId) },
            select: { storeId: true, totalValue: true, paymentStatus: true },
        });
        if (!sale) {
            return sendError(res, "Sale not found", 404);
        }
        if (req.user?.globalRole !== "SUPERADMIN") {
            const link = await prisma.userStoreRole.findFirst({
                where: { userId: req.user?.id, storeId: sale.storeId },
                select: { id: true },
            });
            if (!link) {
                return sendError(res, "Forbidden", 403);
            }
        }
        if (sale.paymentStatus === "PAID") {
            return sendError(res, "Sale is already paid", 400);
        }

        const paymentData = payuService.createPaymentRequest({
            amount: Number(sale.totalValue ?? 0), email, name, phone, orderId: String(orderId)
        });
        
        return sendSuccess(res, "Payment initiated", paymentData);
    } catch (error: any) {
        return sendError(res, error.message, 500);
    }
});

// 2. Success Callback (POST from PayU)
router.post('/callback/success', async (req: Request, res: Response) => {
    try {
        const responseData = req.body || {};
        const txnid = responseData.txnid || "unknown";
        
        console.log(`PayU Success Callback received for TXN: ${txnid}`);
        
        // Verify hash integrity
        const verification = payuService.verifyPaymentResponse(responseData);
        
        // Fallback URL logic
        const frontendBase = process.env.FRONTEND_URL || 'http://localhost:5173';
        const frontendSuccessUrl = `${frontendBase}/payment/success`;
        const frontendFailureUrl = `${frontendBase}/payment/failure`;

        let redirectUrl = `${frontendFailureUrl}?txnid=${encodeURIComponent(txnid)}&error=verification_failed`;

        if (verification.isValid && (verification.status === 'success' || responseData.status === 'success')) {
            try {
                if (verification.orderId) {
                    // The initiate endpoint accepts a client-supplied amount, so make sure the
                    // amount actually paid covers the sale total before marking it PAID.
                    const sale = await prisma.sale.findUnique({
                        where: { id: verification.orderId },
                        select: { totalValue: true }
                    });
                    const paid = parseFloat(String(verification.amount ?? ""));
                    if (!sale || !Number.isFinite(paid) || paid + 0.005 < Number(sale.totalValue ?? 0)) {
                        console.error(`Amount mismatch for Sale ${verification.orderId}: paid ${verification.amount}`);
                        redirectUrl = `${frontendFailureUrl}?txnid=${encodeURIComponent(txnid)}&error=amount_mismatch`;
                    } else {
                        await prisma.sale.update({
                            where: { id: verification.orderId },
                            data: { paymentStatus: 'PAID' }
                        });
                        console.log(`Sale ${verification.orderId} marked as PAID. Verification valid.`);
                        redirectUrl = `${frontendSuccessUrl}?txnid=${encodeURIComponent(txnid)}`;
                    }
                } else {
                    console.error("Order ID missing in PayU response");
                    redirectUrl = `${frontendFailureUrl}?txnid=${encodeURIComponent(txnid)}&error=missing_order_id`;
                }
            } catch (dbError) {
                console.error(`Failed to update DB for Sale ${verification.orderId}:`, dbError);
                redirectUrl = `${frontendFailureUrl}?txnid=${encodeURIComponent(txnid)}&error=db_update_failed`;
            }
        } else {
            console.warn(`PayU Hash Verification failed for TXN: ${txnid}. Expected SUCCESS but got ${verification.status || responseData.status}`);
            redirectUrl = `${frontendFailureUrl}?txnid=${encodeURIComponent(txnid)}&error=hash_mismatch`;
        }

        console.log(`Redirecting user to: ${redirectUrl}`);
        return res.redirect(redirectUrl);
    } catch (error) {
        console.error("Critical error in payment success callback:", error);
        const frontendBase = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendBase}/payment/failure?error=internal_callback_error`);
    }
});

// 3. Failure Callback (POST from PayU)
router.post('/callback/failure', async (req: Request, res: Response) => {
    try {
        const responseData = req.body || {};
        console.log(`PayU Failure Callback received for TXN: ${responseData.txnid}`);

        try {
            // udf1 contains our internal saleId. Only trust it if the PayU hash is valid,
            // and never overwrite a sale that is already paid.
            const verification = payuService.verifyPaymentResponse(responseData);
            const saleId = verification.isValid ? responseData.udf1 : null;
            if (saleId) {
                await prisma.sale.updateMany({
                    where: { id: saleId, paymentStatus: 'PENDING' },
                    data: { paymentStatus: 'FAILED' }
                });
                console.log(`Sale ${saleId} marked as FAILED in database.`);
            }
        } catch (dbError) {
            console.error(`Database update failed for failed transaction ${responseData.txnid}:`, dbError);
        }

        const frontendBase = process.env.FRONTEND_URL || 'http://localhost:5173';
        const frontendFailureUrl = `${frontendBase}/payment/failure`;
        const errorMsg = responseData.error_Message || responseData.field9 || "Payment Failed";
        
        const finalRedirect = `${frontendFailureUrl}?txnid=${encodeURIComponent(responseData.txnid || 'unknown')}&error=${encodeURIComponent(errorMsg)}`;
        
        console.log(`Redirecting user to failure page: ${finalRedirect}`);
        return res.redirect(finalRedirect);
    } catch (error) {
        console.error("Critical error in payment failure callback:", error);
        const frontendBase = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendBase}/payment/failure?error=internal_callback_error`);
    }
});

export default router;
