import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getChefReputation } from "@/lib/db-marketplace";

export async function ChefReputationPanel({ userId }: { userId: string }) {
  const reputation = await getChefReputation(userId);

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">
          Chef Reputation
        </h2>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric label="Overall chef score" value={reputation.overallChefScore} />
          <Metric label="Average dish score" value={reputation.averageDishScore} />
          <Metric
            decimals={0}
            label="Completed chef events"
            value={reputation.completedChefEvents}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {reputation.topDishes.map((dish) => (
            <Badge className="bg-white" key={dish.name}>
              {dish.name}
            </Badge>
          ))}
        </div>
        {reputation.comments.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-stone-950">
              Anonymous guest comments
            </p>
            {reputation.comments.slice(0, 3).map((comment, index) => (
              <p
                className="rounded-md bg-stone-50 p-3 text-sm leading-6 text-stone-700"
                key={`${comment}-${index}`}
              >
                {comment}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-600">
            Anonymous guest comments from chefed events will appear here.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function Metric({
  decimals = 1,
  label,
  value,
}: {
  decimals?: number;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-md border border-stone-200 p-3 text-sm">
      <p className="text-stone-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-stone-950">
        {value ? value.toFixed(decimals) : "—"}
      </p>
    </div>
  );
}
