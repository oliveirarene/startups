import type { Startup, Evaluator, Criterion, Evaluation, Comment } from "@/contexts/evaluation-context"

interface EvaluationExport {
  evaluator: {
    id: string
    name: string
  }
  timestamp: string
  summary: {
    totalStartups: number
    totalCriteria: number
    totalEvaluations: number
    averageScore: number
  }
  evaluations: Array<{
    startup: {
      id: string
      name: string
    }
    scores: Array<{
      criterion: string
      score: number
    }>
    averageScore: number
    comment: string
    rank: number
  }>
}

export function generateEvaluationExport(
  evaluator: Evaluator,
  startups: Startup[],
  criteria: Criterion[],
  evaluations: Evaluation[],
  comments: Comment[],
): EvaluationExport {
  // Filtrar avaliações do avaliador
  const evaluatorEvaluations = evaluations.filter((e) => e.evaluatorId === evaluator.id)
  const evaluatorComments = comments.filter((c) => c.evaluatorId === evaluator.id)

  // Calcular dados por startup
  const startupEvaluations = startups.map((startup) => {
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
      startup: {
        id: startup.id,
        name: startup.name,
      },
      scores: startupScores,
      averageScore,
      comment,
    }
  })

  // Ordenar por média e adicionar ranking
  const rankedEvaluations = startupEvaluations
    .sort((a, b) => b.averageScore - a.averageScore)
    .map((evaluation, index) => ({
      ...evaluation,
      rank: index + 1,
    }))

  // Calcular estatísticas gerais
  const totalEvaluations = evaluatorEvaluations.length
  const overallAverage = rankedEvaluations.reduce((sum, e) => sum + e.averageScore, 0) / rankedEvaluations.length

  return {
    evaluator: {
      id: evaluator.id,
      name: evaluator.name,
    },
    timestamp: new Date().toISOString(),
    summary: {
      totalStartups: startups.length,
      totalCriteria: criteria.length,
      totalEvaluations,
      averageScore: overallAverage,
    },
    evaluations: rankedEvaluations,
  }
}

export function downloadEvaluationFile(exportData: EvaluationExport, format: "json" | "csv" | "txt" = "json") {
  let content: string
  let filename: string
  let mimeType: string

  const timestamp = new Date().toISOString().split("T")[0]
  const evaluatorName = exportData.evaluator.name.replace(/[^a-zA-Z0-9]/g, "_")

  switch (format) {
    case "csv":
      content = generateCSV(exportData)
      filename = `avaliacoes_${evaluatorName}_${timestamp}.csv`
      mimeType = "text/csv"
      break
    case "txt":
      content = generateTXT(exportData)
      filename = `avaliacoes_${evaluatorName}_${timestamp}.txt`
      mimeType = "text/plain"
      break
    default:
      content = JSON.stringify(exportData, null, 2)
      filename = `avaliacoes_${evaluatorName}_${timestamp}.json`
      mimeType = "application/json"
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function generateCSV(exportData: EvaluationExport): string {
  const headers = [
    "Ranking",
    "Startup",
    "Média",
    ...exportData.evaluations[0].scores.map((s) => s.criterion),
    "Comentário",
  ]

  const rows = exportData.evaluations.map((evaluation) => [
    evaluation.rank.toString(),
    evaluation.startup.name,
    evaluation.averageScore.toFixed(2),
    ...evaluation.scores.map((s) => s.score.toString()),
    `"${evaluation.comment.replace(/"/g, '""')}"`,
  ])

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")
}

function generateTXT(exportData: EvaluationExport): string {
  const lines: string[] = []

  lines.push("=".repeat(60))
  lines.push("RELATÓRIO DE AVALIAÇÕES - SISTEMA DE STARTUPS")
  lines.push("=".repeat(60))
  lines.push("")

  lines.push(`Avaliador: ${exportData.evaluator.name}`)
  lines.push(`Data/Hora: ${new Date(exportData.timestamp).toLocaleString("pt-BR")}`)
  lines.push("")

  lines.push("RESUMO GERAL:")
  lines.push(`- Total de Startups Avaliadas: ${exportData.summary.totalStartups}`)
  lines.push(`- Total de Critérios: ${exportData.summary.totalCriteria}`)
  lines.push(`- Total de Avaliações: ${exportData.summary.totalEvaluations}`)
  lines.push(`- Média Geral das Minhas Avaliações: ${exportData.summary.averageScore.toFixed(2)}`)
  lines.push("")

  lines.push("MEU RANKING PESSOAL:")
  lines.push("-".repeat(40))

  exportData.evaluations.forEach((evaluation, index) => {
    lines.push(`${evaluation.rank}º LUGAR - ${evaluation.startup.name}`)
    lines.push(`   Média: ${evaluation.averageScore.toFixed(2)}/10`)
    lines.push("   Notas por critério:")

    evaluation.scores.forEach((score) => {
      lines.push(`     • ${score.criterion}: ${score.score.toFixed(1)}`)
    })

    if (evaluation.comment) {
      lines.push(`   Comentário: "${evaluation.comment}"`)
    }

    if (index < exportData.evaluations.length - 1) {
      lines.push("")
    }
  })

  lines.push("")
  lines.push("=".repeat(60))
  lines.push("Arquivo gerado automaticamente pelo Sistema de Avaliação")
  lines.push("=".repeat(60))

  return lines.join("\n")
}
