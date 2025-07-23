"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface AuthContextType {
  adminPassword: string | null
  studentPassword: string | null
  startupPasswords: Record<string, string>
  isAdminAuthenticated: boolean
  isStudentAuthenticated: boolean
  authenticatedStartup: string | null
  setAdminPassword: (password: string) => void
  setStudentPassword: (password: string) => void
  setStartupPassword: (startupId: string, password: string) => void
  authenticateAdmin: (password: string) => boolean
  authenticateStudent: (password: string) => boolean
  authenticateStartup: (startupId: string, password: string) => boolean
  changeAdminPassword: (oldPassword: string, newPassword: string) => boolean
  changeStudentPassword: (oldPassword: string, newPassword: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [adminPassword, setAdminPasswordState] = useState<string | null>(null)
  const [studentPassword, setStudentPasswordState] = useState<string | null>(null)
  const [startupPasswords, setStartupPasswordsState] = useState<Record<string, string>>({})
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false)
  const [isStudentAuthenticated, setIsStudentAuthenticated] = useState(false)
  const [authenticatedStartup, setAuthenticatedStartup] = useState<string | null>(null)

  const setAdminPassword = (password: string) => {
    setAdminPasswordState(password)
  }

  const setStudentPassword = (password: string) => {
    setStudentPasswordState(password)
  }

  const setStartupPassword = (startupId: string, password: string) => {
    setStartupPasswordsState((prev) => ({
      ...prev,
      [startupId]: password,
    }))
  }

  const authenticateAdmin = (password: string) => {
    if (adminPassword === null) {
      // Primeiro acesso - define a senha
      setAdminPassword(password)
      setIsAdminAuthenticated(true)
      return true
    }

    if (password === adminPassword) {
      setIsAdminAuthenticated(true)
      return true
    }
    return false
  }

  const authenticateStudent = (password: string) => {
    if (studentPassword === null) {
      // Primeiro acesso - define a senha
      setStudentPassword(password)
      setIsStudentAuthenticated(true)
      return true
    }

    if (password === studentPassword) {
      setIsStudentAuthenticated(true)
      return true
    }
    return false
  }

  const authenticateStartup = (startupId: string, password: string) => {
    if (!startupPasswords[startupId]) {
      // Primeiro acesso - define a senha
      setStartupPassword(startupId, password)
      setAuthenticatedStartup(startupId)
      return true
    }

    if (password === startupPasswords[startupId]) {
      setAuthenticatedStartup(startupId)
      return true
    }
    return false
  }

  const changeAdminPassword = (oldPassword: string, newPassword: string) => {
    if (oldPassword === adminPassword) {
      setAdminPassword(newPassword)
      return true
    }
    return false
  }

  const changeStudentPassword = (oldPassword: string, newPassword: string) => {
    if (oldPassword === studentPassword) {
      setStudentPassword(newPassword)
      return true
    }
    return false
  }

  const logout = () => {
    setIsAdminAuthenticated(false)
    setIsStudentAuthenticated(false)
    setAuthenticatedStartup(null)
  }

  return (
    <AuthContext.Provider
      value={{
        adminPassword,
        studentPassword,
        startupPasswords,
        isAdminAuthenticated,
        isStudentAuthenticated,
        authenticatedStartup,
        setAdminPassword,
        setStudentPassword,
        setStartupPassword,
        authenticateAdmin,
        authenticateStudent,
        authenticateStartup,
        changeAdminPassword,
        changeStudentPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
