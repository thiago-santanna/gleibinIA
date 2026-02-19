# TCC Platform - Monorepo

Plataforma de criação de TCC (Trabalho de Conclusão de Curso) com auxílio de LLM personalizada.

## Estrutura

```
├── frontend/   # Angular 21 (Material Design, standalone components)
├── backend/    # Spring Boot 3.5.10 (Java 21, PostgreSQL, JWT)
```

## Frontend (Angular 21)

### Pré-requisitos
- Node.js 20+
- npm 10+

### Executar
```bash
cd frontend
npm install
npx ng serve
```
Acesse: http://localhost:4200

### Build
```bash
npx ng build
```

## Backend (Spring Boot 3.5.10)

### Pré-requisitos
- Java 21
- PostgreSQL 15+
- Maven 3.9+

### Configuração
1. Crie o banco de dados:
```sql
CREATE DATABASE tcc_db;
```

2. Configure variáveis de ambiente (ou edite `application.yml`):
```env
DB_USERNAME=postgres
DB_PASSWORD=postgres
JWT_SECRET=sua-chave-secreta-256-bits
LLM_API_URL=https://api.openai.com/v1
LLM_API_KEY=sk-sua-chave
```

### Executar
```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

### API Docs (Swagger)
Acesse: http://localhost:8080/api/swagger-ui.html

## Features

- ✅ Autenticação JWT (login/registro/refresh token)
- ✅ Gerenciamento de projetos de TCC (CRUD)
- ✅ Chat com LLM via SSE streaming
- ✅ Editor de seções do TCC
- ✅ Exportação em PDF e DOCX
- ✅ Histórico de conversas
- ✅ Planos de assinatura (Free/Pro/Premium)
- ✅ Perfil do usuário
