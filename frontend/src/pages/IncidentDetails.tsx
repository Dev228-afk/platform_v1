import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Download, CheckCircle, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

type IncidentDetail = {
  id: number;
  type: string;
  location: string;
  entity: string;
  confidence: number;
  timestamp: string;
  zone: string;
  entityMatchSuggestion: string | null;
  entityMatchConfidence: number | null;
  snapshotUrl: string;
  timeline: Array<{ time: string; event: string }>;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
};

export default function IncidentDetails() {
  const { id } = useParams();
  const incidentId = id ?? "203";
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery<IncidentDetail>({
    queryKey: ["/incidents", incidentId],
    queryFn: () => apiFetch<IncidentDetail>(`/incidents/${incidentId}`),
  });

  const acknowledgeMutation = useMutation({
    mutationFn: () => apiFetch<{ acknowledgedAt: string }>(`/incidents/${incidentId}/ack`, { method: "POST" }),
    onSuccess: (result) => {
      queryClient.setQueryData<IncidentDetail>(["/incidents", incidentId], (current) =>
        current ? { ...current, acknowledgedAt: result.acknowledgedAt } : current,
      );
    },
  });

  const incident = data;

  const formattedTimeline = useMemo(() => {
    if (!incident) return [] as Array<{ time: string; event: string }>;
    return incident.timeline.map((item) => ({
      time: new Date(item.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      event: item.event,
    }));
  }, [incident]);

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto flex items-center justify-center">
        <Card className="p-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading incident details…
        </Card>
      </div>
    );
  }

  if (isError || !incident) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Card className="p-6 text-sm text-red-600">Incident not found.</Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-incident-title">
          Incident #{incident.id} — {incident.type} Detected
        </h1>
        <p className="text-muted-foreground mt-1">{new Date(incident.timestamp).toLocaleString()}</p>
        {incident.acknowledgedAt && (
          <Badge variant="secondary" className="mt-2">Acknowledged at {new Date(incident.acknowledgedAt).toLocaleTimeString()}</Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Video Snapshot</h2>
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden mb-4">
            <img src={incident.snapshotUrl} alt="Incident snapshot" className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Button size="icon" variant="secondary" className="w-16 h-16 rounded-full" data-testid="button-play-video">
                <Play className="w-8 h-8" />
              </Button>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" data-testid="button-rewind">
              ⏪ Rewind 10s
            </Button>
            <Button variant="outline" size="sm" className="flex-1" data-testid="button-forward">
              Fast Forward 10s ⏩
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Incident Information</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium" data-testid="text-incident-type">{incident.type}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Location</span>
              <span className="font-medium" data-testid="text-incident-location">{incident.location}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Confidence</span>
              <span className="font-medium" data-testid="text-incident-confidence">{incident.confidence}%</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Entity</span>
              <span className="font-medium">{incident.entity}</span>
            </div>
            {incident.entityMatchSuggestion && (
              <div className="py-2 border-b">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Suggested Match</span>
                  <span className="text-sm text-muted-foreground">{incident.entityMatchConfidence}% confidence</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    Confirm: {incident.entityMatchSuggestion}
                  </Button>
                  <Button size="sm" variant="ghost" className="flex-1">
                    Dismiss
                  </Button>
                </div>
              </div>
            )}
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Detected At</span>
              <span className="font-medium">{incident.timestamp}</span>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={() => acknowledgeMutation.mutate()}
              className="flex-1"
              data-testid="button-acknowledge"
              disabled={acknowledgeMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {acknowledgeMutation.isPending ? "Acknowledging…" : incident.acknowledgedAt ? "Acknowledge Again" : "Acknowledge"}
            </Button>
            <Button
              onClick={() => console.log("Exporting report")}
              variant="outline"
              className="flex-1"
              data-testid="button-export"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Event Timeline</h2>
        <div className="space-y-3">
          {formattedTimeline.map((item, idx) => (
            <div key={`${item.event}-${idx}`} className="flex gap-4 items-start">
              <div className="text-sm text-muted-foreground w-24 shrink-0">{item.time}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <p className="text-sm">{item.event}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
