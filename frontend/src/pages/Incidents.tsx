import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Eye, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Incident {
  id: number;
  type: string;
  location: string;
  entity: string;
  confidence: number;
  timestamp: string;
  zone: string;
}

export default function Incidents() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterEntity, setFilterEntity] = useState("all");
  const [filterZone, setFilterZone] = useState("all");

  const filters = {
    type: filterType !== "all" ? filterType : undefined,
    zone: filterZone !== "all" ? filterZone : undefined,
    search: searchQuery.trim() ? searchQuery.trim() : undefined,
  } as const;

  const { data, isLoading, isError } = useQuery<Incident[]>({
    queryKey: ["/incidents", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.type) params.set("type", filters.type);
      if (filters.zone) params.set("zone", filters.zone);
      if (filters.search) params.set("search", filters.search);
      const path = params.toString() ? `/incidents?${params.toString()}` : "/incidents";
      return apiFetch<Incident[]>(path);
    },
  });

  const filteredIncidents = (data ?? []).filter((incident) => {
    const matchesSearch = 
      incident.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.entity.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || incident.type.toLowerCase() === filterType.toLowerCase();
    const matchesEntity = filterEntity === "all" || 
      (filterEntity === "known" && !incident.entity.includes("Unknown")) ||
      (filterEntity === "unknown" && incident.entity.includes("Unknown"));
    const matchesZone = filterZone === "all" || incident.zone.toLowerCase() === filterZone.toLowerCase();
    return matchesSearch && matchesType && matchesEntity && matchesZone;
  });

  const getEntityText = (entity: string) => {
    if (entity.includes("Unknown")) {
      return <span className="text-orange-600 font-medium">{entity}</span>;
    }
    return <span>{entity}</span>;
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Card className="p-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading incidents…
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Card className="p-6 text-sm text-red-600">Failed to load incidents. Please try again.</Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Incidents</h1>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search incidents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-incidents"
              />
            </div>
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="fire">Fire</SelectItem>
              <SelectItem value="intrusion">Intrusion</SelectItem>
              <SelectItem value="violence">Violence</SelectItem>
              <SelectItem value="crash">Crash</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterEntity} onValueChange={setFilterEntity}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-entity">
              <SelectValue placeholder="Entity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              <SelectItem value="known">Known</SelectItem>
              <SelectItem value="unknown">Unknown</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterZone} onValueChange={setFilterZone}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-zone">
              <SelectValue placeholder="Zone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Zones</SelectItem>
              <SelectItem value="home">Home</SelectItem>
              <SelectItem value="street">Street</SelectItem>
              <SelectItem value="shared">Shared</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Incident ID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Confidence</TableHead>
              <TableHead>Time</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredIncidents.map((incident) => (
              <TableRow key={incident.id} className="cursor-pointer hover:bg-accent" onClick={() => navigate(`/incidents/${incident.id}`)}>
                <TableCell className="font-medium" data-testid={`text-incident-${incident.id}`}>#{incident.id}</TableCell>
                <TableCell>{incident.type}</TableCell>
                <TableCell>{incident.location}</TableCell>
                <TableCell>{getEntityText(incident.entity)}</TableCell>
                <TableCell>{incident.zone}</TableCell>
                <TableCell>{incident.confidence}%</TableCell>
                <TableCell className="text-muted-foreground">{new Date(incident.timestamp).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/incidents/${incident.id}`);
                    }}
                    data-testid={`button-view-${incident.id}`}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
