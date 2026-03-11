import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AlertTriangle, ArrowLeft } from "lucide-react"

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Error Icon */}
        <div className="flex flex-col items-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-destructive" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Error de Autenticacion</h1>
        </div>

        {/* Message */}
        <div className="space-y-4 bg-card rounded-2xl p-6 border border-border">
          <p className="text-muted-foreground">
            Algo salio mal durante el proceso de autenticacion. Por favor, intenta nuevamente.
          </p>
        </div>

        {/* Back to login */}
        <Link href="/auth/login">
          <Button className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Iniciar Sesion
          </Button>
        </Link>
      </div>
    </div>
  )
}
