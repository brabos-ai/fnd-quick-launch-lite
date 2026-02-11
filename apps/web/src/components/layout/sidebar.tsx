import { motion } from "framer-motion"
import { Home, PanelLeftClose, PanelLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { useAuthStore } from "@/stores/auth-store"

function SidebarSectionLabel({ label }: { label: string }) {
  return <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 mt-4 first:mt-0">{label}</div>
}

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
  isMobile?: boolean
  isCollapsed?: boolean
  currentPath?: string
  onToggleCollapse?: () => void
}

function isRouteActive(currentPath: string, href: string): boolean {
  return currentPath === href
}

export function Sidebar({
  isOpen = true,
  onClose,
  isMobile = false,
  isCollapsed = false,
  currentPath = "/",
  onToggleCollapse,
}: SidebarProps) {
  const isImpersonating = useAuthStore((state) => state.isImpersonating)

  const sections = [{
    id: 'main',
    label: 'MENU PRINCIPAL',
    items: [
      { icon: Home, label: 'Dashboard', href: '/' },
    ]
  }]

  const sidebarContent = (
    <div className="flex h-full flex-col bg-card border-r">
      <div className={cn("flex h-16 items-center border-b px-4", { "justify-between": !isCollapsed, "justify-center": isCollapsed })}>
        {!isCollapsed && <span className="font-display text-xl font-bold text-primary">FND SaaS QuickLaunch</span>}
        {!isMobile && onToggleCollapse && (
          <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="h-8 w-8 flex-shrink-0" aria-label={isCollapsed ? "Expandir sidebar" : "Recolher sidebar"}>
            {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {sections.map((section) => (
            <div key={section.id}>
              {!isCollapsed && <SidebarSectionLabel label={section.label} />}
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = isRouteActive(currentPath, item.href)
                return (
                  <motion.a key={item.href} href={item.href} whileTap={{ scale: 0.98 }} className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all",
                    {
                      "bg-primary/[0.08] text-foreground before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-5 before:w-[3px] before:rounded-full before:bg-primary": isActive,
                      "text-muted-foreground hover:bg-muted hover:text-foreground": !isActive,
                      "justify-center": isCollapsed,
                    }
                  )}>
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {!isCollapsed && <span>{item.label}</span>}
                  </motion.a>
                )
              })}
            </div>
          ))}
        </nav>
      </ScrollArea>
    </div>
  )

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
        <SheetContent side="left" className={cn("w-[280px] p-0", isImpersonating && "!top-11 !h-[calc(100%-2.75rem)]")}>
          <VisuallyHidden><SheetTitle>Menu de navegacao</SheetTitle></VisuallyHidden>
          {sidebarContent}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <aside className={cn("fixed left-0 bottom-0 z-40 hidden transition-all duration-300 lg:block", {
      "w-[280px]": !isCollapsed,
      "w-[80px]": isCollapsed,
      "top-11": isImpersonating,
      "top-0": !isImpersonating,
    })}>
      {sidebarContent}
    </aside>
  )
}

Sidebar.displayName = "Sidebar"
