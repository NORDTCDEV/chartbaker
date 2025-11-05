CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sentiment VARCHAR(50),
  comment TEXT,
  email VARCHAR(255),
  chart_intent VARCHAR(50),
  data_labels TEXT[],
  data_values NUMERIC[]
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to insert feedback
CREATE POLICY "Allow anonymous feedback insertion" ON public.feedback
  FOR INSERT WITH CHECK (true);

-- Allow reading all feedback (anonymous access for statistics)
CREATE POLICY "Allow reading feedback" ON public.feedback
  FOR SELECT USING (true);
