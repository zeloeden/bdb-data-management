-- Create file_shares table
CREATE TABLE IF NOT EXISTS file_shares (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_id UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  share_token TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  max_downloads INTEGER,
  download_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create share_access_log table
CREATE TABLE IF NOT EXISTS share_access_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  share_id UUID NOT NULL REFERENCES file_shares(id) ON DELETE CASCADE,
  ip_address INET,
  user_agent TEXT,
  accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create function to generate share token
CREATE OR REPLACE FUNCTION generate_share_token()
RETURNS TEXT AS $$
DECLARE
  token TEXT;
BEGIN
  -- Generate a random token
  token := encode(gen_random_bytes(32), 'hex');
  RETURN token;
END;
$$ LANGUAGE plpgsql;

-- Create function to create file share
CREATE OR REPLACE FUNCTION create_file_share(
  p_file_id UUID,
  p_expires_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  p_max_downloads INTEGER DEFAULT NULL,
  p_password TEXT DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  share_token TEXT,
  password_hash TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  max_downloads INTEGER,
  download_count INTEGER,
  is_active BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
DECLARE
  v_share_token TEXT;
  v_password_hash TEXT;
BEGIN
  -- Generate unique token
  v_share_token := generate_share_token();
  
  -- Hash password if provided
  IF p_password IS NOT NULL THEN
    v_password_hash := crypt(p_password, gen_salt('bf'));
  END IF;
  
  -- Insert share record
  INSERT INTO file_shares (
    file_id,
    share_token,
    password_hash,
    expires_at,
    max_downloads
  ) VALUES (
    p_file_id,
    v_share_token,
    v_password_hash,
    p_expires_at,
    p_max_downloads
  ) RETURNING 
    file_shares.id,
    file_shares.share_token,
    file_shares.password_hash,
    file_shares.expires_at,
    file_shares.max_downloads,
    file_shares.download_count,
    file_shares.is_active,
    file_shares.created_at
  INTO 
    id,
    share_token,
    password_hash,
    expires_at,
    max_downloads,
    download_count,
    is_active,
    created_at;
    
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql;

-- Create function to get share by token
CREATE OR REPLACE FUNCTION get_share_by_token(p_token TEXT)
RETURNS TABLE(
  share_id UUID,
  file_id UUID,
  file_name TEXT,
  file_size BIGINT,
  file_type TEXT,
  file_url TEXT,
  share_token TEXT,
  has_password BOOLEAN,
  expires_at TIMESTAMP WITH TIME ZONE,
  max_downloads INTEGER,
  download_count INTEGER,
  is_active BOOLEAN,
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
    fs.share_token,
    (fs.password_hash IS NOT NULL) as has_password,
    fs.expires_at,
    fs.max_downloads,
    fs.download_count,
    fs.is_active,
    fs.created_at
  FROM file_shares fs
  JOIN files f ON fs.file_id = f.id
  WHERE fs.share_token = p_token
    AND fs.is_active = true
    AND (fs.expires_at IS NULL OR fs.expires_at > NOW())
    AND (fs.max_downloads IS NULL OR fs.download_count < fs.max_downloads);
END;
$$ LANGUAGE plpgsql;

-- Create function to record share access
CREATE OR REPLACE FUNCTION record_share_access(
  p_share_id UUID,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- Log the access
  INSERT INTO share_access_log (share_id, ip_address, user_agent)
  VALUES (p_share_id, p_ip_address, p_user_agent);
  
  -- Increment download count
  UPDATE file_shares 
  SET download_count = download_count + 1
  WHERE id = p_share_id;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on tables
ALTER TABLE file_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_access_log ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for file_shares (using uploaded_by instead of user_id)
CREATE POLICY "Users can view their own file shares" ON file_shares
  FOR SELECT USING (
    file_id IN (
      SELECT id FROM files WHERE uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Users can create file shares" ON file_shares
  FOR INSERT WITH CHECK (
    file_id IN (
      SELECT id FROM files WHERE uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Users can update their own file shares" ON file_shares
  FOR UPDATE USING (
    file_id IN (
      SELECT id FROM files WHERE uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own file shares" ON file_shares
  FOR DELETE USING (
    file_id IN (
      SELECT id FROM files WHERE uploaded_by = auth.uid()
    )
  );

-- Create RLS policies for share_access_log
CREATE POLICY "Users can view access logs for their shares" ON share_access_log
  FOR SELECT USING (
    share_id IN (
      SELECT fs.id FROM file_shares fs
      JOIN files f ON fs.file_id = f.id
      WHERE f.uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Anyone can insert access logs" ON share_access_log
  FOR INSERT WITH CHECK (true);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON file_shares TO authenticated;
GRANT SELECT, INSERT ON share_access_log TO anon, authenticated;
GRANT EXECUTE ON FUNCTION create_file_share TO authenticated;
GRANT EXECUTE ON FUNCTION get_share_by_token TO anon, authenticated;
GRANT EXECUTE ON FUNCTION record_share_access TO anon, authenticated;
