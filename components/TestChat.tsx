'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BeakerIcon, BoltIcon, SendIcon, TrashIcon } from './icons';

type ChatMsg = { role: 'customer' | 'agent'; content: string };

const GREETING: ChatMsg = {
  role: 'agent',
  content:
    'أهلاً بيك يا فندم 👋 اكتب هنا أي سؤال زي ما يكون عميل بيكلمك، وأنا هرد عليك بنفس الطريقة اللي هترد بيها على عملائك.',
};

/**
 * In-dashboard "Test Agent" chat box. Uses the exact same AI pipeline as
 * the live webhook (knowledge base + tone + last 6 messages of memory).
 */
export function TestChat({ hasKnowledge }: { hasKnowledge: boolean }) {
  const [messages, setMessages] = useState<ChatMsg[]>([GREETING]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, pending]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || pending) return;

    setInput('');
    setMessages((m) => [...m, { role: 'customer', content: text }]);
    setPending(true);

    try {
      const res = await fetch('/api/test-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: 'agent',
          content:
            data.reply ?? data.error ?? 'حصلت مشكلة مش متوقعة 😅 جرّب تاني.',
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: 'agent', content: 'معلش، في مشكلة في الاتصال. جرّب تاني بعد شوية.' },
      ]);
    } finally {
      setPending(false);
    }
  }

  async function clearChat() {
    setMessages([
      { role: 'agent', content: 'اتمسحت المحادثة التجريبية 🧹 ابدأ أي سؤال تاني وقت ما تحب.' },
    ]);
    try {
      await fetch('/api/test-chat', { method: 'DELETE' });
    } catch {
      // non-critical
    }
  }

  return (
    <section className="flex h-[620px] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <BeakerIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold">شات تجريبي — جرّب الـ Agent</h2>
            <p className="text-[11px] text-slate-400">
              نفس ذكاء البوت اللي هيرد على عملائك، بالبيانات المحفوظة
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={clearChat}
          title="مسح المحادثة التجريبية"
          className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-red-600 dark:border-slate-800 dark:hover:bg-slate-800 dark:hover:text-red-400"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </header>

      {!hasKnowledge && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] font-semibold leading-5 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          💡 نصيحة: احفظ بيانات البيزنس الأول عشان الـ Agent يرد بمعلومات صحيحة
          بدل "هرجعلك من الإدارة".
        </p>
      )}

      <div
        ref={scrollRef}
        className="scrollbar-thin flex-1 space-y-3 overflow-y-auto p-4"
      >
        {messages.map((m, i) => (
          <Bubble key={i} msg={m} />
        ))}
        {pending && <TypingIndicator />}
      </div>

      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب رسالة زي ما العميل هيبعتها…"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="submit"
          disabled={pending || !input.trim()}
          aria-label="إرسال"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendIcon className="h-4 w-4 -scale-x-100" />
        </button>
      </form>
    </section>
  );
}

function Bubble({ msg }: { msg: ChatMsg }) {
  if (msg.role === 'customer') {
    // Owner simulating the customer — right side (start) in RTL.
    return (
      <div className="flex justify-start">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-emerald-600 px-4 py-2.5 text-sm leading-7 text-white shadow-sm">
          {msg.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-end">
      <div className="flex max-w-[85%] items-start gap-2">
        <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm leading-7 text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
          {msg.content}
        </div>
        <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <BoltIcon className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-end">
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-100 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:120ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:240ms]" />
      </div>
    </div>
  );
}