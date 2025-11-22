import { AppHeader } from '@/components/admin-dashboard/app-header'
import { AppSidebarShell } from '@/components/admin-dashboard/app-sidebar'
import { ThemeProvider } from '@/components/admin-dashboard/theme-provider' // ADD THIS
import React from 'react'

const SidebarProvider: React.FC<React.PropsWithChildren<object>> = ({ children }) => {
  return <>{children}</>
}

function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>){
  return (
    <ThemeProvider> {/* ADD THIS */}
      <div className="w-full">
        <SidebarProvider>
          <AppHeader />
          <div className="w-full pt-14">
            <AppSidebarShell>
              <div className="p-4 w-full">{children}</div>
            </AppSidebarShell>
          </div>
        </SidebarProvider>
      </div>
    </ThemeProvider> // ADD THIS
  )
}

export default DashboardLayout