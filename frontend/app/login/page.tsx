"use client";

import { useState } from "react";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const handleSubmit = () => {
    if (isLogin) {
      console.log("Login");
      console.log(email, senha);

      window.location.href = "/home";
    } else {
      console.log("Registro");
      console.log(nome, email, senha);

      window.location.href = "/home";
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF7F2] flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-[#6B4226]">
            Alere
          </h1>

          <p className="mt-3 text-gray-600">
            Organize seus alimentos e reduza desperdícios
          </p>
        </div>

        <div className="flex bg-[#FBF7F2] rounded-xl p-1 mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-lg transition ${
              isLogin
                ? "bg-[#6B7F3A] text-white"
                : "text-gray-600"
            }`}
          >
            Entrar
          </button>

          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-lg transition ${
              !isLogin
                ? "bg-[#6B7F3A] text-white"
                : "text-gray-600"
            }`}
          >
            Registrar
          </button>
        </div>

        {!isLogin && (
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium">
              Nome Completo
            </label>

            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full border rounded-xl p-3"
              placeholder="Digite seu nome"
            />
          </div>
        )}

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            E-mail
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-xl p-3"
            placeholder="Digite seu e-mail"
          />
        </div>

        <div className="mb-6">
          <label className="block mb-2 text-sm font-medium">
            Senha
          </label>

          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="w-full border rounded-xl p-3"
            placeholder="Digite sua senha"
          />
        </div>

        <button
          onClick={handleSubmit}
          className="w-full bg-[#6B7F3A] text-white py-3 rounded-xl font-semibold hover:opacity-90"
        >
          {isLogin ? "Entrar" : "Criar Conta"}
        </button>

        {isLogin && (
          <p className="text-center text-sm mt-4 text-[#6B4226] cursor-pointer">
            Esqueceu sua senha?
          </p>
        )}
      </div>
    </div>
  );
}