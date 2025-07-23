"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useEvaluation } from "@/contexts/evaluation-context"
import { useAuth } from "@/contexts/auth-context"
import { AuthGuard } from "@/components/auth-guard"
import { ArrowLeft, Plus, Trash2, LogOut } from "lucide-react"

function SetupContent() {
  const {
    startups,
    evaluators,
    criteria,
    addStartup,
    addEvaluator,
    addCriterion,
    removeStartup,
    removeEvaluator,
    removeCriterion,
  } = useEvaluation()

  const { logout } = useAuth()

  const [newStartup, setNewStartup] = useState("")
  const [newEvaluator, setNewEvaluator] = useState("")
  const [newCriterion, setNewCriterion] = useState("")

  const handleAddStartup = () => {
    if (newStartup.trim()) {
      addStartup(newStartup.trim())
      setNewStartup("")
    }
  }

  const handleAddEvaluator = () => {
    if (newEvaluator.trim()) {
      addEvaluator(newEvaluator.trim())
      setNewEvaluator("")
    }
  }

  const handleAddCriterion = () => {
    if (newCriterion.trim()) {
      addCriterion(newCriterion.trim())
      setNewCriterion("")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Preparação do Sistema</h1>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Startups */}
          <Card>
            <CardHeader>
              <CardTitle>Startups</CardTitle>
              <CardDescription>Adicione as startups que serão avaliadas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Nome da startup"
                  value={newStartup}
                  onChange={(e) => setNewStartup(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddStartup()}
                />
                <Button onClick={handleAddStartup} size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {startups.map((startup) => (
                  <div key={startup.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">{startup.name}</span>
                    <Button variant="ghost" size="sm" onClick={() => removeStartup(startup.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500">{startups.length} startups cadastradas</p>
            </CardContent>
          </Card>

          {/* Avaliadores */}
          <Card>
            <CardHeader>
              <CardTitle>Avaliadores</CardTitle>
              <CardDescription>Adicione os avaliadores (máximo 6)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Nome do avaliador"
                  value={newEvaluator}
                  onChange={(e) => setNewEvaluator(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddEvaluator()}
                  disabled={evaluators.length >= 6}
                />
                <Button onClick={handleAddEvaluator} size="sm" disabled={evaluators.length >= 6}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {evaluators.map((evaluator) => (
                  <div key={evaluator.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">{evaluator.name}</span>
                    <Button variant="ghost" size="sm" onClick={() => removeEvaluator(evaluator.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500">{evaluators.length}/6 avaliadores cadastrados</p>
            </CardContent>
          </Card>

          {/* Critérios */}
          <Card>
            <CardHeader>
              <CardTitle>Critérios</CardTitle>
              <CardDescription>Defina os critérios de avaliação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Nome do critério"
                  value={newCriterion}
                  onChange={(e) => setNewCriterion(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddCriterion()}
                />
                <Button onClick={handleAddCriterion} size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {criteria.map((criterion) => (
                  <div key={criterion.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">{criterion.name}</span>
                    <Button variant="ghost" size="sm" onClick={() => removeCriterion(criterion.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-500">{criteria.length} critérios cadastrados</p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Status da Configuração</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div
              className={`p-2 rounded ${startups.length > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
            >
              Startups: {startups.length > 0 ? "✓ Configurado" : "✗ Pendente"}
            </div>
            <div
              className={`p-2 rounded ${evaluators.length > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
            >
              Avaliadores: {evaluators.length > 0 ? "✓ Configurado" : "✗ Pendente"}
            </div>
            <div
              className={`p-2 rounded ${criteria.length > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
            >
              Critérios: {criteria.length > 0 ? "✓ Configurado" : "✗ Pendente"}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SetupPage() {
  return (
    <AuthGuard type="admin" title="Área Administrativa" description="a área de preparação do sistema">
      <SetupContent />
    </AuthGuard>
  )
}
