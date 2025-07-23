"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Eye, EyeOff } from "lucide-react"
import type { Startup, Evaluator, Criterion, Evaluation, Comment } from "@/contexts/evaluation-context"

interface EvaluationPreviewProps {
  evaluator: Evaluator
  startups: Startup[]
  criteria: Criterion[]
  evaluations: Evaluation[]
  comments: Comment[]
}

export function EvaluationPreview({ evaluator, startups, criteria, evaluations, comments }: EvaluationPreviewProps) {
  const [showPreview, setShowPreview] = useState(false)

  // Calcular dados para preview
  const evaluatorEvaluations = evaluations.filter((e) => e.evaluatorId === evaluator.id)
  const evaluatorComments = comments.filter((c) => c.evaluatorId === evaluator.id)

  const startupResults = startups.map((startup) => {
    const startupScores = criteria.map((criterion) => {
      const evaluation = evaluatorEvaluations.find((e) => e.startupId === startup.id && e.criterionId === criterion.id)
      return {
        criterion: criterion.name,
        score: evaluation?.score || 0,
      }
    })

    const averageScore = startupScores.reduce((sum, s) => sum + s.score, 0) / startupScores.length
    const comment = evaluatorComments.find((c) => c.startupId === startup.id)?.comment || ""

    return {
      startup,
      scores: startupScores,
      averageScore,
      comment,
    }
  })

  const rankedResults = startupResults.sort((a, b) => b.averageScore - a.averageScore)

  const getScoreColor = (score: number) => {
    if (score < 6) return "text-red-600 bg-red-50"
    if (score >= 8) return "text-green-600 bg-green-50"
    return "text-yellow-600 bg-yellow-50"
  }

  return (
    <Card className="mt-4 border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-gray-800">Prévia do Arquivo</CardTitle>
            <CardDescription>Veja como ficará o arquivo que será baixado</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2"
          >
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPreview ? "Ocultar" : "Mostrar"} Prévia
          </Button>
        </div>
      </CardHeader>

      {showPreview && (
        <CardContent className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg border">
            <h4 className="font-semibold mb-2">Informações do Avaliador:</h4>
            <p className="text-sm">Nome: {evaluator.name}</p>
            <p className="text-sm">Total de Avaliações: {evaluatorEvaluations.length}</p>
            <p className="text-sm">Data: {new Date().toLocaleDateString("pt-BR")}</p>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold">Seu Ranking Pessoal:</h4>
            {rankedResults.map((result, index) => (
              <div key={result.startup.id} className="p-3 bg-white border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 flex items-center justify-center text-sm font-bold bg-blue-100 text-blue-800 rounded-full">
                      {index + 1}
                    </span>
                    <span className="font-medium">{result.startup.name}</span>
                  </div>
                  <Badge variant="outline" className={getScoreColor(result.averageScore)}>
                    {result.averageScore.toFixed(2)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-2">
                  {result.scores.map((score, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{score.criterion}:</span>
                      <span className="font-medium">{score.score.toFixed(1)}</span>
                    </div>
                  ))}
                </div>

                {result.comment && (
                  <div className="text-xs text-gray-600 italic">
                    Comentário: "{result.comment.substring(0, 100)}
                    {result.comment.length > 100 ? "..." : ""}"
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Nota:</strong> Esta é apenas uma prévia. O arquivo completo conterá todos os detalhes formatados
              adequadamente.
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
