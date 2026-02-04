import { generateText, Output } from 'ai'
import { z } from 'zod'

const ExerciseSchema = z.object({
  name: z.string(),
  muscleGroup: z.string(),
  sets: z.number(),
  reps: z.number(),
  suggestedWeight: z.number().nullable(),
  notes: z.string().nullable(),
})

const WorkoutDaySchema = z.object({
  dayName: z.string(),
  muscleGroups: z.array(z.string()),
  exercises: z.array(ExerciseSchema),
})

const RoutineSchema = z.object({
  routine: z.array(WorkoutDaySchema),
  recommendations: z.string(),
  changes: z.array(z.string()),
})

export async function POST(req: Request) {
  const { profile, previousRoutine, strengthRecords, weightHistory } = await req.json()

  const prompt = `Eres un entrenador personal especializado en hipertrofia muscular. 
Tu objetivo es crear rutinas de entrenamiento optimizadas para ganancia de masa muscular.

PERFIL DEL USUARIO:
- Nombre: ${profile.name}
- Edad: ${profile.age} años
- Altura: ${profile.height} cm
- Peso actual: ${profile.currentWeight} kg
- Peso objetivo: ${profile.targetWeight} kg
- Nivel: ${profile.level}
- Objetivo: ${profile.goal}
- Días de entrenamiento por semana: ${profile.trainingDays}
- Suplementos: ${profile.supplements.join(', ')}
- Restricciones alimenticias: ${profile.dietaryRestrictions.join(', ')}

${previousRoutine ? `
RUTINA ANTERIOR:
${JSON.stringify(previousRoutine.days, null, 2)}
` : ''}

${strengthRecords.length > 0 ? `
REGISTROS DE FUERZA RECIENTES:
${JSON.stringify(strengthRecords.slice(-20), null, 2)}
` : ''}

${weightHistory.length > 0 ? `
HISTORIAL DE PESO (últimos registros):
${JSON.stringify(weightHistory.slice(-10), null, 2)}
` : ''}

Genera una rutina de entrenamiento de ${profile.trainingDays} días enfocada en hipertrofia.
- Cada día debe trabajar 2-3 grupos musculares
- Incluye 4-6 ejercicios por día
- 3-4 series por ejercicio
- 8-12 repeticiones para la mayoría de ejercicios
- Si hay rutina anterior, ajusta pesos basándote en el progreso
- Si detectas estancamiento, sugiere cambios de ejercicios o volumen

Los días deben ser: Lunes, Martes, Jueves, Viernes (para rutina de 4 días)
O ajusta según los días indicados.

Proporciona recomendaciones específicas y lista los cambios respecto a la rutina anterior si existe.`

  const result = await generateText({
    model: 'openai/gpt-4o-mini',
    prompt,
    output: Output.object({ schema: RoutineSchema }),
  })

  return Response.json(result.object)
}
