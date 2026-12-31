import type { APIRoute, GetStaticPaths } from 'astro';
import { profile } from '../../data/profile';
import { work } from '../../data/work';
import { sharePng } from '../../lib/shareImage';

interface Props {
  heading: string;
  footLeft: string;
}

export const getStaticPaths = (() => [
  { params: { slug: 'home' }, props: { heading: profile.hero.tagline, footLeft: profile.name } },
  ...work.map((item) => ({ params: { slug: item.slug }, props: { heading: item.question, footLeft: item.title } }))
]) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(await sharePng(props.heading, props.footLeft, 'pawelbuilds.com'), {
    headers: { 'content-type': 'image/png' }
  });
