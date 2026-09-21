import { redirect } from "next/navigation";
import { getRestaurantSettings } from "@/data/restaurant-settings";

export default async function Home() {
  const settings = await getRestaurantSettings();
  redirect(`/${settings.defaultLocale}`);
}
