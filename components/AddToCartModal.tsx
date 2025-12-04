"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, Palette } from "lucide-react"
import LoginModal from "./LoginModal"
import type { Product } from "@/lib/types"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/contexts/AuthContext"

interface AddToCartModalProps {
  product: Product
  isOpen: boolean
  onClose: () => void
}

export default function AddToCartModal({ product, isOpen, onClose }: AddToCartModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState("")
  const [customFrontImage, setCustomFrontImage] = useState<File | null>(null)
  const [customBackImage, setCustomBackImage] = useState<File | null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const { addToCart } = useCart()
  const { user } = useAuth()

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"]

  const handleAddToCart = () => {
    if (!user) {
      setShowLoginModal(true)
      return
    }

    if (!selectedSize) {
      alert("Please select a size")
      return
    }

    const cartItem = {
      ...product,
      quantity,
      selectedSize,
      customFrontImage,
      customBackImage,
    }

    addToCart(cartItem)
    onClose()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "front" | "back") => {
    const file = e.target.files?.[0]
    if (file) {
      if (type === "front") {
        setCustomFrontImage(file)
      } else {
        setCustomBackImage(file)
      }
    }
  }

  if (!isOpen) return null

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Add to Cart
              {product.printable && (
                <div className="flex items-center gap-1 text-blue-600">
                  <Palette className="h-4 w-4" />
                  <span className="text-sm">Customizable</span>
                </div>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">{product.name}</h3>
              {selectedSize && <p className="text-sm text-gray-600">Size: {selectedSize}</p>}
              <p className="text-green-600 font-bold">₹{product.price.toFixed(2)}</p>
              {product.printable && (
                <div className="flex items-center gap-1 mt-1">
                  <Palette className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-600">This product supports custom printing</span>
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={product.quantity}
                value={quantity}
                onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
                className="mt-1"
              />
            </div>

            {/* Only show custom image upload if product is printable */}
            {product.printable === true && (
              <div className="space-y-4 border-t pt-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-blue-600" />
                  <Label className="text-blue-600 font-medium">Custom Images (Optional)</Label>
                </div>

                <div>
                  <Label className="text-sm text-gray-600">Front Image</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "front")}
                      className="flex-1"
                    />
                    <Upload className="h-4 w-4 text-gray-400" />
                  </div>
                  {customFrontImage && (
                    <p className="text-sm text-green-600">✓ Front image selected: {customFrontImage.name}</p>
                  )}
                </div>

                <div>
                  <Label className="text-sm text-gray-600">Back Image</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "back")}
                      className="flex-1"
                    />
                    <Upload className="h-4 w-4 text-gray-400" />
                  </div>
                  {customBackImage && (
                    <p className="text-sm text-green-600">✓ Back image selected: {customBackImage.name}</p>
                  )}
                </div>
              </div>
            )}

            {/* Show message if product is not printable */}
            {product.printable !== true && (
              <div className="bg-gray-50 p-3 rounded-lg border-t">
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <span>ℹ️</span>
                  This product does not support custom image printing.
                </p>
              </div>
            )}

            {/* Size Selection */}
            <div>
              <Label className="text-sm font-medium">Size *</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSize(size)}
                    className="h-10"
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="pt-4">
              <Button onClick={handleAddToCart} className="w-full" size="lg" disabled={!selectedSize}>
                Add to Cart - ₹{(product.price * quantity).toFixed(2)}
              </Button>
              {!selectedSize && <p className="text-sm text-red-500 mt-1">Please select a size</p>}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onSwitchToRegister={() => setShowLoginModal(false)}
        />
      )}
    </>
  )
}
