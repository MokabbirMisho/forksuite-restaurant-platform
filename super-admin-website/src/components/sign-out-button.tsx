"use client";
import { useRouter } from "next/navigation";
export function SignOutButton(){const router=useRouter();return <button className="profile" onClick={async()=>{await fetch("/api/v1/platform/auth/logout",{method:"POST",credentials:"include"});router.replace("/login");router.refresh();}}>Sign out</button>}
