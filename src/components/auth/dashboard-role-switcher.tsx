"use client";

import { useState } from "react";
import type { Role } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const roleCopy: Record<Role, string> = {
  ADMIN: "Review marketplace health and moderation queues.",
  CHEF: "Browse open events and manage booked menus.",
  HOST: "Create private dining opportunities and manage deals.",
};

export function DashboardRoleSwitcher({ roles }: { roles: Role[] }) {
  const [activeRole, setActiveRole] = useState<Role>(roles[0] ?? "HOST");

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-stone-950">
              Active role
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Switch between formal account roles. Guest attendance is tracked
              through event invitations.
            </p>
          </div>
          <Badge>{activeRole}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {roles.map((role) => (
            <Button
              key={role}
              onClick={() => setActiveRole(role)}
              type="button"
              variant={activeRole === role ? "default" : "outline"}
            >
              {role}
            </Button>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-stone-600">
          {roleCopy[activeRole]}
        </p>
        <div className="mt-4 rounded-md border border-stone-200 bg-stone-50 p-3 text-sm text-stone-700">
          <p className="font-medium text-stone-950">Attending Events</p>
          <p className="mt-1">
            Events I&apos;m Attending and Guest Invitations are managed through
            invite and attendance records, not a Guest account role.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
