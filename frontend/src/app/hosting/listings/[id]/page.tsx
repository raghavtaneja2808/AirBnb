import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Editor } from "@/components/host/editor";

export const metadata: Metadata = { title: "Listing editor | Stays" };

type Props = { params: Promise<{ id: string }> };

/** [id] in the folder name is the home's id in the URL: /hosting/listings/5314842555783340 */
export default async function EditorPage({ params }: Props) {
  const { id } = await params;
  return (
    <NeedsLogin>
      <Editor id={id} />
    </NeedsLogin>
  );
}
