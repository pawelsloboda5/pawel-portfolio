import type { APIRoute, GetStaticPaths } from 'astro';
import { heroPlate, work } from '../../data/work';
import { sharePng } from '../../lib/shareImage';
import type { Plate } from '../../types/work';

interface Props {
  plate: Plate;
  footLeft: string;
}

export const getStaticPaths = (() => [
  { params: { slug: 'home' }, props: { plate: heroPlate, footLeft: 'AI systems engineer' } },
  ...work.map((item) => ({ params: { slug: item.slug }, props: { plate: item, footLeft: 'Pawel Sloboda' } }))
]) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(await sharePng(props.plate, props.footLeft, 'pawelbuilds.com'), {
    headers: { 'content-type': 'image/png' }
  });
