# Cadastro de Visitantes — Frontend

Sistema de cadastro e controle de visitantes construído com **HTML + TailwindCSS** e JavaScript puro. Não há backend: a autenticação e os dados são simulados (*mock*) e persistidos no `localStorage` do navegador.

O CSS do Tailwind é **compilado localmente** (`assets/css/tailwind.css`), então a aplicação funciona totalmente offline — não depende de CDN.

## Telas

| Tela | Arquivo | Descrição |
|------|---------|-----------|
| Login | `index.html` | Autenticação mock (ver credenciais abaixo). |
| Dashboard | `dashboard.html` | Cards de estatísticas e cadastros recentes. |
| Visitantes | `visitantes.html` | Lista com busca, filtro por status, detalhes e exclusão. |
| Novo visitante | `novo-visitante.html` | Formulário de cadastro com upload de documentos. |

## Credenciais de demonstração

- **E-mail:** `admin@portaria.com`
- **Senha:** `123456`

## Cadastro de novo visitante

O formulário coleta:

- Nome completo
- RG (com máscara)
- CPF (com máscara e validação de 11 dígitos)
- Antecedentes criminais estadual (upload)
- Foto 3x4 (upload)
- Comprovante de vínculo — união estável, casamento ou nascimento (tipo + upload)
- Comprovante de endereço no nome do interessado (upload)

## Como executar

O `assets/css/tailwind.css` já vem compilado no repositório, então basta abrir `index.html` no navegador. Para evitar restrições de arquivos locais, você também pode servir a pasta:

```bash
python3 -m http.server 8000
# acesse http://localhost:8000
```

## Recompilar o CSS (opcional)

Só é necessário se você alterar as classes do Tailwind no HTML/JS:

```bash
npm install      # instala o tailwindcss (devDependency)
npm run build    # gera assets/css/tailwind.css minificado
npm run watch    # recompila automaticamente durante o desenvolvimento
```

## Estrutura

```
├── index.html              # Login
├── dashboard.html          # Dashboard
├── visitantes.html         # Lista de visitantes
├── novo-visitante.html     # Formulário de cadastro
├── tailwind.config.js      # Tema (cor "brand", fonte) e arquivos escaneados
└── assets/
    ├── css/
    │   ├── input.css       # Diretivas @tailwind (fonte da build)
    │   └── tailwind.css    # CSS compilado (usado pelas páginas)
    └── js/
        ├── store.js        # Auth mock + CRUD em localStorage
        └── layout.js       # Sidebar/topbar compartilhados
```
