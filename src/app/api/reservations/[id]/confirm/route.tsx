import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Locate the reservation matching the URL parameter ID
      const resv = await tx.reservation.findUnique({ 
        where: { id } 
      });

      if (!resv) {
        throw new Error('404_NOT_FOUND');
      }
      
      // 2. Bypasses modification steps if the order was already confirmed
      if (resv.status === 'CONFIRMED') {
        return resv;
      }
      
      // 3. Concurrency check: Reject if the window expired or was cancelled early
      if (resv.status === 'RELEASED' || new Date() > resv.expiresAt) {
        throw new Error('410_GONE');
      }

      // 4. Transform temporary hold allocations into permanent structural deductions
      // Decrements absolute total stock units and steps down the active hold metrics counter
      await tx.inventory.update({
        where: {
          productId_warehouseId: {
            productId: resv.productId,
            warehouseId: resv.warehouseId,
          },
        },
        data: {
          total: { decrement: resv.quantity },
          reserved: { decrement: resv.quantity },
        },
      });

      // 5. Update state flags to lock down modifications
      return await tx.reservation.update({
        where: { id },
        data: { status: 'CONFIRMED' },
      });
    });

    return NextResponse.json({ success: true, reservation: result }, { status: 200 });
  } catch (error: any) {
    // Return explicit 410 Gone status code requested by the problem statement if timer ran out
    if (error.message === '410_GONE') {
      return NextResponse.json(
        { error: 'Gone: The reservation window has expired. Stock has been recycled.' },
        { status: 410 }
      );
    }
    
    // Fallback error handler for invalid reservation records
    return NextResponse.json(
      { error: 'Not Found: Target reservation record does not exist.' },
      { status: 404 }
    );
  }
}