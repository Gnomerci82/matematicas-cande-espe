import { phrase } from '../../services/voice/phrases'
import type { ITutorService, TutorContext, TutorResponse } from './types'

export type TutorRule = (ctx: TutorContext) => TutorResponse | undefined


/**
 * Tutor basado en reglas. Cada módulo registra reglas por habilidad;
 * si ninguna aplica, usa mensajes generales cálidos.
 */
export class LocalRuleTutor implements ITutorService {
  private rules: Record<string, TutorRule[]> = {}

  registerRules(skillId: string, rules: TutorRule[]) {
    this.rules[skillId] = [...(this.rules[skillId] ?? []), ...rules]
  }

  private fromRules(ctx: TutorContext) {
    for (const rule of this.rules[ctx.exercise.skillId] ?? []) {
      const res = rule(ctx)
      if (res) return res
    }
    return undefined
  }

  async onStart(ctx: TutorContext): Promise<TutorResponse> {
    return { tone: 'encourage', steps: [{ say: ctx.exercise.prompt }] }
  }

  async onMistake(ctx: TutorContext): Promise<TutorResponse> {
    return (
      this.fromRules(ctx) ?? {
        tone: 'hint',
        steps: [{ say: { text: `${phrase('almost')} Miremos juntas otra vez, paso a paso.` } }],
      }
    )
  }

  async onHelpRequest(ctx: TutorContext): Promise<TutorResponse> {
    return this.fromRules(ctx) ?? { tone: 'hint', steps: [{ say: { text: '¡Te ayudo! Miremos los objetos.' } }] }
  }

  async onSuccess(ctx: TutorContext): Promise<TutorResponse> {
    return { tone: 'celebrate', steps: [{ say: { text: phrase('great', { name: ctx.child.name }) } }] }
  }

  async explainConcept(_conceptId: string, ctx: TutorContext): Promise<TutorResponse> {
    return this.fromRules(ctx) ?? { tone: 'explain', steps: [{ say: { text: 'Pensemos por qué pasa esto.' } }] }
  }
}
