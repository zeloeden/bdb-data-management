-- Add file sharing functionality to existing database
-- This script adds tables and functions for QR code file sharing

-- Create file_shares table
CREATE TABLE public.file_shares (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  file_id UUID REFERENCES public.files(id) ON DELETE CASCADE,
  share_token TEXT UNIQUE NOT NULL,
  created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE,
  download_count INTEGER DEFAULT 0,
  max_downloads INTEGER,
  is_active BOOLEAN DEFAULT true,
  password TEXT, -- Optional password protection
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create share_access_log table for tracking
CREATE TABLE public.share_access_log (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  share_id UUID REFERENCES public.file_shares(id) ON DELETE CASCADE,
  ip_address INET,
  user_agent TEXT,
  accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_file_shares_share_token ON public.file_shares(share_token);
CREATE INDEX idx_file_shares_file_id ON public.file_shares(file_id);
CREATE INDEX idx_file_shares_created_by ON public.file_shares(created_by);
CREATE INDEX idx_share_access_log_share_id ON public.share_access_log(share_id);

-- Enable RLS
ALTER TABLE public.file_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.share_access_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for file_shares
CREATE POLICY "Users can view their own file shares" ON public.file_shares
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can create file shares" ON public.file_shares
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own file shares" ON public.file_shares
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own file shares" ON public.file_shares
  FOR DELETE USING (auth.uid() = created_by);

-- Public access policy for active shares (for the public viewer)
CREATE POLICY "Public can view active file shares" ON public.file_shares
  FOR SELECT USING (is_active = true AND (expires_at IS NULL OR expires_at > NOW()));

-- RLS Policies for share_access_log
CREATE POLICY "Users can view logs for their shares" ON public.share_access_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.file_shares 
      WHERE id = share_id AND created_by = auth.uid()
    )
  );

CREATE POLICY "Public can insert access logs" ON public.share_access_log
  FOR INSERT WITH CHECK (true);

-- Function to generate unique share token
CREATE OR REPLACE FUNCTION generate_share_token()
RETURNS TEXT AS $$
DECLARE
  token TEXT;
  exists_count INTEGER;
BEGIN
  LOOP
    -- Generate a random 32-character token
    token := encode(gen_random_bytes(16), 'hex');
    
    -- Check if token already exists
    SELECT COUNT(*) INTO exists_count 
    FROM public.file_shares 
    WHERE share_token = token;
    
    -- If token doesn't exist, we can use it
    IF exists_count = 0 THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN token;
END;
$$ LANGUAGE plpgsql;

-- Function to create a file share
CREATE OR REPLACE FUNCTION create_file_share(
  p_file_id UUID,
  p_expires_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  p_max_downloads INTEGER DEFAULT NULL,
  p_password TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  share_id UUID;
  share_token TEXT;
BEGIN
  -- Generate unique token
  share_token := generate_share_token();
  
  -- Create the share
  INSERT INTO public.file_shares (
    file_id,
    share_token,
    created_by,
    expires_at,
    max_downloads,
    password
  ) VALUES (
    p_file_id,
    share_token,
    auth.uid(),
    p_expires_at,
    p_max_downloads,
    p_password
  ) RETURNING id INTO share_id;
  
  RETURN share_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get share details by token
CREATE OR REPLACE FUNCTION get_share_by_token(p_token TEXT)
RETURNS TABLE (
  share_id UUID,
  file_id UUID,
  file_name TEXT,
  file_size BIGINT,
  file_type TEXT,
  file_url TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  download_count INTEGER,
  max_downloads INTEGER,
  is_active BOOLEAN,
  has_password BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    fs.id as share_id,
    f.id as file_id,
    f.name as file_name,
    f.size as file_size,
    f.type as file_type,
    f.url as file_url,
    fs.expires_at,
    fs.download_count,
    fs.max_downloads,
    fs.is_active,
    (fs.password IS NOT NULL) as has_password,
    fs.created_at
  FROM public.file_shares fs
  JOIN public.files f ON fs.file_id = f.id
  WHERE fs.share_token = p_token
    AND fs.is_active = true
    AND (fs.expires_at IS NULL OR fs.expires_at > NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record share access
CREATE OR REPLACE FUNCTION record_share_access(
  p_share_id UUID,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- Log the access
  INSERT INTO public.share_access_log (share_id, ip_address, user_agent)
  VALUES (p_share_id, p_ip_address, p_user_agent);
  
  -- Increment download count
  UPDATE public.file_shares 
  SET download_count = download_count + 1
  WHERE id = p_share_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.file_shares TO authenticated;
GRANT SELECT, INSERT ON public.share_access_log TO anon, authenticated;
GRANT EXECUTE ON FUNCTION create_file_share TO authenticated;
GRANT EXECUTE ON FUNCTION get_share_by_token TO anon, authenticated;
GRANT EXECUTE ON FUNCTION record_share_access TO anon, authenticated;
