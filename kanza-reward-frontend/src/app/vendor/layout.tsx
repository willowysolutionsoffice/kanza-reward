import { AppHeader } from '@/components/vendor-dashboard/app-header'
import { AppSidebarShell } from '@/components/vendor-dashboard/app-sidebar'
import { ThemeProvider } from '@/components/vendor-dashboard/theme-provider' // ADD THIS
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