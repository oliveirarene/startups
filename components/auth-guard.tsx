"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { Lock, Eye, EyeOff } from "lucide-react"

interface AuthGuardProps {
  type: "admin" | "student" | "startup"
  startupId?: string
  children: React.ReactNode
  title: string
  description: string
}

export function AuthGuard({ type, startupId, children, title, description }: AuthGuardProps) {
  const {
    isAdminAuthenticated,
    isStudentAuthenticated,
    authenticatedStartup,
    adminPassword,
    studentPassword,
    startupPasswords,
    authenticateAdmin,
    authenticateStudent,
    authenticateStartup,
    changeAdminPassword,
    changeStudentPassword,
  } = useAuth()

  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")

  // Verificar se já está autenticado
  const isAuthenticated =
    (type === "admin" && isAdminAuthenticated) ||
    (type === "student" && isStudentAuthenticated) ||
    (type === "startup" && authenticatedStartup === startupId)

  if (isAuthenticated) {
    return <>{children}</>
  }

  const handleAuth = () => {
    setError("")
    let success = false

    if (type === "admin") {
      success = authenticateAdmin(password)
    } else if (type === "student") {
      success = authenticateStudent(password)
    } else if (type === "startup" && startupId) {
      success = authenticateStartup(startupId, password)
    }

    if (!success) {
      setError("Senha incorreta")
    }
    setPassword("")
  }

  const handlePasswordChange = () => {
    const success =
      type === "admin" ? changeAdminPassword(oldPassword, newPassword) : changeStudentPassword(oldPassword, newPassword)

    if (success) {
      setIsChangingPassword(false)
      setOldPassword("")
      setNewPassword("")
      setError("")
    } else {
      setError("Senha atual incorreta")
    }
  }

  const isFirstAccess =
    (type === "admin" && adminPassword === null) ||
    (type === "student" && studentPassword === null) ||
    (type === "startup" && startupId && !startupPasswords[startupId])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Lock className="w-12 h-12 mx-auto text-blue-600 mb-4" />
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {isFirstAccess
              ? `Defina uma senha para acessar ${description.toLowerCase()}`
              : `Digite a senha para acessar ${description.toLowerCase()}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">{isFirstAccess ? "Criar Senha" : "Senha"}</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAuth()}
                placeholder={isFirstAccess ? "Digite uma nova senha" : "Digite sua senha"}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          <Button onClick={handleAuth} className="w-full" disabled={!password.trim()}>
            {isFirstAccess ? "Criar e Acessar" : "Entrar"}
          </Button>

          {!isFirstAccess && type !== "startup" && (
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsChangingPassword(!isChangingPassword)}
                className="w-full"
              >
                Alterar Senha
              </Button>

              {isChangingPassword && (
                <div className="mt-4 space-y-3">
                  <Input
                    type="password"
                    placeholder="Senha atual"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="Nova senha"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handlePasswordChange} disabled={!oldPassword || !newPassword}>
                      Alterar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setIsChangingPassword(false)
                        setOldPassword("")
                        setNewPassword("")
                        setError("")
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
