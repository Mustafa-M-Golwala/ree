export interface User {
  _id: string
  name: string
  email: string
  role: "user" | "admin"
  createdAt: string
  updatedAt: string
}

export interface Product {
  _id: string
  name: string
  description: string
  price: number
  category: string
  image?: string
  images?: string[]
  sizes?: string[]
  createdAt: string
  updatedAt: string
}

export interface Category {
  _id: string
  name: string
  description: string
  image?: string
  createdAt: string
  updatedAt: string
}

export interface CarouselSlide {
  _id: string
  title?: string
  subtitle?: string
  description?: string
  image: string
  buttonText?: string
  buttonVariant?: "primary" | "secondary"
  productIds: Array<string | Product>
  sortOrder?: number
  active: boolean
  createdAt?: string
  updatedAt?: string
}


export interface CartItem {
  productId: string
  name: string
  price: number
  quantity: number
  image: string
  size?: string
  customFrontImage?: File | null
  customBackImage?: File | null
}

export interface ShippingAddress {
  fullName: string
  phoneNumber: string
  address: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface OrderItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  size?: string
  customFrontImage?: string
  customBackImage?: string
}

export interface Order {
  _id: string
  userId: string | User
  items: OrderItem[]
  shippingAddress: ShippingAddress
  paymentMethod: string
  totalAmount: number
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  orderNotes?: string
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  googleLogin: (credential: string) => Promise<void>
  logout: () => void
  loading: boolean
}

export interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, quantity?: number, size?: string) => void
  removeItem: (productId: string, size?: string) => void
  updateQuantity: (productId: string, quantity: number, size?: string) => void
  clearCart: () => void
  getTotalPrice: () => number
  getTotalItems: () => number
}
