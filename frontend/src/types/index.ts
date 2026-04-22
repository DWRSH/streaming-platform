export interface User {
  id: string;
  email: string;
  username: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  is_verified: boolean;
  created_at: string;
}

export interface Video {
  id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  duration?: number;
  views: number;
  likes: number;
  dislikes?: number;
  visibility: string;
  status: string;
  tags?: string[];
  category?: string;
  created_at: string;
  uploader_id: string;
  hls_url?: string;
  url_360p?: string;
  url_720p?: string;
  url_1080p?: string;
}

export interface Channel {
  id: string;
  name: string;
  handle: string;
  description?: string;
  banner_url?: string;
  avatar_url?: string;
  subscriber_count: number;
  video_count: number;
  is_verified: boolean;
  created_at: string;
  owner_id: string;
}
