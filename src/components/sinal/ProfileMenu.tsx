import { Link } from "@tanstack/react-router";
import { Check, ChevronDown, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PERFIS, type Perfil, type PerfilId } from "@/lib/sinal-perfis";

export function ProfileMenu({ perfil, onChange }: { perfil: Perfil; onChange?: (id: PerfilId) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1 text-left outline-none transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-brand">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-mono text-[11px] font-semibold text-paper">
            {perfil.iniciais}
          </span>
          <span className="hidden min-w-0 leading-tight sm:block">
            <span className="block truncate text-xs font-semibold">{perfil.nome}</span>
            <span className="block truncate text-[10px] text-ink/50">{perfil.setor} · Lapa</span>
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-ink/40" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 rounded-xl bg-white/95 p-2 backdrop-blur-xl">
        <DropdownMenuLabel className="px-2 py-2">
          <span className="block text-xs font-semibold">Trocar perfil do protótipo</span>
          <span className="mt-0.5 block text-[10px] font-normal text-ink/45">{perfil.concessionaria}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {PERFIS.map((item) => (
          <DropdownMenuItem key={item.id} onSelect={() => onChange?.(item.id)} className="rounded-lg py-2">
            <span className="grid size-8 place-items-center rounded-full bg-ink/8 font-mono text-[10px]">{item.iniciais}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold">{item.nome}</span>
              <span className="block truncate text-[10px] text-ink/45">{item.cargo}</span>
            </span>
            {item.id === perfil.id && <Check className="size-4 text-brand" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="rounded-lg py-2">
          <Link to="/perfil" search={{ perfil: perfil.id }}>
            <UserRound className="size-4" /> Ver meu perfil
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}