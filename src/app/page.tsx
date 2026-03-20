"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Login from "./login/page";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      router.replace("/dashboard");
    } else {
      router.push('/login')
    }
  }, [router]);

  return (
    <Login />
  )
}
