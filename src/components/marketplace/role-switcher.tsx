import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { roleModes } from "@/lib/mock-data";

export function RoleSwitcher() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {roleModes.map((mode) => (
        <Card key={mode.role}>
          <CardHeader>
            <Badge>{mode.role}</Badge>
          </CardHeader>
          <CardContent>
            <h3 className="text-lg font-semibold text-stone-950">
              {mode.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              {mode.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
