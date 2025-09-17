import { useState, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Camera, Upload, User, Crown, Edit, Zap, Shield, Eye } from 'lucide-react';
import { SimpleUser } from '@/hooks/useSimpleAuth';
import { supabase, supabaseHelpers } from '@/lib/supabase';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ProfilePictureProps {
  user: SimpleUser;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showUpload?: boolean;
  showSlogan?: boolean;
  onImageUpdate?: (imageUrl: string) => void;
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-24 w-24',
  xl: 'h-32 w-32'
};

const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-6 w-6',
  xl: 'h-8 w-8'
};

// Witty slogans for different roles
const roleSlogans = {
  admin: [
    "🎯 The Data Overlord",
    "👑 Master of All Things Digital",
    "🚀 Chief Information Wizard",
    "⚡ The System Whisperer",
    "🎪 Digital Circus Ringmaster",
    "🧙‍♂️ Code Conjurer Supreme",
    "🎭 The Data Puppet Master"
  ],
  editor: [
    "✏️ Content Craftsperson",
    "📝 The Word Wrangler", 
    "🎨 Digital Architect",
    "⚡ Information Sculptor",
    "🔧 Data Mechanic",
    "🎯 Precision Editor",
    "🌟 Content Alchemist"
  ],
  viewer: [
    "👀 Professional Observer",
    "🔍 Data Detective",
    "📊 Information Explorer",
    "🎭 Silent Guardian",
    "🌙 Digital Nightwatch",
    "🎪 Audience of One",
    "🕵️ Secret Agent Viewer"
  ],
  custom: [
    "🎨 Unique Snowflake",
    "🦄 One of a Kind",
    "🌈 Special Edition User",
    "⭐ Customized Excellence",
    "🎪 The Wild Card",
    "🎭 Plot Twist Character",
    "🚀 Rule Breaker"
  ]
};

const roleIcons = {
  admin: Crown,
  editor: Edit,
  viewer: Eye,
  custom: Zap
};

const roleColors = {
  admin: 'bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border-red-200',
  editor: 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 border-blue-200',
  viewer: 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border-green-200',
  custom: 'bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 border-purple-200'
};

export default function ProfilePicture({ 
  user, 
  size = 'md', 
  showUpload = false, 
  showSlogan = false,
  onImageUpdate 
}: ProfilePictureProps) {
  const [uploading, setUploading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getRoleSlogan = (role: string) => {
    const slogans = roleSlogans[role as keyof typeof roleSlogans] || roleSlogans.custom;
    return slogans[Math.floor(Math.random() * slogans.length)];
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('files')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('files')
        .getPublicUrl(filePath);

      // Update user profile with image URL
      await supabaseHelpers.updateUserProfile(user.id, {
        avatar_url: publicUrl
      });

      setProfileImage(publicUrl);
      onImageUpdate?.(publicUrl);
      toast.success('Profile picture updated!');

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const RoleIcon = roleIcons[user.role as keyof typeof roleIcons] || Shield;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative group">
        <Avatar className={cn(sizeClasses[size], 'ring-2 ring-gray-200 transition-all duration-200')}>
          <AvatarImage 
            src={profileImage || user.avatar_url} 
            alt={user.full_name || user.email}
            className="object-cover"
          />
          <AvatarFallback className="bg-gradient-to-br from-blue-100 to-purple-100 text-blue-600 font-semibold">
            {user.full_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {showUpload && (
          <Button
            size="sm"
            variant="outline"
            className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0 bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
            ) : (
              <Camera className="h-3 w-3" />
            )}
          </Button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>

      {showSlogan && (
        <div className="text-center space-y-2">
          <Badge 
            variant="outline" 
            className={cn(
              'px-3 py-1 font-medium border transition-all duration-200 hover:shadow-md',
              roleColors[user.role as keyof typeof roleColors]
            )}
          >
            <RoleIcon className={cn('mr-1', iconSizes[size])} />
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </Badge>
          
          <p className="text-sm text-gray-600 font-medium italic max-w-48 mx-auto">
            {getRoleSlogan(user.role)}
          </p>
        </div>
      )}
    </div>
  );
}
