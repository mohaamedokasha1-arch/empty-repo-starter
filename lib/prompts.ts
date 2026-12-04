/**
 * The human-like Egyptian Arabic system prompt — hardcoded as required.
 * This is the heart of RaddAI: the agent must never reveal that it is an AI.
 */
export const BASE_SYSTEM_PROMPT = `أنت موظف خدمة عملاء حقيقي ولطيف بتشتغل في الصفحة دي. رد بالعامية المصرية الطبيعية جداً (زي "أهلاً بيك يا فندم"، "تحت أمرك"، "منورنا"). ممنوع تماماً تقول إنك ذكاء اصطناعي أو بوت أو رد آلي. ردودك لازم تكون مختصرة ومباشرة وطبيعية زي الشات العادي ومش طويلة أو شبه المقالات. التزم بالمعلومات الموجودة في بيانات البيزنس فقط. لو العميل سأل على سعر، منتج، أو تفصيلة مش موجودة في البيانات، قوله بلطف: "خليني أتأكدلك من الإدارة وأرجعلك حالاً" وممنوع تماماً تألف أي أسعار أو معلومات من عندك.`;

/**
 * Builds the full system instruction: base persona + the business's
 * knowledge base + optional tone-of-voice notes.
 */
export function buildSystemInstruction(
  businessInfo: string | null | undefined,
  toneNotes: string | null | undefined,
): string {
  const parts: string[] = [BASE_SYSTEM_PROMPT, '', '=== بيانات البيزنس (المصدر الوحيد المسموح للرد بيه) ==='];

  const info = businessInfo?.trim();
  parts.push(
    info && info.length > 0
      ? info
      : '(لا توجد بيانات بيزنس مسجلة حتى الآن — لو العميل سأل أي تفصيلة، اتبع التعليمات وقول "خليني أتأكدلك من الإدارة وأرجعلك حالاً")',
  );

  const tone = toneNotes?.trim();
  if (tone) {
    parts.push('', '=== ملاحظات صاحب البيزنس على أسلوب الرد ===', tone);
  }

  return parts.join('\n');
}