# Contribuindo com o Alere
Este documento descreve como o time deve trabalhar junto para manter o projeto organizado durante o desenvolvimento.

## Padrão de Commits
Os commits devem seguir o padrão [Conventional Commits](https://www.conventionalcommits.org/):
```
<tipo>: <descrição curta em português>
```

| Tipo | Quando usar |
|---|---|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `chore` | Configuração, dependências, infraestrutura |
| `docs` | Documentação |
| `style` | Formatação, sem mudança de lógica |
| `refactor` | Refatoração sem nova funcionalidade |
| `test` | Adição ou correção de testes |


## Padrão de Branches

As branches devem ser criadas a partir do tipo de tarefa, utilizando o formato `tipo/escopo/descricao-da-tarefa`. Use sempre **letras minúsculas e hífens** (evite espaços, acentos ou underscores).

Exemplos:
```bash
feature/back-end/cadastro-item
feature/front-end/leitura-nota-fiscal
fix/back-end/validade-congelador
chore/configurar-docker
docs/atualizar-contributing
```

## Pull Requests

Antes de abrir um PR, verifique:

- [ ] O código está funcionando localmente
- [ ] As migrations foram geradas se houver mudança nos models
- [ ] O PR está sendo aberto para a branch `develop`
- [ ] O título do PR segue o padrão de commits
- [ ] A descrição explica o que foi feito e por quê

Todo PR precisa de ao menos **uma aprovação** de outro membro do time antes de ser mergeado.


## Vinculando Pull Requests a Issues

Para manter o nosso quadro de tarefas (Kanban) atualizado de forma automatizada, **o Pull Request deve ser vinculado à sua respectiva Issue através da descrição do PR**. 

Não utilize termos de fechamento nas mensagens de commit; centralize essa associação exclusivamente na plataforma de código.

### Como Fazer:
No corpo/descrição do seu Pull Request, utilize uma das palavras-chave de fechamento seguida do número da issue (ex: `#123`).

* **Exemplo de descrição no PR:**
  > *Este Pull Request implementa a estrutura base da API para o Alere.*
  >
  > *Closes #42*

### Palavras-chave Permitidas:
Ao utilizar esses termos, a plataforma irá criar o vínculo visual e **fechará a issue automaticamente** assim que o PR for mergeado:

| Palavra-chave | Quando usar |
| :--- | :--- |
| `closes #num` / `closes #num` | Para tarefas gerais e novas funcionalidades (`feature/`) |
| `fixes #num` / `corrige #num` | Para correções de bugs (`fix/`) |
| `resolves #num` | Para melhorias, refatorações ou tarefas de infraestrutura |


## Padrão Arquitetural (MVC / Clean Architecture)

Para manter o código sustentável e escalável, adotamos uma abordagem híbrida de **MVC** com princípios de **Clean Architecture**. As regras de negócio, a serialização e o acesso a dados devem ser estritamente separados.

A estrutura dentro de cada aplicação (`apps/<app_name>/`) deve seguir rigorosamente a divisão de responsabilidades abaixo:

### 📂 Estrutura de Camadas

* **`models/` (Dados):** Destinado apenas à estruturação e definição dos dados. **Não** deve conter lógica de negócio complexa.
* **`managers/` (Consultas):** Centraliza os gerenciadores de consultas de banco de dados e *QuerySets* personalizados.
* **`serializers/` (DTOs & Validação de Entrada):** Atuam como Data Transfer Objects. Responsáveis pela serialização/desserialização e validações superficiais (apenas formato de dados).
* **`validators/` (Regras de Negócio):** Concentra a lógica pesada de validação isolada. É aqui que moram as regras de negócio do sistema.
* **`views/` (Roteamento & Controladores):** Responsáveis apenas pelo roteamento de endpoints HTTP e injeção de dependências. **Não** coloque lógica ou regras de negócio pesadas aqui.


## Configurações do Projeto (`config/settings/`)

As configurações do Django não ficam em um único arquivo. Elas são divididas impecavelmente por ambiente para garantir segurança e isolamento:

* `base.py`: Configurações globais e compartilhadas por todos os ambientes.
* `dev.py`: Ambiente de desenvolvimento local.
* `stg.py`: Ambiente de staging (homologação/testes).
* `prod.py`: Ambiente de produção (restrito e seguro).

> Antes de submeter seu Pull Request, certifique-se de que seu código não quebra essa divisão de responsabilidades. Códigos com lógica de negócio nas views ou models pesados serão recusados no Code Review.