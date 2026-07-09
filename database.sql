-- Script de inicialización de Base de Datos para Mentor Digital 360
-- Ejecutar en el editor SQL de Supabase (SQL Editor -> New Query)

-- Habilitar extensión UUID si no está activa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------
-- 1. TABLA: tasks (Pilar Académico)
-- ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL,
    title TEXT NOT NULL,
    tag TEXT NOT NULL CHECK (tag IN ('prioridad', 'repaso')),
    completed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Políticas de Seguridad RLS para rol anónimo (anon)
CREATE POLICY "Allow select tasks by device" ON public.tasks 
    FOR SELECT TO anon USING (true); -- Filtrado por device_id en cliente

CREATE POLICY "Allow insert tasks by device" ON public.tasks 
    FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow update tasks by device" ON public.tasks 
    FOR UPDATE TO anon USING (true);

CREATE POLICY "Allow delete tasks by device" ON public.tasks 
    FOR DELETE TO anon USING (true);

-- ----------------------------------------------------
-- 2. TABLA: wellbeing_records (Pilar Bienestar)
-- ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wellbeing_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL,
    emotion TEXT NOT NULL,
    physical_state TEXT NOT NULL CHECK (physical_state IN ('tired', 'normal', 'active')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RN-03: Índice único para asegurar un solo registro de bienestar por día por dispositivo
CREATE UNIQUE INDEX IF NOT EXISTS wellbeing_records_one_per_day_idx 
    ON public.wellbeing_records (device_id, (created_at::date));

-- Habilitar RLS
ALTER TABLE public.wellbeing_records ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Allow select wellbeing by device" ON public.wellbeing_records 
    FOR SELECT TO anon USING (true);

CREATE POLICY "Allow insert wellbeing by device" ON public.wellbeing_records 
    FOR INSERT TO anon WITH CHECK (true);

-- ----------------------------------------------------
-- 3. TABLA: goals (Pilar Aspiraciones - Metas)
-- ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL,
    title TEXT NOT NULL,
    target_amount NUMERIC NOT NULL CHECK (target_amount > 0),
    current_amount NUMERIC DEFAULT 0,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Allow select goals by device" ON public.goals 
    FOR SELECT TO anon USING (true);

CREATE POLICY "Allow insert goals by device" ON public.goals 
    FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow update goals by device" ON public.goals 
    FOR UPDATE TO anon USING (true);

CREATE POLICY "Allow delete goals by device" ON public.goals 
    FOR DELETE TO anon USING (true);

-- ----------------------------------------------------
-- 4. TABLA: goal_progress (Abonos a Metas)
-- ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.goal_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.goal_progress ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Allow select progress by goal" ON public.goal_progress 
    FOR SELECT TO anon USING (true);

CREATE POLICY "Allow insert progress by goal" ON public.goal_progress 
    FOR INSERT TO anon WITH CHECK (true);

-- ----------------------------------------------------
-- 5. TABLA: chat_messages (Historial de Conversación)
-- ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'bot')),
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Allow select chat by device" ON public.chat_messages 
    FOR SELECT TO anon USING (true);

CREATE POLICY "Allow insert chat by device" ON public.chat_messages 
    FOR INSERT TO anon WITH CHECK (true);


-- ====================================================
-- TRIGGERS Y FUNCIONES DE REGLAS DE NEGOCIO (POSTGRESQL)
-- ====================================================

-- RN-01: Exclusividad de Meta Activa por dispositivo
CREATE OR REPLACE FUNCTION public.deactivate_other_goals()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.active = true THEN
        UPDATE public.goals 
        SET active = false 
        WHERE device_id = NEW.device_id AND id <> NEW.id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_deactivate_other_goals
    BEFORE INSERT OR UPDATE OF active ON public.goals
    FOR EACH ROW
    EXECUTE FUNCTION public.deactivate_other_goals();


-- RN-02: Suma automática de ahorros sobre current_amount de la meta
CREATE OR REPLACE FUNCTION public.update_goal_current_amount()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.goals 
    SET current_amount = (
        SELECT COALESCE(SUM(amount), 0) 
        FROM public.goal_progress 
        WHERE goal_id = NEW.goal_id
    )
    WHERE id = NEW.goal_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_goal_current_amount
    AFTER INSERT ON public.goal_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.update_goal_current_amount();
