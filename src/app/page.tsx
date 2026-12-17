import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-100 via-background to-background px-6 py-16">
      <Card className="w-full max-w-2xl border-border/70 bg-card/90 shadow-xl">
        <CardContent className="p-8 sm:p-12">
          <div className="mb-8 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Quote className="size-6" />
          </div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Atividade Frontend
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            João Pedro Nascimento da Silva
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
            Gerencie suas citações favoritas com autenticação, armazenamento local
            e integração com a API DummyJSON.
          </p>
          <Link
            href="/auth"
            className="mt-8 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Entrar no sistema
            <ArrowRight className="size-4" />
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
