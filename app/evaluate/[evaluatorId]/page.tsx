"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table as TableUI, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useEvaluation } from "@/contexts/evaluation-context"
import { ArrowLeft, Save, CheckCircle, PartyPopper, Download, FileText, Code, TableIcon } from "lucide-react"
import { generateEvaluationExport, downloadEvaluationFile } from "@/utils/export-evaluations"
import { EvaluationPreview } from "@/components/evaluation-preview"

interface PageProps {
  params: {
    evaluatorId: string
  }
}

export default function EvaluatorPage({ params }: PageProps) {
  const { evaluators, startups, criteria, evaluations, comments, addEvaluation, addComment } = useEvaluation()
  const [currentStartupIndex, setCurrentStartupIndex] = useState(0)
  const [scores, setScores] = useState<Record<string, number>>({})
  const [comment, setComment] = useState("")
  const [showCompletionMessage, setShowCompletionMessage] = useState(false)

  const evaluator = evaluators.find((e) => e.id === params.evaluatorId)

  // Verificar se o avaliador já avaliou todas as startups
  const checkIfAllEvaluated = () => {
    if (!evaluator) return false

    const totalExpectedEvaluations = startups.length * criteria.length
    const evaluatorEvaluations = evaluations.filter((e) => e.evaluatorId === evaluator.id)

    return evaluatorEvaluations.length >= totalExpectedEvaluations
  }

  const allEvaluated = checkIfAllEvaluated()
  const currentStartup = startups[currentStartupIndex]

  // Carregar avaliações existentes
  const loadExistingData = () => {
    if (!currentStartup || !evaluator) return

    const existingScores: Record<string, number> = {}
    criteria.forEach((criterion) => {
      const evaluation = evaluations.find(
        (e) => e.startupId === currentStartup.id && e.evaluatorId === evaluator.id && e.criterionId === criterion.id,
      )
      if (evaluation) {
        existingScores[criterion.id] = evaluation.score
      }
    })
    setScores(existingScores)

    const existingComment = comments.find((c) => c.startupId === currentStartup.id && c.evaluatorId === evaluator.id)
    setComment(existingComment?.comment || "")
  }

  // Carregar dados quando mudar de startup
  useEffect(() => {
    if (evaluator && currentStartup) {
      loadExistingData()
    }
  }, [currentStartupIndex, evaluator, startups, evaluations, comments, criteria])

  // Verificar se todas as avaliações foram concluídas
  useEffect(() => {
    if (allEvaluated && !showCompletionMessage) {
      setShowCompletionMessage(true)
    }
  }, [allEvaluated])

  const handleScoreChange = (criterionId: string, value: string) => {
    const numValue = Number.parseFloat(value)

    // Validar se está entre 0 e 10
    if (value === "" || (numValue >= 0 && numValue <= 10)) {
      setScores((prev) => ({
        ...prev,
        [criterionId]: value === "" ? undefined : numValue,
      }))
    }
  }

  const handleSave = () => {
    if (evaluator && currentStartup) {
      // Salvar avaliações
      criteria.forEach((criterion) => {
        if (scores[criterion.id] !== undefined) {
          addEvaluation({
            startupId: currentStartup.id,
            evaluatorId: evaluator.id,
            criterionId: criterion.id,
            score: scores[criterion.id],
          })
        }
      })

      // Salvar comentário
      if (comment.trim()) {
        addComment({
          startupId: currentStartup.id,
          evaluatorId: evaluator.id,
          comment: comment.trim(),
        })
      }

      // Ir para próxima startup
      if (currentStartupIndex < startups.length - 1) {
        setCurrentStartupIndex((prev) => prev + 1)
        setScores({})
        setComment("")
      } else {
        // Última startup avaliada
        setShowCompletionMessage(true)
      }
    }
  }

  // Verificar se todas as notas foram preenchidas
  const isComplete = criteria.every(
    (criterion) => scores[criterion.id] !== undefined && scores[criterion.id] >= 0 && scores[criterion.id] <= 10,
  )

  const hasEvaluated = criteria.some((criterion) =>
    evaluations.some(
      (e) => e.startupId === currentStartup?.id && e.evaluatorId === evaluator?.id && e.criterionId === criterion.id,
    ),
  )

  if (!evaluator) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Avaliador não encontrado</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href="/evaluate">
                <Button>Voltar para seleção</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Mostrar resumo das avaliações do próprio avaliador
  if (showCompletionMessage || allEvaluated) {
    // Calcular resultados apenas das avaliações deste avaliador
    const evaluatorResults = startups.map((startup) => {
      const startupEvaluations = evaluations.filter((e) => e.startupId === startup.id && e.evaluatorId === evaluator.id)

      const criteriaScores = criteria.map((criterion) => {
        const evaluation = startupEvaluations.find((e) => e.criterionId === criterion.id)
        return {
          criterionName: criterion.name,
          score: evaluation?.score || 0,
        }
      })

      const totalScore = criteriaScores.reduce((sum, c) => sum + c.score, 0)
      const average = criteriaScores.length > 0 ? totalScore / criteriaScores.length : 0

      const comment = comments.find((c) => c.startupId === startup.id && c.evaluatorId === evaluator.id)

      return {
        startup,
        criteriaScores,
        average,
        comment: comment?.comment || "",
      }
    })

    const rankedResults = evaluatorResults.sort((a, b) => b.average - a.average)

    const getScoreColor = (score: number) => {
      if (score < 6) return "text-red-600 bg-red-50"
      if (score >= 8) return "text-green-600 bg-green-50"
      return "text-yellow-600 bg-yellow-50"
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
        <div className="max-w-6xl mx-auto">
          <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 mb-8">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <PartyPopper className="w-16 h-16 text-green-600" />
              </div>
              <CardTitle className="text-3xl text-green-800">Avaliações Finalizadas e Enviadas!</CardTitle>
              <CardDescription className="text-lg text-green-700">
                Obrigado, {evaluator.name}! Suas avaliações foram registradas com sucesso.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div className="p-4 bg-white rounded-lg border border-green-200">
                <h3 className="font-semibold text-green-800 mb-2">Resumo das suas avaliações:</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{startups.length}</div>
                    <div className="text-gray-600">Startups avaliadas</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{criteria.length}</div>
                    <div className="text-gray-600">Critérios por startup</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {evaluations.filter((e) => e.evaluatorId === evaluator.id).length}
                    </div>
                    <div className="text-gray-600">Total de notas</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seção de Download */}
          <Card className="mt-6 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-800 flex items-center gap-2">
                <Download className="w-5 h-5" />
                Baixar Suas Avaliações
              </CardTitle>
              <CardDescription className="text-blue-700">
                Baixe um arquivo com todas as suas avaliações para enviar ao organizador
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={() => {
                    const exportData = generateEvaluationExport(evaluator, startups, criteria, evaluations, comments)
                    downloadEvaluationFile(exportData, "txt")
                  }}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Baixar Relatório (.txt)
                </Button>

                <Button
                  onClick={() => {
                    const exportData = generateEvaluationExport(evaluator, startups, criteria, evaluations, comments)
                    downloadEvaluationFile(exportData, "csv")
                  }}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <TableIcon className="w-4 h-4" />
                  Baixar Planilha (.csv)
                </Button>

                <Button
                  onClick={() => {
                    const exportData = generateEvaluationExport(evaluator, startups, criteria, evaluations, comments)
                    downloadEvaluationFile(exportData, "json")
                  }}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Code className="w-4 h-4" />
                  Baixar Dados (.json)
                </Button>
              </div>

              <div className="mt-4 p-3 bg-blue-100 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Instruções:</strong> Baixe um dos arquivos acima e envie para o organizador. O arquivo .txt é
                  mais fácil de ler, o .csv pode ser aberto no Excel, e o .json contém todos os dados técnicos.
                </p>
              </div>
            </CardContent>
          </Card>

          <EvaluationPreview
            evaluator={evaluator}
            startups={startups}
            criteria={criteria}
            evaluations={evaluations}
            comments={comments}
          />

          {/* Ranking das suas avaliações */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Seu Ranking Pessoal</CardTitle>
              <CardDescription>Como você classificou as startups</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {rankedResults.map((result, index) => (
                  <div
                    key={result.startup.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-white"
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-8 h-8 flex items-center justify-center text-lg font-bold bg-blue-100 text-blue-800 rounded-full">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-semibold text-lg">{result.startup.name}</h3>
                        <p className="text-sm text-gray-500">Suas notas para esta startup</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold px-3 py-1 rounded ${getScoreColor(result.average)}`}>
                        {result.average.toFixed(2)}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">Sua média</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Detalhes das suas avaliações */}
          <div className="space-y-6">
            {rankedResults.map((result, index) => (
              <Card key={result.startup.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-3">
                      <span className="w-6 h-6 flex items-center justify-center text-sm font-bold bg-blue-100 text-blue-800 rounded-full">
                        {index + 1}
                      </span>
                      {result.startup.name}
                    </CardTitle>
                    <Badge variant="outline" className={getScoreColor(result.average)}>
                      Sua média: {result.average.toFixed(2)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Suas notas por critério */}
                    <div>
                      <h4 className="font-semibold mb-4">Suas Notas por Critério</h4>
                      <TableUI>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Critério</TableHead>
                            <TableHead>Sua Nota</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {result.criteriaScores.map((criteriaScore, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="font-medium">{criteriaScore.criterionName}</TableCell>
                              <TableCell>
                                <span
                                  className={`px-3 py-1 rounded text-sm font-medium ${getScoreColor(criteriaScore.score)}`}
                                >
                                  {criteriaScore.score.toFixed(1)}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </TableUI>
                    </div>

                    {/* Seu comentário */}
                    <div>
                      <h4 className="font-semibold mb-4">Seu Comentário</h4>
                      <div className="p-4 bg-gray-50 rounded-lg min-h-[200px]">
                        {result.comment ? (
                          <p className="text-sm text-gray-700 italic">"{result.comment}"</p>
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

          <div className="mt-8 flex justify-center gap-4">
            <Link href="/student-view">
              <Button className="bg-green-600 hover:bg-green-700">Ver Resultados Finais</Button>
            </Link>
            <Link href="/evaluate">
              <Button variant="outline">Voltar</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!currentStartup) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Nenhuma startup para avaliar</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href="/evaluate">
                <Button>Voltar</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/evaluate">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Avaliando: {currentStartup.name}</h1>
              <p className="text-gray-600">
                Avaliador: {evaluator.name} | Startup {currentStartupIndex + 1} de {startups.length}
              </p>
            </div>
          </div>
          {hasEvaluated && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm">Já avaliada</span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Critérios de Avaliação</CardTitle>
              <CardDescription>Atribua notas de 0 a 10 para cada critério (obrigatório)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {criteria.map((criterion) => (
                <div key={criterion.id} className="space-y-2">
                  <Label htmlFor={`score-${criterion.id}`} className="flex items-center gap-2">
                    {criterion.name}
                    <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id={`score-${criterion.id}`}
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={scores[criterion.id] ?? ""}
                      onChange={(e) => handleScoreChange(criterion.id, e.target.value)}
                      className={`w-24 ${scores[criterion.id] === undefined ? "border-red-300" : ""}`}
                      placeholder="0-10"
                    />
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${(scores[criterion.id] || 0) * 10}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-500 w-12">
                      {scores[criterion.id] !== undefined ? `${scores[criterion.id]}/10` : "0/10"}
                    </span>
                  </div>
                  {scores[criterion.id] === undefined && <p className="text-xs text-red-500">Nota obrigatória</p>}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comentários Finais</CardTitle>
              <CardDescription>Adicione observações sobre esta startup (opcional)</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Digite seus comentários sobre a startup..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={8}
              />
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            Progresso: {currentStartupIndex + 1} de {startups.length} startups
          </div>
          <div className="flex items-center gap-4">
            {!isComplete && <p className="text-sm text-red-600">Preencha todas as notas para continuar</p>}
            <Button onClick={handleSave} disabled={!isComplete} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {currentStartupIndex < startups.length - 1 ? "Salvar e Próxima" : "Finalizar Avaliação"}
            </Button>
          </div>
        </div>

        <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentStartupIndex + 1) / startups.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
