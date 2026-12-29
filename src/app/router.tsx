import { createHashRouter, Navigate } from 'react-router-dom'
import { ActivityHost } from '../screens/ActivityHost'
import { Exam } from '../screens/Exam'
import { HomeExperiments } from '../screens/HomeExperiments'
import { IslandMap } from '../screens/IslandMap'
import { MeasureGuide } from '../screens/MeasureGuide'
import { Practice } from '../screens/Practice'
import { ProfileEdit } from '../screens/ProfileEdit'
import { ProfileSelect } from '../screens/ProfileSelect'
import { SubjectSelect } from '../screens/SubjectSelect'
import { SkipTest } from '../screens/SkipTest'
import { Workout } from '../screens/Workout'
import { RequireProfile } from './RequireProfile'

// Hash router: funciona en GitHub Pages y sin conexión sin configurar el servidor.
export const router = createHashRouter([
  { path: '/', element: <ProfileSelect /> },
  { path: '/perfil/nuevo', element: <ProfileEdit /> },
  { path: '/perfil/:id/editar', element: <ProfileEdit /> },
  {
    element: <RequireProfile />,
    children: [
      { path: '/materias', element: <SubjectSelect /> },
      { path: '/materia/:subjectId', element: <IslandMap /> },
      { path: '/materia/:subjectId/nivel/:stageId', element: <ActivityHost /> },
      { path: '/materia/:subjectId/nivel/:stageId/prueba', element: <SkipTest /> },
      { path: '/materia/:subjectId/nivel/:stageId/ejercicios', element: <Workout /> },
      { path: '/materia/:subjectId/nivel/:stageId/examen', element: <Exam /> },
      { path: '/cuanto-es', element: <MeasureGuide /> },
      { path: '/experimentos-en-casa', element: <HomeExperiments /> },
      { path: '/practica', element: <Practice /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
