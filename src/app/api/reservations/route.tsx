import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { z } from 'zod';

// Define a strict validation schema for incoming request bodies
const reservationRequestSchema = z.object({
  productId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  quantity: z.number().int().positive().default(1),
});

export async function POST(req: Request) {
  // Capture the optional idempotency key provided by the client header
  const idempotencyKey = req.headers.get('idempotency-key');
  
  // If a key is present, verify against Upstash Redis to see if it has been handled before
  if (idempotencyKey) {
    const cachedResponse = await redis.get(`idempotency:${idempotencyKey}`);
    if (cachedResponse) {
      // Instantly return the exact previous response payload without re-running code
      return NextResponse.json(cachedResponse, { status: 200 });
    }
  }

  try {
    const body = await req.json();
    
    // Validate request data structures using Zod
    const { productId, warehouseId, quantity } = reservationRequestSchema.parse(body);
    
    // Establish a fixed 10-minute hold timestamp
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Execute database operations inside an isolated transaction blocks framework
    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch current warehouse inventory levels for this specific product
      const inventory = await tx.inventory.findUnique({
        where: {
          productId_warehouseId: { productId, warehouseId },
        },
      });

      // 2. Concurrency Safety Check: Validate actual availability balances
      if (!inventory || (inventory.total - inventory.reserved) < quantity) {
        throw new Error('409_CONFLICT');
      }

      // 3. Atomically increment the reserved stock allocation counter
      await tx.inventory.update({
        where: {
          productId_warehouseId: { productId, warehouseId },
        },
        data: {
          reserved: { increment: quantity },
        },
      });

      // 4. Record a new placeholder reservation tracking log
      return await tx.reservation.create({
        data: {
          productId,
          warehouseId,
          quantity,
          expiresAt,
          status: 'PENDING',
        },
      });
    });

    const successPayload = { success: true, reservation: result };

    // Cache the response payload inside Redis for 24 hours (86,400 seconds) if idempotency was tracked
    if (idempotencyKey) {
      await redis.set(`idempotency:${idempotencyKey}`, successPayload, { ex: 86400 });
    }

    return NextResponse.json(successPayload, { status: 201 });
  } catch (error: any) {
    // Return an explicit 409 error status code if concurrent check requests outpace available units
    if (error.message === '409_CONFLICT') {
      return NextResponse.json(
        { error: 'Conflict: Insufficient stock allocation spaces available for this item.' },
        { status: 409 }
      );
    }

    // Capture parsing discrepancies or structural validation errors thrown by Zod
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Bad Request: Invalid format parameters provided.', details: error.errors },
        { status: 400 }
      );
    }

    // Catch general runtime server errors
    return NextResponse.json(
      { error: 'Internal Server Error: Unable to process allocation hold.' },
      { status: 500 }
    );
  }
}