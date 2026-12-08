import type { APIRoute } from 'astro';
import { getLessons } from '../utils/lessons';
import { units } from '../data/units';
import { simulations } from '../data/simulations';
import { url } from '../utils/paths';

export const GET: APIRoute = async () => {
  const lessons = await getLessons();
  const items = [
    ...units.map((u) => ({
      kind: 'Ünite',
      icon: u.icon,
      title: u.title,
      desc: u.description,
      href: url(`/konular/${u.slug}/`),
    })),
    ...lessons.map((l) => ({
      kind: 'Ders',
      icon: '📖',
      title: l.data.title,
      desc: l.data.description,
      href: url(`/ders/${l.id}/`),
    })),
    ...simulations.map((s) => ({
      kind: 'Simülasyon',
      icon: s.icon,
      title: s.title,
      desc: s.summary,
      href: url(`/ders/${s.lessonId}/`),
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
