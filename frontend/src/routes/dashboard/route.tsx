import { createFileRoute, Outlet } from '@tanstack/react-router'
import Sidebar from '../../components/Sidebar'

export const Route = createFileRoute('/dashboard')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="shadow bg-white h-screen sticky top-0 overflow-y-auto w-[15%]">
      <Sidebar/>
      </div>
      <div className="p-4 overflow-y-auto w-[85%]">
        <Outlet/>
      </div>
    </div>
  )
}
