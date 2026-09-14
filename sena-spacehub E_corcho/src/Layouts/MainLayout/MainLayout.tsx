import type { ReactNode } from 'react'
import SenaHeader from '../../components/header/SenaHeader'
import './MainLayout.css'

interface MainLayoutProps {
  children: ReactNode
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="main-layout">
      <SenaHeader />
      <main className="main-layout-contenido">{children}</main>
      <footer className="main-layout-footer">
        SENA SpaceHub · Gestión de Ambientes y Tecnología · Solo vista visual
      </footer>
    </div>
  )
}
