'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';

type ActionState = { ok: boolean; message?: string };

async function requireUser() {
  if (!hasSupabaseConfig()) redirect('/login');
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function translateDbError(message: string): string {
  if (message.includes('duplicate key') || message.includes('_key')) {
    return 'الـ ID ده مستخدم في حساب تاني على المنصة. جرّب ID تاني.';
  }
  return 'حصلت مشكلة أثناء الحفظ، جرّب تاني.';
}

/** Saves the Channels configuration (IDs + token + bot toggles). */
export async function saveChannelsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const facebookPageId = str(formData, 'facebook_page_id') || null;
  const instagramAccountId = str(formData, 'instagram_account_id') || null;

  if (!facebookPageId && !instagramAccountId) {
    return {
      ok: false,
      message: 'أضف على الأقل واحد من: Facebook Page ID أو Instagram Account ID.',
    };
  }

  const { data: existing } = await supabase
    .from('channels')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  // Keep the stored token if the owner left the field empty.
  const newToken = str(formData, 'page_access_token');
  const pageAccessToken = newToken || existing?.page_access_token || '';

  if (!pageAccessToken) {
    return {
      ok: false,
      message: 'محتاج Meta Page Access Token عشان البوت يقدر يقرأ ويبعت الرسائل.',
    };
  }

  const payload = {
    user_id: user.id,
    facebook_page_id: facebookPageId,
    instagram_account_id: instagramAccountId,
    page_access_token: pageAccessToken,
    fb_bot_enabled: formData.get('fb_bot_enabled') === 'on',
    ig_bot_enabled: formData.get('ig_bot_enabled') === 'on',
  };

  const { error } = existing
    ? await supabase.from('channels').update(payload).eq('id', existing.id)
    : await supabase.from('channels').insert(payload);

  if (error) {
    console.error('[actions] saveChannels failed:', error.message);
    return { ok: false, message: translateDbError(error.message) };
  }

  revalidatePath('/dashboard');
  return { ok: true, message: 'تم حفظ إعدادات القنوات بنجاح ✅' };
}

/** Saves the Business Knowledge Base (info + tone notes). */
export async function saveKnowledgeAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireUser();

  const businessInfo = str(formData, 'business_info') || null;
  const toneNotes = str(formData, 'tone_notes') || null;

  const { data: existing } = await supabase
    .from('channels')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  const { error } = existing
    ? await supabase
        .from('channels')
        .update({ business_info: businessInfo, tone_notes: toneNotes })
        .eq('id', existing.id)
    : await supabase.from('channels').insert({
        user_id: user.id,
        business_info: businessInfo,
        tone_notes: toneNotes,
      });

  if (error) {
    console.error('[actions] saveKnowledge failed:', error.message);
    return { ok: false, message: 'حصلت مشكلة أثناء الحفظ، جرّب تاني.' };
  }

  revalidatePath('/dashboard');
  return { ok: true, message: 'تم حفظ بيانات البيزنس بنجاح ✅' };
}