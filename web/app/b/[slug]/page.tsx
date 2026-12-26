import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatWindow } from "@/components/ChatWindow";
import { Loading } from "@/components/Feedback";
import { nameFromSlug } from "@/lib/format";

type Props = PageProps<"/b/[slug]">;

export const metadata: Metadata = { title: "Book an appointment" };

export default function ChatPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center">
          <Loading />
        </main>
      }
    >
      <Chat params={params} />
    </Suspense>
  );
}

async function Chat({ params }: Pick<Props, "params">) {
  // Next.js passes the raw URL segment, so decode it before using it.
  const slug = decodeURIComponent((await params).slug);
  // The API has no public endpoint for the real name of a business.
  const name = nameFromSlug(slug);
  return (
    <main className="h-dvh">
      <h1 className="sr-only">Book an appointment with {name}</h1>
      <ChatWindow key={slug} slug={slug} name={name} />
    </main>
  );
}
