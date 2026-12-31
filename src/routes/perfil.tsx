import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Camera, Check, ChevronLeft, Mail, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react";
import { useRef, useState } from "react";
import { z } from "zod";
import { ProfileMenu } from "@/components/sinal/ProfileMenu";
import { PERFIS, perfilPorId, type PerfilId } from "@/lib/sinal-perfis";

const SearchSchema = z.object({ perfil: z.enum(["gerente", "posvenda", "mecanico"]).catch("gerente") });

export const Route = createFileRoute("/perfil")({
  validateSearch: (search) => SearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Meu perfil · GRUPO SINAL" },
      { name: "description", content: "Perfil profissional, permissões e preferências no painel GRUPO SINAL." },
      { property: "og:title", content: "Meu perfil · GRUPO SINAL" },
      { property: "og:description", content: "Perfil profissional, permissões e preferências no painel GRUPO SINAL." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PerfilPage,
});

const PERMISSOES = {
  aprovar: "Aprovar orçamento e etapas técnicas",
  executar_servico: "Registrar diagnóstico e evidências",
  enviar_cliente: "Enviar mensagens e e-mails ao cliente",
  ver_mensagens: "Acompanhar conversas com clientes",
  atribuir_equipe: "Definir responsáveis pelo atendimento",
} as const;

function PerfilPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const perfil = perfilPorId(search.perfil);
  const [foto, setFoto] = useState<string | null>(null);
  const [avisos, setAvisos] = useState({ agenda: true, aprovacao: true, cliente: perfil.id !== "mecanico" });
  const input = useRef<HTMLInputElement | null>(null);

  function trocarPerfil(id: PerfilId) {
    void navigate({ search: { perfil: id } });
    setFoto(null);
    setAvisos({ agenda: true, aprovacao: true, cliente: id !== "mecanico" });
  }

  return (
    <div className="min-h-screen bg-paper text-ink antialiased">
      <header className="sticky top-0 z-40 border-b border-line bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <ProfileMenu perfil={perfil} onChange={trocarPerfil} />
          <Link to="/" search={{ perfil: perfil.id }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/60 hover:text-ink">
            <ChevronLeft className="size-4" /> Voltar ao painel
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        <div className="mb-7">
          <p className="font-mono text-[11px] uppercase text-ink/45">Conta profissional</p>
          <h1 className="font-display text-3xl font-extrabold">Meu perfil</h1>
        </div>
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <section className="rounded-2xl bg-white/75 p-5 ring-1 ring-black/5">
            <div className="relative mx-auto size-28 overflow-hidden rounded-full bg-ink">
              {foto ? <img src={foto} alt={`Foto de ${perfil.nome}`} className="size-full object-cover" /> : <span className="grid size-full place-items-center font-display text-3xl font-bold text-paper">{perfil.iniciais}</span>}
              <button onClick={() => input.current?.click()} aria-label="Alterar foto" className="absolute right-1 bottom-1 grid size-8 place-items-center rounded-full bg-brand text-brand-foreground ring-2 ring-white">
                <Camera className="size-4" />
              </button>
              <input ref={input} type="file" accept="image/*" className="hidden" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setFoto(URL.createObjectURL(file));
              }} />
            </div>
            <div className="mt-4 text-center">
              <h2 className="font-display text-xl font-bold">{perfil.nome}</h2>
              <p className="text-sm text-ink/55">{perfil.cargo}</p>
              <span className="mt-2 inline-flex rounded-md bg-brand/10 px-2 py-1 font-mono text-[10px] uppercase text-brand">{perfil.id === "posvenda" ? "pós-venda" : perfil.id}</span>
            </div>
          </section>

          <div className="space-y-5">
            <section className="rounded-2xl bg-white/75 p-5 ring-1 ring-black/5">
              <h2 className="font-display text-lg font-bold">Dados profissionais</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Info icon={MapPin} label="Concessionária" value={perfil.concessionaria} />
                <Info icon={Wrench} label="Especialidade" value={perfil.especialidade} />
                <Info icon={Mail} label="E-mail" value={perfil.email} />
                <Info icon={Phone} label="Telefone" value={perfil.telefone} />
              </div>
            </section>
            <section className="rounded-2xl bg-white/75 p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand" /><h2 className="font-display text-lg font-bold">Permissões</h2></div>
              <div className="mt-3 space-y-2">
                {perfil.permissoes.map((permissao) => <div key={permissao} className="flex items-center gap-2 rounded-lg bg-paper/70 px-3 py-2 text-xs"><Check className="size-4 text-ok" />{PERMISSOES[permissao]}</div>)}
              </div>
            </section>
            <section className="rounded-2xl bg-white/75 p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2"><Bell className="size-4 text-brand" /><h2 className="font-display text-lg font-bold">Avisos</h2></div>
              <div className="mt-3 space-y-3">
                {([['agenda', 'Agenda e lembretes'], ['aprovacao', 'Atualizações da timeline'], ['cliente', 'Mensagens do cliente']] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><input type="checkbox" checked={avisos[key]} onChange={() => setAvisos((old) => ({ ...old, [key]: !old[key] }))} className="size-4 accent-[var(--brand)]" /></label>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return <div className="flex gap-3 rounded-xl bg-paper/70 p-3"><Icon className="mt-0.5 size-4 shrink-0 text-brand" /><div><p className="font-mono text-[9px] uppercase text-ink/40">{label}</p><p className="mt-0.5 text-xs font-medium">{value}</p></div></div>;
}