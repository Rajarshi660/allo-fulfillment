import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  // 1. Security Check: Validate authorization passkeys to stop random internet users from pinging this URL
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized Access: Invalid Token', { status: 401 });
  }

  try {
    // 2. Query the database for any holds still marked 'PENDING' whose expiry clock has run out
    const expiredReservations = await prisma.reservation.findMany({
      where: {
        status: 'PENDING',
        expiresAt: { lt: new Date() } // "Less than current time" means it is in the past
      }
    });

    // If no expired holds are found, exit early cleanly
    if (expiredReservations.length === 0) {
      return NextResponse.json({ success: true, processedCount: 0 }, { status: 200 });
    }

    // 3. Loop through the dead orders and fix their inventory pools inside transactional bounds
    for (const resv of expiredReservations) {
      await prisma.$transaction(async (tx) => {
        // Step A: Subtract the held quantity from the 'reserved' allocation column
        await tx.inventory.update({
          where: {
            productId_warehouseId: {
              productId: resv.productId,
              warehouseId: resv.warehouseId
            }
          },
          data: {
            reserved: { decrement: resv.quantity }
          }
        });

        // Step B: Mark the reservation record as RELEASED so it doesn't get picked up by the next run
        await tx.reservation.update({
          where: { id: resv.id },
          data: { status: 'RELEASED' }
        });
      });
    }

    // 4. Return the processed item count back to the monitoring panel logs
    return NextResponse.json({ 
      success: true, 
      processedCount: expiredReservations.length 
    }, { status: 200 });

  } catch (err) {
    // Catch database processing exceptions gracefully
    return NextResponse.json(
      { error: 'Internal Server Error: Background janitor execution was interrupted.' },
      { status: 500 }
    );
  }
}