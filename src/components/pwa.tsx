import { useEffect } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { initPwa, useInstallPrompt } from '@/lib/pwa'

/** Registers the service worker and offers a reload when a new version is ready. */
export function PwaSetup() {
  useEffect(() => {
    initPwa((apply) => {
      toast('A new version of FreeBizKit is ready', {
        description: 'Reload to get the latest tools and fixes.',
        duration: Infinity,
        action: { label: 'Reload', onClick: apply },
      })
    })
  }, [])
  return null
}

/** "Install app" button, shown only when the browser supports installing the site. */
export function InstallAppButton({ className }: { className?: string }) {
  const install = useInstallPrompt()
  if (!install) return null
  return (
    <Button type="button" variant="outline" size="sm" className={className} onClick={install}>
      <Download aria-hidden className="size-4" />
      Install app
    </Button>
  )
}
