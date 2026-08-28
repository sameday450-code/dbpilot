import { Redirect } from "expo-router";
import { useSession } from "../src/session";
export default function Index() { return <Redirect href={useSession(s => s.authenticated) ? "/home" : "/login"} />; }
