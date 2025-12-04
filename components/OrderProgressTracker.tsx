"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, Package, Truck, XCircle } from "lucide-react"

interface OrderProgressTrackerProps {
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  createdAt: string
}

export default function OrderProgressTracker({ status, createdAt }: OrderProgressTrackerProps) {
  const steps = [
    {
      key: "pending",
      label: "Order Placed",
      description: "Your order has been received",
      icon: Clock,
    },
    {
      key: "processing",
      label: "Processing",
      description: "We're preparing your order",
      icon: Package,
    },
    {
      key: "shipped",
      label: "Shipped",
      description: "Your order is on its way",
      icon: Truck,
    },
    {
      key: "delivered",
      label: "Delivered",
      description: "Order has been delivered",
      icon: CheckCircle,
    },
  ]

  const getStepStatus = (stepKey: string) => {
    if (status === "cancelled") {
      return stepKey === "pending" ? "completed" : "cancelled"
    }

    const statusOrder = ["pending", "processing", "shipped", "delivered"]
    const currentIndex = statusOrder.indexOf(status)
    const stepIndex = statusOrder.indexOf(stepKey)

    if (stepIndex <= currentIndex) {
      return "completed"
    }
    return "upcoming"
  }

  const getStepColor = (stepStatus: string) => {
    switch (stepStatus) {
      case "completed":
        return "text-green-600 bg-green-100 border-green-200"
      case "cancelled":
        return "text-gray-400 bg-gray-100 border-gray-200"
      default:
        return "text-gray-400 bg-gray-50 border-gray-200"
    }
  }

  const getConnectorColor = (stepKey: string, index: number) => {
    if (status === "cancelled") {
      return "bg-red-200"
    }

    const stepStatus = getStepStatus(stepKey)
    const nextStepStatus = index < steps.length - 1 ? getStepStatus(steps[index + 1].key) : "upcoming"

    if (stepStatus === "completed" && nextStepStatus === "completed") {
      return "bg-green-400"
    }
    return "bg-gray-200"
  }

  if (status === "cancelled") {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center justify-center mb-4">
          <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-red-800 mb-2">Order Cancelled</h3>
          <p className="text-red-600 mb-4">This order has been cancelled and will not be processed.</p>
          <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
            Cancelled on {new Date(createdAt).toLocaleDateString()}
          </Badge>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Progress</h3>

      <div className="relative">
        {steps.map((step, index) => {
          const stepStatus = getStepStatus(step.key)
          const StepIcon = step.icon
          const isActive = step.key === status

          return (
            <div key={step.key} className="relative flex items-start mb-8 last:mb-0">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className={`absolute left-6 top-12 w-0.5 h-16 ${getConnectorColor(step.key, index)}`} />
              )}

              {/* Step Icon */}
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-full border-2 ${getStepColor(stepStatus)} ${isActive ? "ring-2 ring-blue-200" : ""}`}
              >
                <StepIcon className="h-6 w-6" />
              </div>

              {/* Step Content */}
              <div className="ml-4 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4
                    className={`font-medium ${stepStatus === "completed" ? "text-green-800" : stepStatus === "cancelled" ? "text-gray-400" : "text-gray-600"}`}
                  >
                    {step.label}
                  </h4>
                  {isActive && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      Current
                    </Badge>
                  )}
                  {stepStatus === "completed" && !isActive && <CheckCircle className="h-4 w-4 text-green-600" />}
                </div>
                <p
                  className={`text-sm ${stepStatus === "completed" ? "text-green-600" : stepStatus === "cancelled" ? "text-gray-400" : "text-gray-500"}`}
                >
                  {step.description}
                </p>

                {/* Show timestamp for completed steps */}
                {stepStatus === "completed" && (
                  <p className="text-xs text-gray-400 mt-1">
                    {step.key === "pending" ? `Placed on ${new Date(createdAt).toLocaleDateString()}` : "Completed"}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Estimated Delivery */}
      {status !== "delivered" && status !== "cancelled" && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              Estimated Delivery: {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
