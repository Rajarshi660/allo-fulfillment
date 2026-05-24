import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Query all products from the database and eagerly pull in 
    // their inventory records along with the warehouse context for each.
    const products = await prisma.product.findMany({
      include: {
        stocks: {
          include: {
            warehouse: true,
          },
        },
      },
    });

    // Return the relational data payload as a clean JSON array
    return NextResponse.json(products, { status: 200 });
  } catch (error) {
    // Prevent quiet failures by catching database errors and returning a 500 status
    return NextResponse.json(
      { error: 'Internal Server Error: Unable to fetch product inventory catalog.' },
      { status: 500 }
    );
  }
}