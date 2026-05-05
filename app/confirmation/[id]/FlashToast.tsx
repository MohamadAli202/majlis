"use client";

import { useEffect, useRef } from "react";
import { useToast } from "@/components/Toast";

export default function FlashToast({ message }: { message: string }) {
  const { show } = useToast();
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    show(message, "success");
  }, [message, show]);
  return null;
}
