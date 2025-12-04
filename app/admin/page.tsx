"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import AdminPanel from "@/components/AdminPanel"

export default function AdminPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [debugInfo, setDebugInfo] = useState("")

  useEffect(() => {
    console.log("Admin page - User:", user)
    console.log("Admin page - Loading:", loading)

    if (!loading) {
      if (!user) {
        setDebugInfo("No user found - redirecting to home")
        router.push("/")
      } else if (user.role !== "admin") {
        setDebugInfo(`User role is "${user.role}" but needs "admin" - redirecting to home`)
        router.push("/")
      } else {
        setDebugInfo(`✅ Admin access granted for ${user.name}`)
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading admin panel...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
          <h1 className="text-2xl font-bold text-red-800 mb-4">Access Denied</h1>
          <p className="text-red-600 mb-4">You need admin privileges to access this page.</p>
          <p className="text-sm text-gray-600">{debugInfo}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="bg-green-50 border border-green-200 p-4 mb-6">
        <p className="text-green-800">✅ {debugInfo}</p>
      </div>
      <AdminPanel />
    </div>
  )
}
