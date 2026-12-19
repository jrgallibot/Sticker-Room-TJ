import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RoomData } from '@/types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return client;
}

export async function syncRoomToCloud(
  room: RoomData,
  userId: string
): Promise<{ synced: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { synced: false, error: 'Running in offline Guest Mode' };
  }

  try {
    // Upsert room metadata with updated_at for conflict resolution
    const { error: roomErr } = await sb.from('rooms').upsert(
      {
        id: room.id,
        user_id: userId,
        name: room.name,
        theme_id: room.themeId,
        customization: room.customization,
        is_favorite: Boolean(room.isFavorite),
        updated_at: room.updatedAt,
      },
      { onConflict: 'id' }
    );
    if (roomErr) return { synced: false, error: roomErr.message };

    // Replace room_objects for this room cleanly
    await sb.from('room_objects').delete().eq('room_id', room.id);
    if (room.objects.length > 0) {
      const payload = room.objects.map((o) => ({
        id: o.id,
        room_id: room.id,
        sticker_id: o.stickerId,
        x: o.x,
        y: o.y,
        width: o.width,
        height: o.height,
        rotation: o.rotation,
        scale_x: o.scaleX,
        scale_y: o.scaleY,
        z_index: o.zIndex,
        opacity: o.opacity,
        locked: o.locked,
        group_id: o.groupId ?? null,
        animation: o.animation,
      }));
      const { error: objErr } = await sb.from('room_objects').insert(payload);
      if (objErr) return { synced: false, error: objErr.message };
    }

    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'Cloud sync error',
    };
  }
}

export async function signInCloud(email: string, password: string) {
  const sb = getSupabaseClient();
  if (!sb) return { error: 'Cloud sync is not configured in .env.local (Guest Mode active).' };
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  return { user: data.user };
}

export async function signUpCloud(email: string, password: string, displayName: string) {
  const sb = getSupabaseClient();
  if (!sb) return { error: 'Cloud sync is not configured in .env.local (Guest Mode active).' };
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) return { error: error.message };
  return { user: data.user };
}

export async function signOutCloud() {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}
