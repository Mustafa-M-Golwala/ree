const BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

function getAuthHeader() {
  const token = getToken()
  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

// ========== AUTH ==========

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to login")
  return data
}

export async function registerUser(name: string, email: string, password: string) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to register")
  return data
}

// ========== ORDERS ==========

export async function createOrder(orderData: any) {
  const res = await fetch(`${BASE}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(orderData),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to create order")
  return data
}

export async function createOrderWithImages(orderData: any, customImages: { [key: string]: File[] }) {
  const formData = new FormData()

  // Add order data as JSON string
  formData.append("items", JSON.stringify(orderData.items))
  formData.append("shippingAddress", JSON.stringify(orderData.shippingAddress))
  formData.append("paymentMethod", orderData.paymentMethod || "card")
  formData.append("orderNotes", orderData.orderNotes || "")

  // Add custom images
  if (customImages.customFrontImage) {
    customImages.customFrontImage.forEach((file, index) => {
      if (file.size > 0) {
        formData.append(`customFrontImage`, file)
      }
    })
  }

  if (customImages.customBackImage) {
    customImages.customBackImage.forEach((file, index) => {
      if (file.size > 0) {
        formData.append(`customBackImage`, file)
      }
    })
  }

  const res = await fetch(`${BASE}/orders`, {
    method: "POST",
    headers: getAuthHeader(),
    body: formData,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to create order")
  return data
}

export async function getUserOrders() {
  const res = await fetch(`${BASE}/orders/my-orders`, {
    method: "GET",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to fetch orders")
  return data
}

export async function getOrder(orderId: string) {
  const res = await fetch(`${BASE}/orders/${orderId}`, {
    method: "GET",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to fetch order")
  return data
}

export async function cancelOrder(orderId: string) {
  const res = await fetch(`${BASE}/orders/${orderId}/cancel`, {
    method: "PUT",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to cancel order")
  return data
}

export async function deleteOrder(orderId: string) {
  const res = await fetch(`${BASE}/orders/${orderId}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to delete order")
  return data
}

// ========== ADMIN ORDERS ==========

export async function getOrders() {
  const res = await fetch(`${BASE}/orders/admin/all`, {
    method: "GET",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  // Handle token expiration gracefully
  if (!res.ok) {
    if (data.message === "Token has expired" || data.message?.includes("token")) {
      // Clear expired token
      if (typeof window !== "undefined") {
        localStorage.removeItem("token")
      }
      throw new Error("Session expired. Please login again.")
    }
    throw new Error(data.message || "Failed to fetch orders")
  }
  return data
}

export async function updateOrderStatus(orderId: string, status: string) {
  const res = await fetch(`${BASE}/orders/${orderId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify({ status }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to update order status")
  return data
}

export async function deleteOrderAdmin(orderId: string) {
  const res = await fetch(`${BASE}/orders/${orderId}/admin`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to delete order")
  return data
}

// ========== COUPONS ==========

export async function validateCoupon(code: string, orderAmount: number) {
  const res = await fetch(`${BASE}/coupons/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify({ code, orderAmount }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to validate coupon")
  return data
}

export async function getCoupons() {
  const res = await fetch(`${BASE}/coupons/admin/all`, {
    method: "GET",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  // Handle token expiration gracefully
  if (!res.ok) {
    if (data.message === "Token has expired" || data.message?.includes("token")) {
      // Clear expired token
      if (typeof window !== "undefined") {
        localStorage.removeItem("token")
      }
      throw new Error("Session expired. Please login again.")
    }
    throw new Error(data.message || "Failed to fetch coupons")
  }
  return data
}

export async function createCoupon(couponData: any) {
  const res = await fetch(`${BASE}/coupons`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(couponData),
  })
  if (!res.ok) throw new Error("Failed to create coupon")
  return res.json()
}

export async function updateCoupon(id: string, couponData: any) {
  const res = await fetch(`${BASE}/coupons/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(couponData),
  })
  if (!res.ok) throw new Error("Failed to update coupon")
  return res.json()
}

export async function deleteCoupon(id: string) {
  const res = await fetch(`${BASE}/coupons/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  if (!res.ok) throw new Error("Failed to delete coupon")
  return res.json()
}

// ========== PRODUCTS ==========

export async function getProducts() {
  const res = await fetch(`${BASE}/products`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch products")
  return res.json()
}

export async function getProduct(id: string) {
  const res = await fetch(`${BASE}/products/${id}`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch product")
  return res.json()
}

export async function createProduct(product: any) {
  const res = await fetch(`${BASE}/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(product),
  })
  if (!res.ok) throw new Error("Failed to create product")
  return res.json()
}

export async function updateProduct(id: string, product: any) {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(product),
  })
  if (!res.ok) throw new Error("Failed to update product")
  return res.json()
}

export async function deleteProduct(id: string) {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  if (!res.ok) throw new Error("Failed to delete product")
  return res.json()
}

// ========== CATEGORIES ==========

export async function getCategories() {
  const res = await fetch(`${BASE}/categories`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch categories")
  return res.json()
}

export async function createCategory(category: any) {
  const res = await fetch(`${BASE}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(category),
  })
  if (!res.ok) throw new Error("Failed to create category")
  return res.json()
}

export async function updateCategory(id: string, category: any) {
  const res = await fetch(`${BASE}/categories/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(category),
  })
  if (!res.ok) throw new Error("Failed to update category")
  return res.json()
}

export async function deleteCategory(id: string) {
  const res = await fetch(`${BASE}/categories/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  if (!res.ok) throw new Error("Failed to delete category")
  return res.json()
}

// ========== CAROUSEL ==========

export async function getCarouselSlides(activeOnly = false, populate = false) {
  const params = new URLSearchParams()
  if (activeOnly) params.append("active", "true")
  if (populate) params.append("populate", "1")
  const url = `${BASE}/carousel${params.toString() ? "?" + params.toString() : ""}`
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch carousel slides")
  return res.json()
}

export async function getCarouselSlide(id: string, populate = false) {
  const url = `${BASE}/carousel/${id}${populate ? "?populate=1" : ""}`
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch slide")
  return res.json()
}

export async function createCarouselSlide(payload: any) {
  const res = await fetch(`${BASE}/carousel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Failed to create slide")
  return res.json()
}

export async function updateCarouselSlide(id: string, payload: any) {
  const res = await fetch(`${BASE}/carousel/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Failed to update slide")
  return res.json()
}

export async function deleteCarouselSlide(id: string) {
  const res = await fetch(`${BASE}/carousel/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  if (!res.ok) throw new Error("Failed to delete slide")
  return res.json()
}

// ========== FAVORITES ==========

export async function getFavorites() {
  const res = await fetch(`${BASE}/favorites`, {
    method: "GET",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to fetch favorites")
  return data
}

export async function addToFavorites(productId: string) {
  const res = await fetch(`${BASE}/favorites/${productId}`, {
    method: "POST",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  // Return success even if product is already in favorites
  if (!res.ok && data.message !== "Product already in favorites") {
    throw new Error(data.message || "Failed to add to favorites")
  }
  return data
}

export async function removeFromFavorites(productId: string) {
  const res = await fetch(`${BASE}/favorites/${productId}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || "Failed to remove from favorites")
  return data
}

// ========== SETTINGS ==========

export async function getSettings() {
  const res = await fetch(`${BASE}/settings`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch settings")
  return res.json()
}

export async function updateSettings(settings: any) {
  const res = await fetch(`${BASE}/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify(settings),
  })
  if (!res.ok) throw new Error("Failed to update settings")
  return res.json()
}

// ========== REVIEWS ==========

export async function getProductReviews(productId: string) {
  const res = await fetch(`${BASE}/reviews/product/${productId}`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch reviews")
  return res.json()
}

export async function addReview(productId: string, rating: number, comment = "") {
  const res = await fetch(`${BASE}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
    },
    body: JSON.stringify({ productId, rating, comment }),
  })
  if (!res.ok) throw new Error("Failed to add review")
  return res.json()
}
