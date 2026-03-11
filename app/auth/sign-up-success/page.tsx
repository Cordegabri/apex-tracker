import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Zap, Mail, CheckCircle } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Success Icon */}
        <div className="flex flex-col items-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-[oklch(0.70_0.18_140)]/20 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-[oklch(0.70_0.18_140)]" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Cuenta Creada</h1>
        </div>

        {/* Message */}
        <div className="space-y-4 bg-card rounded-2xl p-6 border border-border">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <p className="text-foreground font-medium">
            Revisa tu bandeja de entrada
          </p>
          <p className="text-muted-foreground text-sm">
            Te hemos enviado un email de confirmacion. Haz clic en el enlace para activar tu cuenta y comenzar a sincronizar tus entrenamientos.
          </p>
        </div>

        {/* Back to login */}
        <Link href="/auth/login">
          <Button className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
            <Zap className="w-5 h-5 mr-2" />
            Ir a Iniciar Sesion
          </Button>
        </Link>
      </div>
    </div>
  )
}
