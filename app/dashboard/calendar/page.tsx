import { redirect } from "next/navigation";
import { getCurrentUser } from "@/src/lib/get-current-user";
import { CalendarShell } from "@/src/calendar/components/CalendarShell";

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <CalendarShell />;
}
