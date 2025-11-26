# Vitrine Virtual - Frontend

Aplicação React + Vite para visualização e gerenciamento de produtos.

## Tecnologias

- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Servidor Produção**: Nginx

## Funcionalidades

### Visão Pública
- Listagem de produtos
- Visualização de detalhes
- Imagens via CloudFront

### Visão Administrativa (Autenticada)
- Login com JWT
- Botão "Alterar Senha" (opcional)
- CRUD de produtos
- Upload de imagens
- Logout

## Estrutura

```
frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # Cabeçalho com navegação
│   │   ├── ProtectedRoute.jsx   # HOC para rotas protegidas
│   │   └── ProductForm.jsx      # Formulário de produto
│   ├── pages/
│   │   ├── Home.jsx             # Página pública
│   │   ├── Login.jsx            # Página de login
│   │   ├── Admin.jsx            # Página administrativa
│   │   └── ChangePassword.jsx   # Troca de senha
│   ├── context/
│   │   └── AuthContext.jsx      # Context API para autenticação
│   ├── services/
│   │   └── api.js               # Cliente Axios
│   ├── App.jsx                  # Componente principal
│   ├── main.jsx                 # Entry point
│   └── index.css                # Estilos globais
├── public/
├── Dockerfile
├── Dockerfile.dev
├── nginx.conf
├── .env.example
└── package.json
```

## Desenvolvimento Local

### Pré-requisitos
- Node.js 20+
- Backend rodando

### Setup

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse: http://localhost:5173

### Variáveis de Ambiente (.env)

```bash
# Desenvolvimento local
VITE_API_URL=http://localhost:3000/api

# Produção (não necessário - usa URL relativa)
# O ALB faz o roteamento de /api/* para o backend
```

**Nota**: Em produção, o frontend usa URL relativa (`/api`) e o ALB roteia automaticamente para o backend. Não é necessário configurar `VITE_API_URL`.

## Build para Produção

```bash
# Build
npm run build

# Preview local
npm run preview
```

Os arquivos são gerados em `dist/`.

## Rotas

| Rota | Componente | Proteção | Descrição |
|------|-----------|----------|-----------|
| `/` | Home | Pública | Listagem de produtos |
| `/login` | Login | Pública | Página de login |
| `/change-password` | ChangePassword | Protegida | Troca de senha |
| `/admin` | Admin | Protegida | Gerenciamento de produtos |

## Autenticação

### Fluxo
1. Usuário faz login em `/login`
2. Backend retorna JWT token
3. Token salvo no `localStorage`
4. Requisições incluem token no header `Authorization: Bearer <token>`
5. Se `mustChangePassword: true`, redireciona para `/change-password`

### Context API

```javascript
import { useAuth } from './context/AuthContext';

function Component() {
  const { user, login, logout } = useAuth();
  
  // user = { username, token, mustChangePassword }
}
```

## Componentes

### ProtectedRoute
Protege rotas que requerem autenticação:
```jsx
<Route path="/admin" element={
  <ProtectedRoute>
    <Admin />
  </ProtectedRoute>
} />
```

### ProductForm
Modal para criar/editar produtos:
- Upload de imagem
- Validação de campos
- Preview de imagem

## Estilos

CSS puro com variáveis e classes utilitárias.

### Classes Principais
- `.container` - Container centralizado
- `.header` - Cabeçalho
- `.btn` - Botões (primary, danger, secondary)
- `.form-group` - Grupos de formulário
- `.products-grid` - Grid de produtos
- `.product-card` - Card de produto
- `.modal` - Modal overlay

## Docker

### Desenvolvimento
```bash
docker build -f Dockerfile.dev -t vitrine-frontend-dev .
docker run -p 5173:5173 vitrine-frontend-dev
```

### Produção (ECS Fargate - AMD64)
```bash
# Build para arquitetura correta
docker build --platform linux/amd64 -t vitrine-frontend .

# Ou com buildx para múltiplas arquiteturas
docker buildx build --platform linux/amd64,linux/arm64 -t vitrine-frontend .
```

**Importante**: ECS Fargate usa arquitetura AMD64 (x86_64). Se você está em Mac M1/M2 (ARM), use `--platform linux/amd64`.

## Nginx

Configuração em `nginx.conf`:
- Serve arquivos estáticos do build
- SPA routing (fallback para index.html)

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

**Nota**: O proxy reverso para `/api` é feito pelo ALB, não pelo Nginx. O frontend usa URL relativa e o ALB roteia `/api/*` para o backend.

## CI/CD

### GitLab CI

Pipeline automática:
1. **Build**: Cria imagem Docker e push para ECR
2. **Deploy**: Atualiza serviço ECS

### Variáveis CI/CD Necessárias
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_ACCOUNT_ID`

### Deploy Manual

```bash
# Build
docker build -t vitrine-frontend .

# Tag
docker tag vitrine-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/vitrine-virtual-frontend:latest

# Push
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/vitrine-virtual-frontend:latest

# Update ECS
aws ecs update-service \
  --cluster vitrine-virtual-cluster \
  --service vitrine-virtual-frontend \
  --force-new-deployment
```

## Produção (ECS)

### Roteamento via ALB

O frontend não precisa saber a URL do backend. O ALB faz o roteamento:

```
Usuário → http://alb-dns/
       → ALB → Frontend (Nginx serve HTML/JS)
       
JavaScript → /api/auth/login
          → http://alb-dns/api/auth/login
          → ALB → Backend
```

### URL Relativa

O código usa URL relativa (`/api`) que funciona automaticamente:

```javascript
const API_URL = import.meta.env.VITE_API_URL || '/api';
```

- **Desenvolvimento**: `VITE_API_URL=http://localhost:3000/api`
- **Produção**: Usa `/api` (URL relativa)

## Segurança

### Implementado
- ✅ JWT em localStorage
- ✅ Rotas protegidas
- ✅ Token em header Authorization
- ✅ Logout limpa localStorage
- ✅ Redirecionamento automático se não autenticado
- ✅ Troca de senha obrigatória

### Recomendações
- Implementar refresh token
- Adicionar timeout de sessão
- Implementar CSRF protection
- Usar httpOnly cookies (requer mudança no backend)
- Adicionar rate limiting no frontend

## Performance

### Otimizações Implementadas
- Vite para build rápido
- Code splitting automático
- Lazy loading de rotas
- Imagens otimizadas (400x400px)
- CloudFront CDN

### Recomendações
- Implementar lazy loading de imagens
- Adicionar service worker (PWA)
- Implementar cache de API
- Otimizar bundle size

## Acessibilidade

### Implementado
- Formulários com labels
- Botões com texto descritivo
- Navegação por teclado

### Melhorias Recomendadas
- Adicionar ARIA labels
- Melhorar contraste de cores
- Adicionar skip links
- Testar com screen readers

## Troubleshooting

### Erro de CORS
Verificar se backend tem CORS configurado:
```javascript
app.use(cors());
```

### Imagens não carregam
- Verificar CloudFront URL
- Verificar permissões S3
- Verificar console do navegador

### Token expirado
- Token JWT expira em 24h
- Fazer login novamente
- Implementar refresh token

### Build falha
```bash
# Limpar cache
rm -rf node_modules dist
npm install
npm run build
```

## Testes

### Manual
1. Acessar página pública
2. Fazer login com admin/admin123
3. Trocar senha
4. Criar produto com imagem
5. Editar produto
6. Deletar produto
7. Fazer logout

### Automatizados (Recomendado)
- Jest + React Testing Library
- Cypress para E2E
- Playwright para testes cross-browser

## Logs

Em produção, logs são enviados para CloudWatch:
- Log Group: `/ecs/vitrine-virtual/frontend`
- Retention: 7 dias

```bash
# Ver logs Nginx
aws logs tail /ecs/vitrine-virtual/frontend --follow
```

## Credenciais Padrão

- **Username**: `admin`
- **Password**: `admin123`

Use o botão "Alterar Senha" na página administrativa para trocar a senha.

## Suporte

Para problemas ou dúvidas:
1. Verificar console do navegador
2. Verificar Network tab (DevTools)
3. Verificar logs do container
4. Verificar conectividade com backend
