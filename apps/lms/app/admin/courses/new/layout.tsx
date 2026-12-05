import { Metadata } from "next"
import { generatePageMetadata } from "@/lib/metadata"

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata("Book")
}

export default function NewCourseLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
