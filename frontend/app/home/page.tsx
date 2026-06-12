"use client";

import { useState } from "react";
import Link from "next/link";

export default function HomePage() {
  // Estado para controlar a aba/hub ativa na navegação inferior
  const [hubAtivo, setHubAtivo] = useState<"Todos" | "Geladeira" | "Congelador" | "Despensa">("Todos");

  // Dados mockados estruturados com controle numérico para ordenação de fila e categorias vinculadas aos hubs
  const alimentosOriginais = [
    {
      id: 1,
      nome: "Leite Integral",
      categoria: "Laticínios",
      quantidade: "1 Litro",
      diasParaVencer: 2,
      hub: "Geladeira",
      type: "laticinio"
    },
    {
      id: 2,
      nome: "Banana Prata",
      categoria: "Frutas",
      quantidade: "6 unidades",
      diasParaVencer: 5,
      hub: "Despensa",
      type: "fruta"
    },
    {
      id: 3,
      nome: "Queijo Minas",
      categoria: "Laticínios",
      quantidade: "300g",
      diasParaVencer: 1,
      hub: "Geladeira",
      type: "laticinio"
    },
    {
      id: 4,
      nome: "Peito de Frango",
      categoria: "Carnes",
      quantidade: "1kg",
      diasParaVencer: 12,
      hub: "Congelador",
      type: "carne"
    },
  ];

  // 1. FILTRAGEM: Filtra os itens com base no hub selecionado na barra inferior
  const alimentosFiltrados = alimentosOriginais.filter(
    (item) => hubAtivo === "Todos" || item.hub === hubAtivo
  );

  // 2. ORDENAÇÃO: Alimentos ordenados estritamente com base na proximidade do vencimento
  const alimentosOrdenados = [...alimentosFiltrados].sort(
    (a, b) => a.diasParaVencer - b.diasParaVencer
  );

  // Conta quantos itens da lista atual possuem vencimento crítico (menos de 4 dias)
  const alimentosUrgentes = alimentosOrdenados.filter(
    (item) => item.diasParaVencer <= 3
  ).length;

  return (
    <div className="min-h-screen bg-[#FBF7F2] font-sans text-zinc-800 antialiased pb-28">
      
      {/* Região 1: Cabeçalho Superior conforme o Protótipo */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100 px-5 py-4 max-w-md mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#6B4226] tracking-tight">
            Alere
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Olá, João! Bom estar de volta.
          </p>
        </div>

        {/* Botão Vetorial do Google Calendar */}
        <Link
          href="/calendar"
          className="p-2.5 bg-[#FBF7F2] hover:bg-zinc-100 rounded-xl transition shadow-sm border border-zinc-100 flex items-center justify-center text-[#6B4226]"
          title="Configurar Google Calendar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="4" width="18" height="18" rx="4" />
            <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </Link>
      </header>

      {/* Conteúdo Central Scrollável */}
      <main className="p-4 max-w-md mx-auto space-y-4">
        
        {/* Banner de alerta dinâmico vetorial */}
        {alimentosUrgentes > 0 && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3 shadow-sm animate-fade-in">
            <div className="text-red-500 flex-shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-xs font-semibold text-red-800 leading-tight">
              Atenção: você possui {alimentosUrgentes} {alimentosUrgentes === 1 ? "item" : "itens"} com o vencimento muito próximo.
            </p>
          </div>
        )}

        {/* Lista de cartões individuais ordenados por vencimento */}
        <div className="space-y-2.5">
          {alimentosOrdenados.length > 0 ? (
            alimentosOrdenados.map((alimento) => {
              const isCritico = alimento.diasParaVencer <= 3;

              return (
                <Link
                  key={alimento.id}
                  href={`/food/${alimento.id}`}
                  className="block transition active:scale-[0.99]"
                >
                  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-4 hover:border-zinc-200 transition flex items-center justify-between">
                    
                    {/* Infos do Alimento */}
                    <div className="flex items-center gap-3.5">
                      {/* Ícones de Categorias Vetoriais (SVG) */}
                      <div className="w-11 h-11 bg-[#FBF7F2] text-[#6B4226] rounded-xl flex items-center justify-center shadow-inner">
                        {alimento.type === "laticinio" && (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L5 5v14a2 2 0 002 2h10a2 2 0 002-2V5l-7-3zM9 10h6M9 14h6" />
                          </svg>
                        )}
                        {alimento.type === "fruta" && (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a4 4 0 014 4M12 6c-1-1.5-3-1.5-4 0" />
                          </svg>
                        )}
                        {alimento.type === "carne" && (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h16M4 14h16M4 6h16M4 18h16" />
                          </svg>
                        )}
                      </div>
                      
                      <div>
                        <h2 className="font-bold text-sm text-zinc-800">
                          {alimento.nome}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                            {alimento.categoria}
                          </span>
                          <span className="text-zinc-300 text-xs">•</span>
                          <span className="text-[11px] font-medium text-zinc-500">
                            {alimento.quantidade}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Badge Semântica de Prazo Estimado */}
                    <div className="text-right">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                          isCritico
                            ? "bg-red-50 text-red-600"
                            : "bg-[#6B7F3A]/5 text-[#6B7F3A]"
                        }`}
                      >
                        {alimento.diasParaVencer === 1
                          ? "Vence amanhã"
                          : `Vence em ${alimento.diasParaVencer} dias`}
                      </span>
                    </div>

                  </div>
                </Link>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-zinc-200">
              <p className="text-sm text-zinc-400 font-medium">Nenhum alimento cadastrado neste hub.</p>
            </div>
          )}
        </div>
      </main>

      {/* Botão flutuante de adição (+) */}
      <Link
        href="/add-food"
        className="fixed bottom-20 right-6 w-14 h-14 rounded-full bg-[#6B4226] text-white text-3xl shadow-lg hover:shadow-xl flex items-center justify-center hover:opacity-95 transition-all duration-200 z-50 transform active:scale-95 border-2 border-white"
      >
        +
      </Link>

      {/* Região 3: Barra de Navegação Fixa Inferior com SVGs Dedicados */}
      <nav className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-md border-t border-zinc-100 shadow-xl z-40 py-2.5 flex justify-around max-w-md left-1/2 -translate-x-1/2 rounded-t-2xl">
        {(["Todos", "Geladeira", "Congelador", "Despensa"] as const).map((hub) => {
          const isSelected = hubAtivo === hub;

          return (
            <button
              key={hub}
              onClick={() => setHubAtivo(hub)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all duration-200 ${
                isSelected 
                  ? "text-[#6B7F3A] scale-105 font-bold" 
                  : "text-zinc-400 hover:text-zinc-600 font-medium"
              }`}
            >
              <div className="w-5 h-5 flex items-center justify-center">
                {hub === "Todos" && (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                )}
                {hub === "Geladeira" && (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v20M17 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2zM5 11h14" />
                  </svg>
                )}
                {hub === "Congelador" && (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M12 3l3 3M12 21l-3-3M3 12l3 3M21 12l-3-3" />
                  </svg>
                )}
                {hub === "Despensa" && (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14v4m0 0l-8-4m8 4v10M4 7v10l8 4" />
                  </svg>
                )}
              </div>
              <span className="text-[10px] tracking-wide">
                {hub}
              </span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}