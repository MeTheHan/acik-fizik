import { getCollection, type CollectionEntry } from 'astro:content';
import { units } from '../data/units';

export type Lesson = CollectionEntry<'lessons'>;

export async function getLessons(): Promise<Lesson[]> {
  const all = await getCollection('lessons');
  const unitOrder = (u: string) => units.findIndex((x) => x.slug === u);
  return all.sort((a, b) => unitOrder(a.data.unit) - unitOrder(b.data.unit) || a.data.order - b.data.order);
}

export async function getLessonsByUnit(unit: string) {
  return (await getLessons()).filter((l) => l.data.unit === unit);
}
