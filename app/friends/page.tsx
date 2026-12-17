"use client";

import FriendsView from "@/components/friends/friends-view";
import { useFriendsPage } from "@/hooks/friends/use-friends-page";

export default function FriendsPage() {
  const state = useFriendsPage();

  return <FriendsView {...state} />;
}
