"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";

type Usuario = {
  id: string;
  nome_completo: string;
  email: string;
};

export default function HomePage() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const data = await getCurrentUser();
        setUsuario(data);
      } catch (error) {
        console.error(error);
      }
    }

    carregarUsuario();
  }, []);

  const alimentos = [
    {
      nome: "Leite Integral",
      categoria: "Laticínio",
      quantidade: "1 Litro",
      vencimento: "2 dias",
      urgente: true,
    },
    {
      nome: "Banana",
      categoria: "Fruta",
      quantidade: "6 unidades",
      vencimento: "5 dias",
      urgente: false,
    },
    {
      nome: "Queijo Mussarela",
      categoria: "Laticínio",
      quantidade: "300g",
      vencimento: "1 dia",
      urgente: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FBF7F2] pb-32">

      <header className="bg-white shadow-sm p-5 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#6B4226]">
            Alere
          </h1>

          <p className="text-gray-600">
            Olá, {usuario?.nome_completo ?? "Usuário"} 👋
          </p>
        </div>

        <button className="bg-[#6B7F3A] text-white px-4 py-2 rounded-xl">
          Calendar
        </button>
      </header>

      <main className="p-5">
        <div className="bg-orange-100 border border-orange-300 rounded-2xl p-4 mb-6">
          <p className="font-medium text-orange-800">
            ⚠️ Você possui 3 alimentos próximos do vencimento
          </p>
        </div>

        <div className="space-y-4">
          {alimentos.map((alimento) => (
            <div
              key={alimento.nome}
              className="bg-white rounded-2xl shadow p-4"
            >
              <div className="flex justify-between">
                <div>
                  <h2 className="font-bold text-lg">
                    {alimento.nome}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {alimento.categoria}
                  </p>

                  <p>{alimento.quantidade}</p>
                </div>

                <span
                  className={
                    alimento.urgente
                      ? "text-red-600 font-semibold"
                      : "text-green-600 font-semibold"
                  }
                >
                  {alimento.urgente
                    ? `Vence em ${alimento.vencimento}`
                    : alimento.vencimento}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>

      <button
        className="
          fixed
          bottom-24
          right-6
          w-16
          h-16
          rounded-full
          bg-[#6B7F3A]
          text-white
          text-4xl
          shadow-lg
        "
      >
        +
      </button>

      <nav className="fixed bottom-0 left-0 w-full bg-white border-t flex justify-around py-4">
        <button className="font-semibold text-[#6B7F3A]">
          Todos
        </button>

        <button>Geladeira</button>

        <button>Congelador</button>

        <button>Despensa</button>
      </nav>

    </div>
  );
}