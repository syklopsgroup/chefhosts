"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const qrCells = [
  0, 1, 2, 4, 5, 6, 8, 10, 12, 13, 16, 18, 20, 21, 22, 24, 26, 28, 30, 31, 34,
  36, 38, 40, 42, 43, 44, 46, 48,
];

export function RatingLinkCard({ eventId }: { eventId: string }) {
  const ratingPath = `/rate/${eventId}`;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-950">
            Guest rating link
          </h2>
          <Badge>No login</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <div className="grid aspect-square grid-cols-7 gap-1 rounded-md border border-stone-200 bg-white p-3">
          {Array.from({ length: 49 }).map((_, index) => (
            <span
              key={index}
              className={
                qrCells.includes(index)
                  ? "rounded-sm bg-stone-950"
                  : "rounded-sm bg-stone-100"
              }
            />
          ))}
        </div>
        <div>
          <p className="text-sm leading-6 text-stone-600">
            Mock QR-code style display for guests. In production this can become
            a real QR code printed on menu cards or sent after the event.
          </p>
          <p className="mt-3 break-all rounded-md bg-stone-50 p-3 font-mono text-xs text-stone-700">
            {ratingPath}
          </p>
          <Button asChild className="mt-4" variant="outline">
            <Link href={ratingPath}>Open rating page</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
