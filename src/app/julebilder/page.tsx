import Karusell, { Slide } from './Karusell';

export const revalidate = 900; // Henter ferske bilder maks hvert 15. minutt

async function getSlides(): Promise<Slide[]> {
  const token = process.env.MONDAY_API_KEY;
  const boardId = process.env.MONDAY_JULEBILDER_BOARD_ID || '18444752261';

  if (!token) return [];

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
      next: { revalidate: 900 },
    });

    const json = await res.json();
    const items = json?.data?.boards?.[0]?.items_page?.items || [];

    return items
      .filter((item: any) => {
        const statusCol = item.column_values.find(
          (c: any) => c.column?.title?.toLowerCase().includes('status')
        );
        const hasImage =
          item.assets && item.assets.some((asset: any) => asset.public_url);
        return (
          hasImage &&
          (statusCol?.text === 'Godkjent' ||
            statusCol?.text === 'Lagt inn på skjerm')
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

        return item.assets
          .filter((asset: any) => asset.public_url)
          .map((asset: any, idx: number) => ({
            id: `${item.id}-${idx}`,
            tittel: item.name,
            navn: navn || 'Innsender',
            sted,
            bildetekst: merknad || item.name,
            imageUrl: asset.public_url,
          }));
      });
  } catch (err) {
    console.error('Feil mot monday API:', err);
    return [];
  }
}

export default async function JulebilderPage() {
  const slides = await getSlides();
  return <Karusell slides={slides} />;
}