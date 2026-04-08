# 🎯 Ordo — Deploy no Vercel

## Estrutura do projeto

```
ordo/
├── public/
│   └── manifest.json
├── src/
│   ├── main.jsx
│   └── App.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Deploy passo a passo

### 1. Criar conta no GitHub
Acesse https://github.com e crie uma conta gratuita.

### 2. Criar repositório
- Clique em **New repository**
- Nome: `ordo`
- Deixe público
- Clique em **Create repository**

### 3. Fazer upload dos arquivos
Na página do repositório, clique em **uploading an existing file** e arraste todos os arquivos desta pasta mantendo a estrutura de pastas.

Ou use o GitHub Desktop (mais fácil):
- Baixe em https://desktop.github.com
- Clone o repositório vazio
- Copie os arquivos para a pasta clonada
- Commit + Push

### 4. Deploy no Vercel
- Acesse https://vercel.com
- Clique em **Sign Up** → **Continue with GitHub**
- Clique em **Add New Project**
- Selecione o repositório `ordo`
- Vercel detecta Vite automaticamente ✅
- Clique em **Deploy**
- Aguarde ~1 minuto — seu app estará em `https://ordo-xxx.vercel.app`

---

## Instalar no iPhone como app (PWA)

1. Abra a URL do Vercel no **Safari** (não Chrome)
2. Toque no ícone de **Compartilhar** (quadrado com seta ↑)
3. Role para baixo e toque em **"Adicionar à Tela de Início"**
4. Confirme o nome **Ordo** e toque em **Adicionar**
5. O Ordo aparece na sua tela inicial como um app nativo 📱

---

## Ícones (opcional)

Para ter um ícone bonito no iPhone:
1. Acesse https://favicon.io/favicon-generator/
2. Texto: `o`, cor de fundo: `#0a0a0a`, cor do texto: `#E8C547`, fonte: Georgia
3. Baixe e renomeie para `icon-192.png` e `icon-512.png`
4. Coloque na pasta `public/`
5. Faça commit e push — Vercel atualiza automaticamente

---

## Grupos — importante

Os dados de grupo são salvos no `localStorage` do navegador de cada usuário.
Para grupos funcionarem entre dispositivos diferentes, o ideal futuro é adicionar
um backend (ex: Firebase gratuito). Por ora, funciona perfeitamente no mesmo dispositivo
e entre usuários do mesmo navegador/rede que acessam a mesma URL.
