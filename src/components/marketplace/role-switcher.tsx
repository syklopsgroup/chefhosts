import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const roleModes = [
  {
    role: "HOST",
    title: "Create private dining opportunities",
    description:
      "Every registered account can host events, invite guests, and manage event reputation.",
  },
  {
    role: "CHEF",
    title: "Cook and build reputation",
    description:
      "Enable Chef when you want to apply to host-created events or run chef-hosted dining.",
  },
  {
    role: "ATTENDING",
    title: "Attend through invitations",
    description:
      "Guest participation is event attendance, not an account role. Ratings stay anonymous.",
  },
];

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
