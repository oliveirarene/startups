"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export interface Startup {
  id: string
  name: string
}

export interface Evaluator {
  id: string
  name: string
}

export interface Criterion {
  id: string
  name: string
}

export interface Evaluation {
  startupId: string
  evaluatorId: string
  criterionId: string
  score: number
}

export interface Comment {
  startupId: string
  evaluatorId: string
  comment: string
}

interface EvaluationContextType {
  startups: Startup[]
  evaluators: Evaluator[]
  criteria: Criterion[]
  evaluations: Evaluation[]
  comments: Comment[]
  addStartup: (name: string) => void
  addEvaluator: (name: string) => void
  addCriterion: (name: string) => void
  addEvaluation: (evaluation: Evaluation) => void
  addComment: (comment: Comment) => void
  removeStartup: (id: string) => void
  removeEvaluator: (id: string) => void
  removeCriterion: (id: string) => void
}

const EvaluationContext = createContext<EvaluationContextType | undefined>(undefined)

export function EvaluationProvider({ children }: { children: ReactNode }) {
  const [startups, setStartups] = useState<Startup[]>([])
  const [evaluators, setEvaluators] = useState<Evaluator[]>([])
  const [criteria, setCriteria] = useState<Criterion[]>([])
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [comments, setComments] = useState<Comment[]>([])

  const addStartup = (name: string) => {
    const newStartup: Startup = {
      id: Date.now().toString(),
      name,
    }
    setStartups((prev) => [...prev, newStartup])
  }

  const addEvaluator = (name: string) => {
    const newEvaluator: Evaluator = {
      id: Date.now().toString(),
      name,
    }
    setEvaluators((prev) => [...prev, newEvaluator])
  }

  const addCriterion = (name: string) => {
    const newCriterion: Criterion = {
      id: Date.now().toString(),
      name,
    }
    setCriteria((prev) => [...prev, newCriterion])
  }

  const addEvaluation = (evaluation: Evaluation) => {
    setEvaluations((prev) => {
      const filtered = prev.filter(
        (e) =>
          !(
            e.startupId === evaluation.startupId &&
            e.evaluatorId === evaluation.evaluatorId &&
            e.criterionId === evaluation.criterionId
          ),
      )
      return [...filtered, evaluation]
    })
  }

  const addComment = (comment: Comment) => {
    setComments((prev) => {
      const filtered = prev.filter((c) => !(c.startupId === comment.startupId && c.evaluatorId === comment.evaluatorId))
      return [...filtered, comment]
    })
  }

  const removeStartup = (id: string) => {
    setStartups((prev) => prev.filter((s) => s.id !== id))
  }

  const removeEvaluator = (id: string) => {
    setEvaluators((prev) => prev.filter((e) => e.id !== id))
  }

  const removeCriterion = (id: string) => {
    setCriteria((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <EvaluationContext.Provider
      value={{
        startups,
        evaluators,
        criteria,
        evaluations,
        comments,
        addStartup,
        addEvaluator,
        addCriterion,
        addEvaluation,
        addComment,
        removeStartup,
        removeEvaluator,
        removeCriterion,
      }}
    >
      {children}
    </EvaluationContext.Provider>
  )
}

export function useEvaluation() {
  const context = useContext(EvaluationContext)
  if (context === undefined) {
    throw new Error("useEvaluation must be used within an EvaluationProvider")
  }
  return context
}
