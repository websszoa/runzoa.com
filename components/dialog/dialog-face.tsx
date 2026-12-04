"use client";

import Image from "next/image";
import { useState } from "react";
import { getRandomFace } from "@/lib/face";

/** 팝업 위쪽의 동그란 얼굴 그림 (dialog-layout.tsx에서 사용). 창을 열 때마다 다른 얼굴이 나와요. */
export function DialogFace() {
  const [face] = useState(getRandomFace);
  return (
    <div className="mx-auto flex size-18 items-center justify-center rounded-full border-4 border-white bg-brand text-brand-foreground overflow-hidden ring-3 ring-brand/20">
      <Image
        src={face}
        alt=""
        width={56}
        height={56}
        unoptimized
        className="size-full object-cover"
      />
    </div>
  );
}
