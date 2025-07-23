import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Settings, Users, BarChart3, GraduationCap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Sistema de Avaliação de Startups</h1>
          <p className="text-xl text-gray-600">Plataforma completa para avaliação de pitches e ranking de startups</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <Settings className="w-12 h-12 mx-auto text-blue-600 mb-4" />
              <CardTitle>Preparação</CardTitle>
              <CardDescription>Configure avaliadores, startups e critérios de avaliação</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/setup">
                <Button className="w-full">Acessar Preparação</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <Users className="w-12 h-12 mx-auto text-green-600 mb-4" />
              <CardTitle>Avaliação</CardTitle>
              <CardDescription>Interface para avaliadores atribuírem notas e comentários</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/evaluate">
                <Button className="w-full">Iniciar Avaliação</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <BarChart3 className="w-12 h-12 mx-auto text-purple-600 mb-4" />
              <CardTitle>Resultados</CardTitle>
              <CardDescription>Visualize notas, médias e ranking final das startups</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/results">
                <Button className="w-full">Ver Resultados</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <GraduationCap className="w-12 h-12 mx-auto text-orange-600 mb-4" />
              <CardTitle>Visualização</CardTitle>
              <CardDescription>Página para alunos visualizarem notas finais e comentários</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/student-view">
                <Button className="w-full">Ver Notas Finais</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
