import type { Story, StoryNavRef, VisitorSuggestion } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchStories(params?: { theme?: string; q?: string }): Promise<Story[]> {
  const sp = new URLSearchParams();
  if (params?.theme && params.theme !== 'all') sp.set('theme', params.theme);
  if (params?.q && params.q.trim()) sp.set('q', params.q.trim());
  const qs = sp.toString();
  const data = await request<{ stories: Story[] }>(`/api/stories${qs ? `?${qs}` : ''}`);
  return data.stories;
}

export async function fetchStoryBySlug(slug: string): Promise<{
  story: Story;
  prevStory: StoryNavRef | null;
  nextStory: StoryNavRef | null;
}> {
  return request(`/api/stories/${encodeURIComponent(slug)}`);
}

export async function checkAdminAuth(): Promise<boolean> {
  const data = await request<{ authenticated: boolean }>('/api/auth/me');
  return data.authenticated;
}

export async function loginAdmin(password: string): Promise<boolean> {
  const data = await request<{ authenticated: boolean }>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return data.authenticated;
}

export async function logoutAdmin(): Promise<void> {
  await request('/api/auth/logout', { method: 'POST' });
}

export async function fetchAdminStories(): Promise<Story[]> {
  const data = await request<{ stories: Story[] }>('/api/admin/stories');
  return data.stories;
}

export async function createStory(payload: Partial<Story>): Promise<Story> {
  const data = await request<{ story: Story }>('/api/stories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return data.story;
}

export async function updateStory(id: string, payload: Partial<Story>): Promise<Story> {
  const data = await request<{ story: Story }>(`/api/stories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return data.story;
}

export async function deleteStory(id: string): Promise<void> {
  await request(`/api/stories/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function uploadProfileImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to upload image.');
  }
  return data.url as string;
}

export async function submitVisitorSuggestion(payload: {
  type: 'creator' | 'question';
  creatorName: string;
  creatorContact: string;
  theme: string;
  reason: string;
  questions: string[];
  submittedBy: string;
}): Promise<{ submitted: boolean; id: string }> {
  return request('/api/suggestions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminSuggestions(): Promise<VisitorSuggestion[]> {
  const data = await request<{ suggestions: VisitorSuggestion[] }>('/api/admin/suggestions');
  return data.suggestions;
}

export async function updateSuggestionStatus(
  id: string,
  status: 'new' | 'reviewed'
): Promise<VisitorSuggestion> {
  const data = await request<{ suggestion: VisitorSuggestion }>(
    `/api/admin/suggestions/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }
  );
  return data.suggestion;
}

export async function deleteSuggestion(id: string): Promise<void> {
  await request(`/api/admin/suggestions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}


