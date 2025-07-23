"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useEvaluation } from "@/contexts/evaluation-context"
import { useAuth } from "@/contexts/auth-context"
import { AuthGuard } from "@/components/auth-guard"
import { ArrowLeft, Trophy, Medal, Award, Edit, Save, X, LogOut } from "lucide-react"

function ResultsContent() {
  const { startups, evaluators, criteria, evaluations, comments, addEvaluation } = useEvaluation()
  const { logout } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [editingScores, setEditingScores] = useState<Record<string, number>>({})

  // Inicializar scores para edição
  const initializeEditingScores = () => {
    const scores: Record<string, number> = {}
    evaluations.forEach((evaluation) => {
      const key = `${evaluation.startupId}-${evaluation.evaluatorId}-${evaluation.criterionId}`
      scores[key] = evaluation.score
    })
    setEditingScores(scores)
  }

  const handleStartEditing = () => {
    initializeEditingScores()
    setIsEditing(true)
  }

  const handleCancelEditing = () => {
    setIsEditing(false)
    setEditingScores({})
  }

  const handleSaveChanges = () => {
    // Atualizar todas as avaliações com os novos valores
    Object.entries(editingScores).forEach(([key, score]) => {
      const [startupId, evaluatorId, criterionId] = key.split("-")
      addEvaluation({
        startupId,
        evaluatorId,
        criterionId,
        score,
      })
    })
    setIsEditing(false)
    setEditingScores({})
  }

  const handleScoreChange = (key: string, newScore: number) => {
    setEditingScores((prev) => ({
      ...prev,
      [key]: newScore,
    }))
  }

  // Calcular resultados
  const results = startups.map((startup) => {
    const startupEvaluations = evaluations.filter((e) => e.startupId === startup.id)

    // Calcular média por critério
    const criteriaScores = criteria.map((criterion) => {
      const criterionEvaluations = startupEvaluations.filter((e) => e.criterionId === criterion.id)
      const total = criterionEvaluations.reduce((sum, e) => sum + e.score, 0)
      const average = criterionEvaluations.length > 0 ? total / criterionEvaluations.length : 0

      // Organizar avaliações por avaliador
      const evaluationsByEvaluator = evaluators.map((evaluator) => {
        const evaluation = criterionEvaluations.find((e) => e.evaluatorId === evaluator.id)
        return {
          evaluator,
          evaluation,
          score: evaluation?.score || 0,
        }
      })

      return {
        criterionId: criterion.id,
        criterionName: criterion.name,
        average,
        evaluationsByEvaluator,
      }
    })

    // Calcular média geral
    const totalScore = criteriaScores.reduce((sum, c) => sum + c.average, 0)
    const finalAverage = criteriaScores.length > 0 ? totalScore / criteriaScores.length : 0

    // Buscar comentários
    const startupComments = comments.filter((c) => c.startupId === startup.id)

    return {
      startup,
      criteriaScores,
      totalScore,
      finalAverage,
      comments: startupComments,
      evaluationsCount: startupEvaluations.length,
    }
  })

  // Ordenar por média final (maior para menor)
  const rankedResults = results.sort((a, b) => b.finalAverage - a.finalAverage)

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold">{position}</span>
    }
  }

  const getScoreColor = (score: number) => {
    if (score < 6) return "text-red-600 bg-red-50"
    if (score >= 8) return "text-green-600 bg-green-50"
    return "text-yellow-600 bg-yellow-50"
  }

  if (startups.length === 0 || evaluations.length === 0) {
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
              <h1 className="text-3xl font-bold text-gray-900">Resultados</h1>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Nenhuma avaliação encontrada</CardTitle>
              <CardDescription>É necessário realizar avaliações antes de visualizar os resultados.</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/evaluate">
                <Button>Iniciar Avaliações</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Resultados Finais</h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Controles de Edição */}
            {!isEditing ? (
              <Button onClick={handleStartEditing} variant="outline" className="flex items-center gap-2 bg-transparent">
                <Edit className="w-4 h-4" />
                Editar Notas
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button onClick={handleSaveChanges} className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  Salvar Alterações
                </Button>
                <Button
                  onClick={handleCancelEditing}
                  variant="outline"
                  className="flex items-center gap-2 bg-transparent"
                >
                  <X className="w-4 h-4" />
                  Cancelar
                </Button>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {isEditing && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 font-medium">Modo de Edição Ativo</p>
            <p className="text-blue-600 text-sm">
              Você pode alterar as notas diretamente nas tabelas abaixo. Clique em "Salvar Alterações" para confirmar.
            </p>
          </div>
        )}

        {/* Ranking Geral */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Ranking Final</CardTitle>
            <CardDescription>Classificação das startups por média geral</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rankedResults.map((result, index) => (
                <div
                  key={result.startup.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    index < 3 ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200" : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {getRankIcon(index + 1)}
                    <div>
                      <h3 className="font-semibold text-lg">{result.startup.name}</h3>
                      <p className="text-sm text-gray-500">
                        {result.evaluationsCount} avaliações de {evaluators.length * criteria.length} possíveis
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold px-3 py-1 rounded ${getScoreColor(result.finalAverage)}`}>
                      {result.finalAverage.toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Total: {result.totalScore.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Detalhamento por Startup */}
        <div className="space-y-6">
          {rankedResults.map((result, rankIndex) => (
            <Card key={result.startup.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    {getRankIcon(rankIndex + 1)}
                    {result.startup.name}
                  </CardTitle>
                  <Badge variant="outline" className={getScoreColor(result.finalAverage)}>
                    Média: {result.finalAverage.toFixed(2)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Notas por Critério */}
                  <div>
                    <h4 className="font-semibold mb-4">Notas por Critério e Avaliador</h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Critério</TableHead>
                          <TableHead>Média</TableHead>
                          <TableHead>Notas por Avaliador</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.criteriaScores.map((criteriaScore) => (
                          <TableRow key={criteriaScore.criterionId}>
                            <TableCell className="font-medium">{criteriaScore.criterionName}</TableCell>
                            <TableCell>
                              <span
                                className={`px-2 py-1 rounded text-sm font-medium ${getScoreColor(criteriaScore.average)}`}
                              >
                                {criteriaScore.average.toFixed(2)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-2">
                                {criteriaScore.evaluationsByEvaluator.map((item) => {
                                  const key = `${result.startup.id}-${item.evaluator.id}-${criteriaScore.criterionId}`
                                  const currentScore = isEditing ? editingScores[key] || item.score : item.score

                                  return (
                                    <div key={item.evaluator.id} className="flex items-center gap-2">
                                      <span className="text-xs text-gray-600 w-20 truncate" title={item.evaluator.name}>
                                        {item.evaluator.name}:
                                      </span>
                                      {isEditing && item.evaluation ? (
                                        <Input
                                          type="number"
                                          min="0"
                                          max="10"
                                          step="0.1"
                                          value={currentScore}
                                          onChange={(e) =>
                                            handleScoreChange(key, Number.parseFloat(e.target.value) || 0)
                                          }
                                          className="w-16 h-6 text-xs"
                                        />
                                      ) : (
                                        <span
                                          className={`px-2 py-1 rounded text-xs min-w-[2rem] text-center ${
                                            currentScore < 6 ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-800"
                                          }`}
                                        >
                                          {item.evaluation ? currentScore.toFixed(1) : "-"}
                                        </span>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Comentários */}
                  <div>
                    <h4 className="font-semibold mb-4">Comentários dos Avaliadores</h4>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {result.comments.length > 0 ? (
                        result.comments.map((comment) => {
                          const evaluator = evaluators.find((e) => e.id === comment.evaluatorId)
                          return (
                            <div key={comment.evaluatorId} className="p-3 bg-gray-50 rounded">
                              <p className="text-sm font-medium text-gray-700 mb-1">{evaluator?.name}:</p>
                              <p className="text-sm text-gray-600">{comment.comment}</p>
                            </div>
                          )
                        })
                      ) : (
                        <p className="text-sm text-gray-500 italic">Nenhum comentário registrado</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Estatísticas Gerais */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Estatísticas Gerais</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-blue-50 rounded">
                <div className="text-2xl font-bold text-blue-600">{startups.length}</div>
                <div className="text-sm text-gray-600">Startups</div>
              </div>
              <div className="p-4 bg-green-50 rounded">
                <div className="text-2xl font-bold text-green-600">{evaluators.length}</div>
                <div className="text-sm text-gray-600">Avaliadores</div>
              </div>
              <div className="p-4 bg-purple-50 rounded">
                <div className="text-2xl font-bold text-purple-600">{criteria.length}</div>
                <div className="text-sm text-gray-600">Critérios</div>
              </div>
              <div className="p-4 bg-orange-50 rounded">
                <div className="text-2xl font-bold text-orange-600">{evaluations.length}</div>
                <div className="text-sm text-gray-600">Avaliações</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ResultsPage() {
  return (
    <AuthGuard type="admin" title="Resultados Administrativos" description="os resultados completos do sistema">
      <ResultsContent />
    </AuthGuard>
  )
}
