"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Backend usa 0=Segunda ... 6=Domingo
// UI mostra Dom primeiro (ordem visual brasileira)
const DIAS_SEMANA = [
  { label: "Dom", valor: 6 },
  { label: "Seg", valor: 0 },
  { label: "Ter", valor: 1 },
  { label: "Qua", valor: 2 },
  { label: "Qui", valor: 3 },
  { label: "Sex", valor: 4 },
  { label: "Sáb", valor: 5 },
];

interface LinksCalendar {
  atualizar_alere: string;
  cadastrar_compras: string;
}

// Calcula a próxima ocorrência de um dia da semana (mesmo algoritmo do backend)
// diaBackend: 0=Segunda ... 6=Domingo
// Retorna Date. Se hoje já for o dia, retorna hoje.
function proximaOcorrencia(diaBackend: number): Date {
  const hoje = new Date();
  // Converte backend (0=Seg) pra JS Date (0=Dom)
  const diaJS = (diaBackend + 1) % 7;
  const diff = (diaJS - hoje.getDay() + 7) % 7;
  const proxima = new Date(hoje);
  proxima.setDate(hoje.getDate() + diff);
  return proxima;
}

function formatarData(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}`;
}

export default function CalendarPage() {
  const router = useRouter();

  const [diaSelecionado, setDiaSelecionado] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMe, setLoadingMe] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [links, setLinks] = useState<LinksCalendar | null>(null);

  // Datas calculadas dinamicamente com base no dia selecionado
  const dataCompras =
    diaSelecionado !== null ? proximaOcorrencia(diaSelecionado) : null;
  const dataAtualizacao =
    dataCompras
      ? (() => {
          const d = new Date(dataCompras);
          d.setDate(d.getDate() - 1);
          return d;
        })()
      : null;

  // Busca o dia_compras já salvo no perfil do usuário
  useEffect(() => {
    async function fetchDiaAtual() {
      try {
        const me = await apiFetch("/auth/me/");
        if (me.dia_compras !== null && me.dia_compras !== undefined) {
          setDiaSelecionado(me.dia_compras);
        }
      } catch {
        // Silencioso — se falhar, o usuário apenas seleciona manualmente
      } finally {
        setLoadingMe(false);
      }
    }
    fetchDiaAtual();
  }, []);

  async function handleCriarEventos() {
    if (diaSelecionado === null) {
      setErro("Selecione o dia da semana em que você costuma fazer compras.");
      return;
    }

    setErro(null);
    setLinks(null);
    setLoading(true);

    try {
      const data = await apiFetch("/auth/calendario/", {
        method: "POST",
        body: JSON.stringify({ dia_compras: diaSelecionado }),
      });

      setLinks(data);
    } catch (e: any) {
      setErro(
        e?.data?.detail ??
          e?.data?.dia_compras?.[0] ??
          e?.message ??
          "Erro ao gerar os eventos."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#FBF7F2] font-sans text-zinc-800 antialiased">
      {/* ── Header com botão voltar ── */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 w-full max-w-7xl mx-auto flex items-center gap-4 md:rounded-b-2xl md:mt-2 md:shadow-sm">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-xl bg-[#FBF7F2] hover:bg-zinc-100 text-[#6B4226] text-xl font-bold flex items-center justify-center transition border border-zinc-100 shadow-sm"
        >
          ‹
        </button>
        <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#6B4226] tracking-tight">
          Google Calendar
        </h1>
      </header>

      {/* ── Conteúdo principal ── */}
      <main className="p-4 w-full max-w-sm md:max-w-md mx-auto space-y-5 mt-4">
        {/* Ícone + descrição */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#FBF7F2] border border-zinc-100 shadow-sm flex items-center justify-center text-[#6B4226]">
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="4" width="18" height="18" rx="4" />
              <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-serif font-bold text-[#6B4226]">
              Lembretes de compras
            </h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed max-w-xs mx-auto">
              Configure o dia da semana em que você costuma fazer compras.
              O Alere criará dois eventos automáticos no seu Google Calendar.
            </p>
          </div>
        </div>

        {/* ── Card principal ── */}
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-md p-6 space-y-6">
          {/* Seção: Eventos automáticos */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Eventos automáticos
            </p>

            {/* Evento 1 — Atualizar o Alere */}
            <div className="flex items-center gap-3.5 bg-[#FBF7F2] rounded-xl p-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#6B4226]/10 flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5 text-[#6B4226]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182"
                  />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-zinc-800">Atualizar o Alere</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  1 dia antes — revise o que tem em casa
                </p>
              </div>
              {dataAtualizacao && (
                <span className="text-sm font-bold text-[#6B4226] shrink-0">
                  {formatarData(dataAtualizacao)}
                </span>
              )}
            </div>

            {/* Evento 2 — Cadastrar compras */}
            <div className="flex items-center gap-3.5 bg-[#FBF7F2] rounded-xl p-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#6B7F3A]/10 flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5 text-[#6B7F3A]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-zinc-800">Cadastrar compras</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  No dia das compras — cadastre os novos produtos
                </p>
              </div>
              {dataCompras && (
                <span className="text-sm font-bold text-[#6B7F3A] shrink-0">
                  {formatarData(dataCompras)}
                </span>
              )}
            </div>
          </div>

          {/* Seção: Dia das compras */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Dia das compras
            </p>

            {loadingMe ? (
              <div className="flex justify-center py-3">
                <span className="w-5 h-5 border-2 border-[#6B4226]/30 border-t-[#6B4226] rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1.5">
                {DIAS_SEMANA.map((dia) => (
                  <button
                    key={dia.valor}
                    onClick={() => {
                      setDiaSelecionado(dia.valor);
                      setErro(null);
                      setLinks(null);
                    }}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                      diaSelecionado === dia.valor
                        ? "bg-[#6B4226] text-white shadow-sm scale-105"
                        : "bg-[#FBF7F2] text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    {dia.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mensagem de erro */}
          {erro && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 font-medium">
              ⚠️ {erro}
            </div>
          )}

          {/* Links gerados — aparecem após sucesso */}
          {links && (
            <div className="space-y-3">
              <div className="bg-[#6B7F3A]/5 border border-[#6B7F3A]/20 rounded-xl p-3 text-xs text-[#3A4A1C] font-medium">
                ✓ Eventos gerados! Clique em cada link abaixo para adicionar ao seu Google Calendar.
              </div>

              <a
                href={links.atualizar_alere}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3 bg-[#FBF7F2] hover:bg-zinc-100 border border-zinc-100 rounded-xl p-3.5 transition group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#6B4226]/10 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-[#6B4226]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-800">Atualizar o Alere</p>
                  <p className="text-[10px] text-zinc-400">Clique para abrir no Google Calendar</p>
                </div>
                <svg className="w-4 h-4 text-zinc-300 group-hover:text-[#6B4226] group-hover:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </a>

              <a
                href={links.cadastrar_compras}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3 bg-[#FBF7F2] hover:bg-zinc-100 border border-zinc-100 rounded-xl p-3.5 transition group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#6B7F3A]/10 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-[#6B7F3A]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-800">Cadastrar compras</p>
                  <p className="text-[10px] text-zinc-400">Clique para abrir no Google Calendar</p>
                </div>
                <svg className="w-4 h-4 text-zinc-300 group-hover:text-[#6B7F3A] group-hover:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </a>
            </div>
          )}

          {/* Botão primário */}
          <button
            onClick={handleCriarEventos}
            disabled={loading || diaSelecionado === null}
            className="w-full bg-[#6B4226] text-white py-3.5 rounded-xl font-bold text-xs shadow-sm hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Criando eventos...
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <rect x="3" y="4" width="18" height="18" rx="4" />
                  <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                Criar Eventos no Google Calendar
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
