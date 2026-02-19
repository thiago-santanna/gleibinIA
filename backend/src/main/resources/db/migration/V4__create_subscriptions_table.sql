CREATE TABLE plans (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) NOT NULL DEFAULT 'BRL',
    billing_interval VARCHAR(20) NOT NULL DEFAULT 'monthly',
    max_projects INT NOT NULL DEFAULT 1,
    max_messages_per_day INT NOT NULL DEFAULT 10,
    features JSONB NOT NULL DEFAULT '[]',
    highlighted BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id VARCHAR(50) NOT NULL REFERENCES plans(id),
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    start_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE,
    auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);

-- Seed default plans
INSERT INTO plans (id, name, description, price, currency, billing_interval, max_projects, max_messages_per_day, features, highlighted)
VALUES
    ('free', 'Gratuito', 'Para começar', 0, 'BRL', 'monthly', 1, 10,
     '["1 projeto de TCC", "10 mensagens de IA por dia", "Exportação em PDF", "Estrutura básica do TCC"]', false),
    ('pro', 'Pro', 'O mais popular', 29.90, 'BRL', 'monthly', 5, 100,
     '["5 projetos de TCC", "100 mensagens de IA por dia", "Exportação em PDF e DOCX", "Editor completo", "Sugestões de IA avançadas", "Suporte prioritário"]', true),
    ('premium', 'Premium', 'Para profissionais', 59.90, 'BRL', 'monthly', 999, 9999,
     '["Projetos ilimitados", "Mensagens ilimitadas", "Todos os formatos de exportação", "Editor avançado com IA inline", "Formatação ABNT automática", "Suporte 24/7", "API de integração"]', false);
