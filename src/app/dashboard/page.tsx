"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Quote, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type QuoteItem = { id: number | string; quote: string; author: string };

export default function DashboardPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [authors, setAuthors] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    const storedAuthors = localStorage.getItem("quotes-authors");
    return storedAuthors ? JSON.parse(storedAuthors) : [];
  });
  const [phrase, setPhrase] = useState("");
  const [author, setAuthor] = useState("");
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [userName] = useState(() => {
    if (typeof window === "undefined") return "";
    const storedUser = localStorage.getItem("quotes-user");
    if (!storedUser) return "";
    try {
      const user = JSON.parse(storedUser);
      return user.firstName ? `${user.firstName} ${user.lastName || ""}` : "Usuário";
    } catch {
      return "Usuário";
    }
  });

  useEffect(() => {
    if (localStorage.getItem("quotes-session") !== "authenticated") {
      router.replace("/auth");
      return;
    }

    async function loadQuotes() {
      try {
        const response = await fetch("https://dummyjson.com/quotes?limit=30");
        const data = await response.json();
        const remoteQuotes: QuoteItem[] = data.quotes || [];
        const storedQuotes = localStorage.getItem("quotes-custom");
        const customQuotes: QuoteItem[] = storedQuotes ? JSON.parse(storedQuotes) : [];
        setQuotes([...customQuotes, ...remoteQuotes]);
      } catch {
        const storedQuotes = localStorage.getItem("quotes-custom");
        setQuotes(storedQuotes ? JSON.parse(storedQuotes) : []);
        setError("Não foi possível carregar a API. Usando frases locais.");
      } finally {
        setLoading(false);
      }
    }
    loadQuotes();
  }, [router]);

  function saveCustomQuotes(nextQuotes: QuoteItem[]) {
    const customOnly = nextQuotes.filter((item) => typeof item.id === "string");
    localStorage.setItem("quotes-custom", JSON.stringify(customOnly));
  }

  function saveAuthors(cleanAuthor: string) {
    const updated = Array.from(new Set([...authors, cleanAuthor])).filter(Boolean);
    setAuthors(updated);
    localStorage.setItem("quotes-authors", JSON.stringify(updated));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const cleanPhrase = phrase.trim();
    const cleanAuthor = author.trim();

    if (cleanPhrase.length < 3) {
      setError("A frase deve ter pelo menos 3 caracteres.");
      return;
    }
    if (cleanAuthor.length < 2) {
      setError("Informe um autor válido.");
      return;
    }

    if (editingId !== null) {
      const updated = quotes.map((item) =>
        item.id === editingId
          ? { ...item, quote: cleanPhrase, author: cleanAuthor }
          : item,
      );
      setQuotes(updated);
      saveCustomQuotes(updated);
      setEditingId(null);
    } else {
      const newQuote: QuoteItem = {
        id: `local-${Date.now()}`,
        quote: cleanPhrase,
        author: cleanAuthor,
      };
      const updated = [newQuote, ...quotes];
      setQuotes(updated);
      saveCustomQuotes(updated);
    }

    saveAuthors(cleanAuthor);
    setPhrase("");
    setAuthor("");
  }

  function editQuote(item: QuoteItem) {
    setEditingId(item.id);
    setPhrase(item.quote);
    setAuthor(item.author);
  }

  function deleteQuote(item: QuoteItem) {
    const updated = quotes.filter((quote) => quote.id !== item.id);
    setQuotes(updated);
    saveCustomQuotes(updated);
  }

  function logout() {
    localStorage.removeItem("quotes-session");
    router.push("/auth");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Bem-vindo(a)</p>
            <h1 className="text-3xl font-bold">{userName || "Dashboard"}</h1>
          </div>
          <Button variant="outline" onClick={logout}>Sair</Button>
        </header>

        <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>{editingId !== null ? "Editar frase" : "Nova frase"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor="phrase">Frase</Label>
                  <Textarea
                    id="phrase"
                    value={phrase}
                    onChange={(event) => setPhrase(event.target.value)}
                    placeholder="Digite a frase"
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Autor</Label>
                  <Input
                    id="author"
                    list="authors"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    placeholder="Digite o autor"
                  />
                  <datalist id="authors">
                    {authors.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    {editingId !== null ? <Pencil /> : <Plus />}
                    {editingId !== null ? "Salvar" : "Adicionar"}
                  </Button>
                  {editingId !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setEditingId(null);
                        setPhrase("");
                        setAuthor("");
                      }}
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Citações</h2>
              <span className="text-sm text-slate-500">{quotes.length} itens</span>
            </div>
            {loading ? (
              <p className="text-slate-500">Carregando citações...</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {quotes.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-5">
                      <Quote className="mb-3 size-5 text-slate-400" />
                      <p className="mb-4 leading-7">&quot;{item.quote}&quot;</p>
                      <p className="mb-4 text-sm font-semibold text-slate-600">
                        — {item.author}
                      </p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => editQuote(item)}>
                          <Pencil /> Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteQuote(item)}
                        >
                          <Trash2 /> Excluir
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
