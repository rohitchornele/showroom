import { notFound } from "next/navigation";
import { pieces } from "../../../../showroom/collection";
import { Piece } from "../../Store";
export function generateStaticParams() {
  return pieces.map((p) => ({ shade: p.shade.toLowerCase() }));
}
type Props = { params: Promise<{ shade: string }> };
async function lookup({ params }: Props) {
  const { shade } = await params;
  const i = pieces.findIndex((p) => p.shade.toLowerCase() === shade);
  if (i < 0) notFound();
  return i;
}
export async function generateMetadata(props: Props) {
  const piece = pieces[await lookup(props)];
  return { title: piece.name + " · " + piece.shade + " | VORÉN" };
}
export default async function ProductPage(props: Props) {
  const i = await lookup(props);
  return <Piece key={i} i={i} />;
}
