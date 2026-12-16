// Mirrors the JPA entities of each microservice (same field names, enums as strings).
// LocalDateTime is serialized by Jackson as "yyyy-MM-ddTHH:mm:ss", BigDecimal as a number.

export type Role = 'STUDENT' | 'DRIVER' | 'ADMIN'
export type RideStatus = 'OPEN' | 'FULL' | 'COMPLETED' | 'CANCELLED'
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED'
export type PaymentMethod = 'CARD' | 'CASH' | 'WALLET'
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
export type NotificationType = 'INFO' | 'BOOKING' | 'PAYMENT' | 'RIDE' | 'SYSTEM'
export type ComplaintStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'

/** MS1 user-service, /api/users */
export interface User {
  id?: number
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  university?: string | null
  role: Role
  createdAt?: string
}

/** MS2 ride-service, /api/rides */
export interface Ride {
  id?: number
  driverId: number
  departure: string
  destination: string
  departureTime: string
  availableSeats: number
  pricePerSeat: number
  vehicleModel?: string | null
  vehiclePlate?: string | null
  status: RideStatus
}

/** MS3 booking-service, /api/bookings */
export interface Booking {
  id?: number
  rideId: number
  passengerId: number
  seats: number
  status: BookingStatus
  createdAt?: string
}

/** MS4 payment-service, /api/payments */
export interface Payment {
  id?: number
  bookingId: number
  userId: number
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  transactionRef?: string | null
  createdAt?: string
}

/** MS5 notification-service, /api/notifications */
export interface Notification {
  id?: number
  userId: number
  title: string
  message: string
  type: NotificationType
  seen?: boolean | null
  createdAt?: string
}

/** MS6 review-service, /api/reviews */
export interface Review {
  id?: number
  rideId: number
  reviewerId: number
  driverId: number
  rating: number
  comment?: string | null
  createdAt?: string
}

/** MS7 complaint-service, /api/complaints */
export interface Complaint {
  id?: number
  userId: number
  rideId?: number | null
  subject: string
  description: string
  status: ComplaintStatus
  response?: string | null
  createdAt?: string
}

export interface EntityMap {
  users: User
  rides: Ride
  bookings: Booking
  payments: Payment
  notifications: Notification
  reviews: Review
  complaints: Complaint
}

export type ResourceKey = keyof EntityMap
