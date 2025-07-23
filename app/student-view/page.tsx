"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useEvaluation } from "@/contexts/evaluation-context"
import { useAuth } from "@/contexts/auth-context"
import { AuthGuard } from "@/components/auth-guard"
import { ArrowLeft, Trophy, Medal, Award, GraduationCap, LogOut, Building } from "lucide-react"

function StudentViewContent() {
  const { startups, evaluators, criteria, evaluations, comments } = useEvaluation()
  const { logout, isStudentAuthenticated, authenticatedStartup, authenticateStartup } = useAuth()
  const [startupLoginId, setStartupLoginId] = useState("")
  const [startupPassword, setStartupPassword] = useState("")
  const [loginError, setLoginError] = useState("")

  // Se é acesso de estudante geral, mostrar tudo
  // Se é acesso de startup específica, mostrar apenas dela
  const isGeneralStudentView = isStudentAuthenticated
  const isStartupSpecificView = !!authenticatedStartup

  const handleStartupLogin = () => {
    setLoginError("")
    const startup = startups.find((s) => s.id === startupLoginId)
    if (!startup) {
      setLoginError("Startup não encontrada")
      return
    }

    const success = authenticateStartup(startupLoginId, startupPassword)
    if (!success) {
      setLoginError("Senha incorreta")
    }
    setStartupPassword("")
  }

  // Calcular resultados
  const results = startups.map((startup) => {
    const startupEvaluations = evaluations.filter((e) => e.startupId === startup.id)

    // Calcular média por critério
    const criteriaScores = criteria.map((criterion) => {
      const criterionEvaluations = startupEvaluations.filter((e) => e.criterionId === criterion.id)
      const total = criterionEvaluations.reduce((sum, e) => sum + e.score, 0)
      const average = criterionEvaluations.length > 0 ? total / criterionEvaluations.length : 0
      return {
        criterionId: criterion.id,
        criterionName: criterion.name,
        average,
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

  // Filtrar resultados baseado no tipo de acesso
  const filteredResults = isStartupSpecificView
    ? rankedResults.filter((result) => result.startup.id === authenticatedStartup)
    : rankedResults

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />
      default:
        return (
          <span className="w-6 h-6 flex items-center justify-center text-lg font-bold text-gray-600">{position}</span>
        )
    }
  }

  const getScoreColor = (score: number) => {
    if (score < 6) return "text-red-600 bg-red-50 border-red-200"
    if (score >= 8) return "text-green-600 bg-green-50 border-green-200"
    return "text-yellow-600 bg-yellow-50 border-yellow-200"
  }

  if (startups.length === 0 || evaluations.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">Resultados das Startups</h1>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>

          <Card>
            <CardHeader className="text-center">
              <GraduationCap className="w-16 h-16 mx-auto text-blue-600 mb-4" />
              <CardTitle>Avaliações em Andamento</CardTitle>
              <CardDescription>Os resultados aparecerão aqui assim que as avaliações forem concluídas.</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/evaluate">
                <Button>Participar da Avaliação</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Se não está autenticado como estudante geral nem como startup específica, mostrar opções de login
  if (!isGeneralStudentView && !isStartupSpecificView) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Acesso aos Resultados</h1>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Login para Startup Específica */}
            <Card>
              <CardHeader className="text-center">
                <Building className="w-12 h-12 mx-auto text-orange-600 mb-4" />
                <CardTitle>Acesso da Startup</CardTitle>
                <CardDescription>Veja apenas os resultados da sua startup</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Selecione sua startup:</label>
                  <select
                    value={startupLoginId}
                    onChange={(e) => setStartupLoginId(e.target.value)}
                    className="w-full mt-1 p-2 border rounded-md"
                  >
                    <option value="">Selecione...</option>
                    {startups.map((startup) => (
                      <option key={startup.id} value={startup.id}>
                        {startup.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  type="password"
                  placeholder="Senha da startup"
                  value={startupPassword}
                  onChange={(e) => setStartupPassword(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleStartupLogin()}
                />
                {loginError && <p className="text-sm text-red-600">{loginError}</p>}
                <Button onClick={handleStartupLogin} className="w-full" disabled={!startupLoginId || !startupPassword}>
                  Acessar Meus Resultados
                </Button>
              </CardContent>
            </Card>

            {/* Acesso Geral (já protegido pelo AuthGuard) */}
            <Card>
              <CardHeader className="text-center">
                <GraduationCap className="w-12 h-12 mx-auto text-blue-600 mb-4" />
                <CardTitle>Acesso Geral</CardTitle>
                <CardDescription>Veja todos os resultados (requer senha de estudante)</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-gray-600 mb-4">Este acesso foi protegido por senha pelo administrador</p>
                <p className="text-xs text-gray-500">Você já está na tela de autenticação geral</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              {isStartupSpecificView ? (
                <Building className="w-8 h-8 text-orange-600" />
              ) : (
                <GraduationCap className="w-8 h-8 text-blue-600" />
              )}
              <h1 className="text-3xl font-bold text-gray-900">
                {isStartupSpecificView
                  ? `Resultados - ${startups.find((s) => s.id === authenticatedStartup)?.name}`
                  : "Resultados das Startups"}
              </h1>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>

        {/* Para startup específica, mostrar posição no ranking geral */}
        {isStartupSpecificView && (
          <Card className="mb-8 bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
            <CardHeader>
              <CardTitle className="text-orange-800">Sua Posição no Ranking</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredResults.map((result) => {
                const generalPosition = rankedResults.findIndex((r) => r.startup.id === result.startup.id) + 1
                return (
                  <div key={result.startup.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getRankIcon(generalPosition)}
                      <div>
                        <h3 className="font-bold text-xl text-orange-800">{result.startup.name}</h3>
                        <p className="text-orange-600">
                          {generalPosition}º lugar de {startups.length} startups
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-3xl font-bold px-4 py-2 rounded-lg border ${getScoreColor(result.finalAverage)}`}
                      >
                        {result.finalAverage.toFixed(2)}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">Média Final</p>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        )}

        {/* Pódio dos 3 primeiros (apenas para acesso geral) */}
        {isGeneralStudentView && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">🏆 Pódio Final</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {rankedResults.slice(0, 3).map((result, index) => (
                <Card
                  key={result.startup.id}
                  className={`text-center ${
                    index === 0
                      ? "bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-300"
                      : index === 1
                        ? "bg-gradient-to-br from-gray-50 to-slate-50 border-gray-300"
                        : "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-300"
                  }`}
                >
                  <CardHeader>
                    <div className="flex justify-center mb-2">{getRankIcon(index + 1)}</div>
                    <CardTitle className="text-xl">{result.startup.name}</CardTitle>
                    <CardDescription>
                      {index === 0 ? "🥇 Primeiro Lugar" : index === 1 ? "🥈 Segundo Lugar" : "🥉 Terceiro Lugar"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div
                      className={`text-3xl font-bold px-4 py-2 rounded-lg border ${getScoreColor(result.finalAverage)}`}
                    >
                      {result.finalAverage.toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">Média Final</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Ranking Completo (apenas para acesso geral) */}
        {isGeneralStudentView && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-2xl">📊 Ranking Completo</CardTitle>
              <CardDescription>Classificação de todas as startups participantes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {rankedResults.map((result, index) => (
                  <div
                    key={result.startup.id}
                    className={`flex items-center justify-between p-6 rounded-lg border-2 transition-all hover:shadow-md ${
                      index < 3
                        ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {getRankIcon(index + 1)}
                      <div>
                        <h3 className="font-bold text-xl text-gray-800">{result.startup.name}</h3>
                        <p className="text-sm text-gray-600">
                          Avaliada por {Math.floor(result.evaluationsCount / criteria.length)} de {evaluators.length}{" "}
                          avaliadores
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-3xl font-bold px-4 py-2 rounded-lg border ${getScoreColor(result.finalAverage)}`}
                      >
                        {result.finalAverage.toFixed(2)}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">de 10.0</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Detalhes das Avaliações */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            📋 {isStartupSpecificView ? "Detalhes da Sua Avaliação" : "Detalhes das Avaliações"}
          </h2>
          {filteredResults.map((result, rankIndex) => {
            const generalRank = isStartupSpecificView
              ? rankedResults.findIndex((r) => r.startup.id === result.startup.id) + 1
              : rankIndex + 1

            return (
              <Card key={result.startup.id} className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-3 text-xl">
                      {getRankIcon(generalRank)}
                      {result.startup.name}
                    </CardTitle>
                    <Badge variant="outline" className={`text-lg px-3 py-1 ${getScoreColor(result.finalAverage)}`}>
                      Média: {result.finalAverage.toFixed(2)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Notas por Critério */}
                    <div>
                      <h4 className="font-semibold text-lg mb-4 text-gray-800">📈 Notas por Critério</h4>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Critério</TableHead>
                            <TableHead>Média</TableHead>
                            <TableHead>Progresso</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {result.criteriaScores.map((criteriaScore) => (
                            <TableRow key={criteriaScore.criterionId}>
                              <TableCell className="font-medium">{criteriaScore.criterionName}</TableCell>
                              <TableCell>
                                <span
                                  className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(criteriaScore.average)}`}
                                >
                                  {criteriaScore.average.toFixed(2)}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full transition-all ${
                                      criteriaScore.average < 6
                                        ? "bg-red-500"
                                        : criteriaScore.average >= 8
                                          ? "bg-green-500"
                                          : "bg-yellow-500"
                                    }`}
                                    style={{ width: `${(criteriaScore.average / 10) * 100}%` }}
                                  />
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Comentários */}
                    <div>
                      <h4 className="font-semibold text-lg mb-4 text-gray-800">💬 Comentários dos Avaliadores</h4>
                      <div className="space-y-3 max-h-80 overflow-y-auto">
                        {result.comments.length > 0 ? (
                          result.comments.map((comment) => {
                            const evaluator = evaluators.find((e) => e.id === comment.evaluatorId)
                            return (
                              <div
                                key={comment.evaluatorId}
                                className="p-4 bg-blue-50 rounded-lg border border-blue-200"
                              >
                                <p className="text-sm font-semibold text-blue-800 mb-2">👤 {evaluator?.name}:</p>
                                <p className="text-sm text-gray-700 italic">"{comment.comment}"</p>
                              </div>
                            )
                          })
                        ) : (
                          <div className="p-4 bg-gray-50 rounded-lg text-center">
                            <p className="text-sm text-gray-500 italic">
                              Nenhum comentário foi registrado para esta startup
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Estatísticas */}
        <Card className="mt-8 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200">
          <CardHeader>
            <CardTitle className="text-2xl text-indigo-800">📊 Estatísticas da Competição</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-lg border border-indigo-200">
                <div className="text-3xl font-bold text-indigo-600">{startups.length}</div>
                <div className="text-sm text-gray-600">Startups Participantes</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-indigo-200">
                <div className="text-3xl font-bold text-indigo-600">{evaluators.length}</div>
                <div className="text-sm text-gray-600">Avaliadores</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-indigo-200">
                <div className="text-3xl font-bold text-indigo-600">{criteria.length}</div>
                <div className="text-sm text-gray-600">Critérios Avaliados</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg border border-indigo-200">
                <div className="text-3xl font-bold text-indigo-600">{evaluations.length}</div>
                <div className="text-sm text-gray-600">Total de Avaliações</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function StudentViewPage() {
  return (
    <AuthGuard type="student" title="Visualização dos Resultados" description="os resultados das startups">
      <StudentViewContent />
    </AuthGuard>
  )
}
