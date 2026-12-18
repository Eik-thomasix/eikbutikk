import { NextResponse } from 'next/server';

export const revalidate = 1800; // Cacher svaret fra monday i 30 minutter (1800 sekunder)

export async function GET() {
  const token = process.env.MONDAY_API_KEY;
  const boardId = process.env.MONDAY_JULEBILDER_BOARD_ID || '18444752261';

  if (!token) {
    return NextResponse.json({ error: 'Mangler MONDAY_API_KEY' }, { status: 500 });
  }

  const query = `
    query ($boardId: [ID!]) {
      boards(ids: $boardId) {
        items_page(limit: 100) {
          items {
            id
            name
            assets {
              public_url
              name
            }
            column_values {
              id
              text
              column {
                title
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://api.monday.com/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
        'API-Version': '2024-10',
      },
      body: JSON.stringify({
        query,
        variables: { boardId: [boardId] },
      }),
      next: { revalidate: 1800 }, // 30 minutter cache
    });

    const json = await res.json();
    const items = json?.data?.boards?.[0]?.items_page?.items || [];

    const slides = items
      .filter((item: any) => {
        const statusCol = item.column_values.find(
          (c: any) => c.column?.title?.toLowerCase().includes('status')
        );
        const hasImage = item.assets && item.assets.some((asset: any) => asset.public_url);
        return (
          hasImage &&
          (statusCol?.text === 'Godkjent' || statusCol?.text === 'Lagt inn på skjerm')
        );
      })
      .flatMap((item: any) => {
        const getByTitle = (keyword: string) =>
          item.column_values.find((c: any) =>
            c.column?.title?.toLowerCase().includes(keyword.toLowerCase())
          )?.text || '';

        const navn = getByTitle('navn');
        const sted = getByTitle('sted');
        const merknad = getByTitle('merknad') || getByTitle('bildetekst');

        // Lager en egen slide for hvert bilde som er lastet opp i samme rad
        return item.assets
          .filter((asset: any) => asset.public_url)
          .map((asset: any, idx: number) => ({
            id: `${item.id}-${idx}`,
            tittel: item.name, // F.eks. "Fendt i vakkert morgenlys"
            navn: navn || 'Innsender',
            sted,
            bildetekst: merknad || item.name, // Bruker tittel hvis merknad er tom
            imageUrl: asset.public_url,
          }));
      });

    return NextResponse.json({ slides });
  } catch (err) {
    console.error('Feil mot monday API:', err);
    return NextResponse.json({ error: 'Kunne ikke hente bilder' }, { status: 500 });
  }
}