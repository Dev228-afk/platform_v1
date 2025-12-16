import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Wifi, WifiOff, Share2, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Camera {
  id: string;
  name: string;
  location: string;
  zone: string;
  status: "active" | "offline";
  addedOn: string;
  streamUrl: string;
}

export default function Cameras() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCamera, setNewCamera] = useState({ name: "", location: "", zone: "home", streamUrl: "" });

  const { data, isLoading, isError } = useQuery<Camera[]>({
    queryKey: ["/cameras"],
    queryFn: () => apiFetch<Camera[]>("/cameras"),
  });

  const addCameraMutation = useMutation({
    mutationFn: () =>
      apiFetch<Camera>("/cameras", {
        method: "POST",
        body: JSON.stringify({
          name: newCamera.name,
          location: newCamera.location,
          zone: newCamera.zone,
          streamUrl: newCamera.streamUrl,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/cameras"] });
      setNewCamera({ name: "", location: "", zone: "home", streamUrl: "" });
      setIsDialogOpen(false);
    },
  });

  const deleteCameraMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/cameras/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/cameras"] }),
  });

  const handleAddCamera = () => {
    addCameraMutation.mutate();
  };

  const handleTestConnection = () => {
    console.log("Testing connection to:", newCamera.streamUrl);
  };

  const handleDelete = (id: string) => {
    deleteCameraMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Card className="p-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading cameras…
        </Card>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Card className="p-6 text-sm text-red-600">Failed to load cameras.</Card>
      </div>
    );
  }

  const cameras = data;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Camera Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-camera">
              <Plus className="w-4 h-4 mr-2" />
              Add Camera
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Camera</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="camera-name">Camera Name</Label>
                <Input
                  id="camera-name"
                  placeholder="e.g., FrontDoorCam"
                  value={newCamera.name}
                  onChange={(e) => setNewCamera({ ...newCamera, name: e.target.value })}
                  data-testid="input-camera-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stream-url">Stream URL</Label>
                <Input
                  id="stream-url"
                  placeholder="rtsp://camera.local/stream"
                  value={newCamera.streamUrl}
                  onChange={(e) => setNewCamera({ ...newCamera, streamUrl: e.target.value })}
                  data-testid="input-stream-url"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Entrance, Backyard"
                  value={newCamera.location}
                  onChange={(e) => setNewCamera({ ...newCamera, location: e.target.value })}
                  data-testid="input-location"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zone">Zone</Label>
                <Select value={newCamera.zone} onValueChange={(value) => setNewCamera({ ...newCamera, zone: value })}>
                  <SelectTrigger id="zone" data-testid="select-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">Home (Private)</SelectItem>
                    <SelectItem value="street">Street (Shared)</SelectItem>
                    <SelectItem value="shared">Shared (Community)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleTestConnection} data-testid="button-test-connection">
                Test Connection
              </Button>
              <Button
                onClick={handleAddCamera}
                data-testid="button-save-camera"
                disabled={addCameraMutation.isPending}
              >
                {addCameraMutation.isPending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Camera Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Added On</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cameras.map((camera) => (
              <TableRow key={camera.id}>
                <TableCell className="font-medium" data-testid={`text-camera-${camera.id}`}>{camera.name}</TableCell>
                <TableCell>{camera.location}</TableCell>
                <TableCell>
                  <Badge variant={camera.zone === "Home" ? "secondary" : "default"}>{camera.zone}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {camera.status === "active" ? (
                      <>
                        <Wifi className="w-4 h-4 text-green-600" />
                        <span className="text-green-600">Active</span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="w-4 h-4 text-red-600" />
                        <span className="text-red-600">Offline</span>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell>{new Date(camera.addedOn).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" data-testid={`button-share-${camera.id}`}>
                      <Share2 className="w-3 h-3 mr-1" />
                      Share
                    </Button>
                    <Button size="icon" variant="ghost" data-testid={`button-edit-${camera.id}`}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      onClick={() => handleDelete(camera.id)}
                      disabled={deleteCameraMutation.isPending}
                      data-testid={`button-delete-${camera.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
