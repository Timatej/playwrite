// All comments should be in English.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(_: Request, { params }: { params: { roomId: string } }) {
  const width = 1200;
  const height = 630;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b79db',
          color: 'white',
          fontSize: 48,
          fontWeight: 700,
        },
        children: `Комната ${params.roomId}`,
      },
    },
    { width, height, fonts: [] },
  );

  const png = new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
  return new NextResponse(png, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300' },
  });
}

