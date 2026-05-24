import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Query the database to retrieve a listing of all registered warehouse nodes
    const warehouses = await prisma.warehouse.findMany({
      orderBy: {
        name: 'asc', // Sort alphabetically to keep the output consistent
      },
    });

    // Return the array payload back to the client
    return NextResponse.json(warehouses, { status: 200 });
  } catch (error) {
    // Catch connection disruptions and return a clean server error payload
    return NextResponse.json(
      { error: 'Internal Server Error: Unable to fetch warehouse coordinates.' },
      { status: 500 }
    );
  }
}