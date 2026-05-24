// Define the absolute state possibilities for a stock reservation slot
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'RELEASED';

// Structure of a physical warehousing center node
export interface Warehouse {
  id: string;
  name: string;
  location: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

// Relational structure tracking stock allocations per product per warehouse
export interface Inventory {
  id: string;
  productId: string;
  warehouseId: string;
  total: number;         // Absolute physical inventory on the shelf
  reserved: number;      // Quantity currently locked in active client checkouts
  warehouse?: Warehouse; // Embedded warehouse metadata fields
}

// Core product asset blueprint
export interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string | null;
  price: number;          // Stored natively as an integer in cents/paise
  stocks?: Inventory[];  // Collection of warehouse inventory entries linked to this product
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

// Structure for a secure checkout reservation hold ledger slip
export interface Reservation {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  status: ReservationStatus;
  expiresAt: string | Date; // Fixed absolute 10-minute expiry boundary
  createdAt?: string | Date;
  updatedAt?: string | Date;
}