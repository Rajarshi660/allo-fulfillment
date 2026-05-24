import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;

  try {
    // Wrap operations inside an atomic transaction block
    await prisma.$transaction(async (tx) => {
      // 1. Fetch the targeted reservation record
      const resv = await tx.reservation.findUnique({ 
        where: { id } 
      });
      
      // 2. Concurrency Protection: Only release allocations if they are currently PENDING
      if (!resv || resv.status !== 'PENDING') {
        throw new Error('INVALID_STATE_REJECTION');
      }

      // 3. Atomically step down the active warehouse hold counter
      await tx.inventory.update({
        where: {
          productId_warehouseId: {
            productId: resv.productId,
            warehouseId: resv.warehouseId,
          },
        },
        data: {
          reserved: { decrement: resv.quantity },
        },
      });

      // 4. Flip the structural tracking flag to RELEASED
      await tx.reservation.update({
        where: { id },
        data: { status: 'RELEASED' },
      });
    });

    return NextResponse.json(
      { success: true, message: 'Stock hold released back to general pool successfully.' }, 
      { status: 200 }
    );
  } catch (error: any) {
    // Return a clean 400 Bad Request if the reservation was already confirmed, released, or missing
    return NextResponse.json(
      { error: 'Bad Request: Unable to complete inventory cancellation. The hold session may have already closed.' }, 
      { status: 400 }
    );
  }
}