"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  // Users,
  // Shield,
  Settings,
  Activity,
  FileText,

} from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
//import { UserFooter } from "@/components/admin-dasboard/app-footer"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/dashboard/Users", label: "Users", icon: Activity },
  { href: "/dashboard/products", label: "Products", icon: Activity },
  { href: "/dashboard/Transactions", label: "Transactions", icon: FileText },
  { href: "/dashboard/Vendors", label: "Vendors", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

export function AppSidebarShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-[calc(100vh-56px)] bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card flex flex-col">
        {/* Sidebar Header */}
        <div className="px-4 py-3">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Navigation
          </h2>
        </div>
        <Separator />

        {/* Scrollable Nav */}
        <ScrollArea className="flex-1 px-2">
          <nav className="space-y-1 py-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground font-medium"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </ScrollArea>

        <Separator />

        {/* Footer
        <div className="p-3 border-t">
          <UserFooter />
        </div> */}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-background">
        {children}
      </main>
    </div>
  )
}
