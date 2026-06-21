"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CalendarPage() {
  const router = useRouter();
  
  // Estado inicializado na sexta-feira ("sex") conforme o padrão do Alere
  const [diaCompras, setDiaCompras] = useState("sex");

  const diasSemana = [
    { id: "dom", label: "Dom" },
    { id: "seg", label: "Seg" },
    { id: "ter", label: "Ter" },
    { id: "qua", label: "Qua" },
    { id: "qui", label: "Qui" },
    { id: "sex", label: "Sex" },
    { id: "sab", label: "Sáb" },
  ];

  // Função interna que calcula os objetos de data baseando-se estritamente no dia atual local da máquina
  function calcularDatas() {
    const mapeamentoDias: Record<string, number> = {
      dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6
    };

    const hoje = new Date();
    // Zerando as horas para evitar inconsistências matemáticas de fuso horário local
    hoje.setHours(0, 0, 0, 0);

    const diaAtualSemana = hoje.getDay(); // Dia correto do calendário da máquina (0-6)
    const diaAlvoSemana = mapeamentoDias[diaCompras];

    let diferenca = diaAlvoSemana - diaAtualSemana;
    if (diferenca < 0) {
      diferenca += 7; // Se o dia já passou na semana atual da máquina, avança para a próxima
    }

    // Instancia a data exata para as Compras
    const dataComprasObj = new Date(hoje);
    dataComprasObj.setDate(hoje.getDate() + diferenca);

    // Instancia a data exata para a Atualização (Sempre 1 dia antes das compras)
    const dataAtualizarObj = new Date(dataComprasObj);
    dataAtualizarObj.setDate(dataComprasObj.getDate() - 1);

    return {
      compras: dataComprasObj,
      atualizar: dataAtualizarObj
    };
  }

  const datasCalculadas = calcularDatas();

  // Formata a data obtida de forma estritamente local (evita o .toISOString() que gera atraso)
  function formatarDataExibicao(data: Date) {
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    return `${dia}/${mes}`;
  }

  // Gera a URL exata usando o tempo local (sem Z no final) para o Google Calendar abrir no dia correto
  function helperGerarLink(tipo: "atualizar" | "cadastrar", dataEvento: Date) {
    const ano = dataEvento.getFullYear();
    const mes = String(dataEvento.getMonth() + 1).padStart(2, "0");
    const dia = String(dataEvento.getDate()).padStart(2, "0");
    
    // Formato planejado para as 09:00 locais (Padrão sem fuso horário UTC: YYYYMMDDTHHMMSS)
    const dataInicioStr = `${ano}${mes}${dia}T090000`;
    const dataFimStr = `${ano}${mes}${dia}T100000`;

    const titulo = tipo === "atualizar" ? "Atualizar o Alere" : "Cadastrar Compras";
    const descricao = tipo === "atualizar"
      ? "Revise os alimentos cadastrados antes de realizar suas compras para evitar duplicidades."
      : "Cadastre os novos alimentos comprados para manter o estoque atualizado.";

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      titulo
    )}&dates=${dataInicioStr}/${dataFimStr}&details=${encodeURIComponent(descricao)}&recur=RRULE:FREQ=WEEKLY`;
  }

  // Disparos individuais associados diretamente aos cards interativos
  function handleCriarEventoAtualizar() {
    const link = helperGerarLink("atualizar", datasCalculadas.atualizar);
    window.open(link, "_blank");
  }

  function handleCriarEventoCompras() {
    const link = helperGerarLink("cadastrar", datasCalculadas.compras);
    window.open(link, "_blank");
  }

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#FBF7F2] font-sans flex flex-col items-center justify-center px-4 sm:px-6 antialiased overflow-y-auto">
      
      <div className="w-full max-w-sm md:max-w-md flex flex-col items-center my-auto py-4">
        
        {/* Topbar com Botão de Voltar */}
        <div className="w-full flex items-center justify-between mb-4 px-2 relative">
          <button 
            type="button"
            onClick={() => router.push("/home")}
            className="text-[#6B4226] text-xl font-bold hover:opacity-70 transition absolute left-2 cursor-pointer"
          >
            ‹
          </button>
          <h1 className="w-full text-center text-sm font-bold text-[#6B4226] tracking-wide uppercase">
            Google Calendar
          </h1>
        </div>

        {/* Card Principal conforme especificações visuais do PDF */}
        <div className="w-full bg-white rounded-3xl border border-zinc-100 shadow-md p-6 md:p-8 h-[460px] flex flex-col justify-between overflow-hidden">
          
          <div className="flex flex-col flex-1 min-h-0 space-y-5">
            
            {/* Bloco Informativo Principal */}
            <div className="bg-[#FBF7F2] rounded-2xl border border-zinc-100/50 p-4 flex items-start gap-3 shrink-0">
              <div className="bg-white p-2 rounded-xl shadow-xs text-lg border border-zinc-100 select-none">
                📅
              </div>
              <div className="space-y-0.5">
                <h2 className="text-xs font-bold text-[#6B4226]">
                  Lembretes de compras
                </h2>
                <p className="text-[10px] text-zinc-400 font-medium leading-normal">
                  Configure o dia da semana em que você costuma fazer compras e o Alere gerará os lembretes automáticos no seu Google Calendar.
                </p>
              </div>
            </div>

            {/* Listagem de Eventos de Redirecionamento Direto */}
            <div className="flex-1 min-h-0 flex flex-col">
              <span className="block text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2.5">
                Eventos automatizados
              </span>
              
              <div className="space-y-3 overflow-y-auto pr-0.5 custom-scrollbar pb-1">
                
                {/* Card/Botão 1: Atualizar o Alere */}
                <button
                  type="button"
                  onClick={handleCriarEventoAtualizar}
                  className="w-full text-left bg-white border border-zinc-100/80 rounded-2xl p-3.5 shadow-xs flex items-center gap-3 hover:border-zinc-300 hover:shadow-xs transition group active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center text-sm shrink-0 select-none group-hover:scale-105 transition">
                    📋
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-[#6B4226]">
                        Atualizar o Alere
                      </h3>
                      <span className="text-[10px] text-[#6B4226] font-bold">
                        {formatarDataExibicao(datasCalculadas.atualizar)}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium leading-normal">
                      Um dia antes — revisar o que tem em casa.
                    </p>
                  </div>
                </button>

                {/* Card/Botão 2: Cadastrar compras */}
                <button
                  type="button"
                  onClick={handleCriarEventoCompras}
                  className="w-full text-left bg-white border border-zinc-100/80 rounded-2xl p-3.5 shadow-xs flex items-center gap-3 hover:border-zinc-300 hover:shadow-xs transition group active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-sm shrink-0 select-none group-hover:scale-105 transition">
                    🛒
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-[#6B4226]">
                        Cadastrar compras
                      </h3>
                      <span className="text-[10px] text-[#6B4226] font-bold">
                        {formatarDataExibicao(datasCalculadas.compras)}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium leading-normal">
                      No dia das compras — adicione os novos produtos.
                    </p>
                  </div>
                </button>

              </div>
            </div>

            {/* Grid Seletor de Dias Habitais */}
            <div className="shrink-0 pt-2">
              <span className="block text-[9px] font-bold uppercase tracking-widest text-zinc-400 mb-2.5">
                Dia das compras
              </span>
              
              <div className="grid grid-cols-7 gap-1.5">
                {diasSemana.map((dia) => {
                  const isSelected = diaCompras === dia.id;
                  return (
                    <button
                      key={dia.id}
                      type="button"
                      onClick={() => setDiaCompras(dia.id)}
                      className={`py-2.5 rounded-xl text-[11px] font-bold transition-all duration-150 border text-center cursor-pointer ${
                        isSelected
                          ? "bg-[#6B4226] border-[#6B4226] text-white shadow-sm"
                          : "bg-[#FBF7F2] border-transparent text-zinc-400 hover:border-zinc-200"
                      }`}
                    >
                      {dia.label}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}