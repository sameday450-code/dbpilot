import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import "../global.css";
import { useSession } from "../src/session";
const client = new QueryClient();
export default function Layout() { const hydrate = useSession(s => s.hydrate); const [ready, setReady] = useState(false); useEffect(() => { hydrate().finally(() => setReady(true)); }, [hydrate]); if (!ready) return null; return <QueryClientProvider client={client}><Stack screenOptions={{ headerShown: false }} /></QueryClientProvider>; }
