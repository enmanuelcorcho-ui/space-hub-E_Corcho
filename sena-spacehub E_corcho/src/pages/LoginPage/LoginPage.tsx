import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, type RolUsuario } from '../../context/authcontext'

export default function LoginPage() {
  const { loginSimulado } = useAuth()
  const navigate = useNavigate()
  const [correo, setCorreo] = useState('')
  const [rol, setRol] = useState<RolUsuario>('Aprendiz')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loginSimulado(correo, rol)
    navigate('/dashboard')
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 320, margin: '4rem auto' }}>
      <h2>Iniciar Sesión — SENA SpaceHub</h2>
      <input
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        placeholder="correo@sena.edu.co"
        required
      />
      <select value={rol} onChange={(e) => setRol(e.target.value as RolUsuario)}>
        <option value="Aprendiz">Aprendiz</option>
        <option value="Instructor">Instructor</option>
        <option value="Administrador">Administrador</option>
      </select>
      <button type="submit">Ingresar</button>
    </form>
  )
}