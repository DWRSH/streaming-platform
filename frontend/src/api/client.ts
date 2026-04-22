import axios, { AxiosInstance, AxiosError } from 'axios';

// Docker setup ke liye localhost/api best hai
// @ts-ignore
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/api';

class ApiClient {
  // FIX: Changed from 'private' to 'public' so Profile.tsx can access apiClient.client directly if needed
  public client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
    });

    this.token = localStorage.getItem('access_token');
    if (this.token) this.setAuthToken(this.token);

    this.client.interceptors.response.use(
      (res) => res,
      (err: AxiosError) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('access_token');
          if (window.location.pathname !== '/login') window.location.href = '/login';
        }
        return Promise.reject(err);
      }
    );
  }

  setAuthToken(token: string) {
    this.token = token;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('access_token', token);
  }

  // --- Auth & User Endpoints ---
  async login(username: string, password: string) {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    const res = await this.client.post('/auth/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    if (res.data.access_token) this.setAuthToken(res.data.access_token);
    return res;
  }

  async register(email: string, username: string, password: string, fullName: string) {
    return this.client.post('/auth/register', { email, username, password, full_name: fullName });
  }

  async getMe() { 
    return this.client.get('/auth/me'); 
  }
  
  async logout() { 
    localStorage.removeItem('access_token'); 
    return this.client.post('/auth/logout'); 
  }

  // NEW: Profile Update 
  async updateProfile(data: { username: string; email: string; full_name?: string }) {
    return this.client.put('/auth/me', data);
  }

  // NEW: Avatar Upload
  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.client.post('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  // --- Video Endpoints ---
  async getVideos(skip = 0, limit = 20) { 
    return this.client.get('/videos', { params: { skip, limit } }); 
  }

  async getVideo(id: string) { 
    return this.client.get(`/videos/${id}`); 
  }

  // NEW: Delete Video
  async deleteVideo(videoId: string) {
    return this.client.delete(`/videos/${videoId}`);
  }

  async uploadVideo(title: string, description: string, file: File) {
    // 1. Metadata creation
    const videoRes = await this.client.post('/videos', { 
      title, 
      description, 
      visibility: 'public', 
      category: 'General',
      tags: []
    });

    const videoId = videoRes.data.id;

    // 2. Binary upload
    const formData = new FormData();
    formData.append('file', file);
    return await this.client.post(`/videos/${videoId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
}

export const apiClient = new ApiClient();