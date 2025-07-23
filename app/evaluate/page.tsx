"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useEvaluation } from "@/contexts/evaluation-context"
import { ArrowLeft, User } from "lucide-react"

export default function EvaluatePage() {
  const { evaluators, startups, criteria } = useEvaluation()

  if (evaluators.length === 0 || startups.length === 0 || criteria.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Avaliação</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sistema não configurado</CardTitle>
              <CardDescription>
                É necessário configurar avaliadores, startups e critérios antes de iniciar as avaliações.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/setup">
                <Button>Ir para Preparação</Button>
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
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Selecione seu Avaliador</h1>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {evaluators.map((evaluator) => (
            <Card key={evaluator.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <User className="w-12 h-12 mx-auto text-blue-600 mb-2" />
                <CardTitle>{evaluator.name}</CardTitle>
                <CardDescription>Clique para iniciar sua avaliação</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={`/evaluate/${evaluator.id}`}>
                  <Button className="w-full">Selecionar</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Informações da Avaliação</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <strong>Startups:</strong> {startups.length}
            </div>
            <div>
              <strong>Critérios:</strong> {criteria.length}
            </div>
            <div>
              <strong>Avaliadores:</strong> {evaluators.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
