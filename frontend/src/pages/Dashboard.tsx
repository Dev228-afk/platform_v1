import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CameraFeed from "@/components/CameraFeed";
import AlertCard from "@/components/AlertCard";
import StatsCard from "@/components/StatsCard";
import { Maximize2, Pause, Play, Activity, Clock, TrendingUp, User, Dog, Car, Loader2, AlertTriangle } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import type { TooltipProps } from "recharts";

type DashboardSummary = {
  incidentsToday: number;
  incidentsWeek: number;
  incidentsMonth: number;
  detectionAccuracy: number;
  systemUptime: number;
  framesProcessedToday: number;
  anomalyBreakdown: Array<{ type: string; percentage: number }>;
  latencySeries: Array<{ time: string; latencyMs: number }>;
  recentAlerts: Array<{
    id: number;
    type: string;
    location: string;
    timestamp: string;
    confidence: number;
    entity: string;
  }>;
  cameras: Array<{ id: string; name: string; location: string; status: "active" | "offline" }>;
  knownEntities: Array<{ id: string; name: string; type: "person" | "pet" | "vehicle" }>;
  watchlist: Array<{ id: string; name: string; type: "person" | "pet" | "vehicle" }>;
  communityActivity: Array<{ id: string; message: string; occurredAt: string }>;
};

type LatencyTooltipPayload = TooltipProps<number, string>["payload"];

type PieLabelProps = {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percentage: string;
};

const chartColors: Record<string, string> = {
  Fire: "#EF4444",
  Intrusion: "#F59E0B",
  Violence: "#10B981",
  Crash: "#8B5CF6",
};

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: LatencyTooltipPayload }) => {
  if (active && payload && payload.length) {
    const point = payload[0];
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3">
        <p className="text-sm font-medium">{point.payload.time}</p>
        <p className="text-sm text-primary font-semibold">{point.value}ms</p>
      </div>
    );
  }
  return null;
};

const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percentage }: PieLabelProps) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      className="text-xs font-semibold"
    >
      {percentage}
    </text>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [isPaused, setIsPaused] = useState(false);
  const [zoneFilter, setZoneFilter] = useState("all");

  const { data, isLoading, isError } = useQuery<DashboardSummary>({
    queryKey: ["/dashboard/summary"],
  });

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Loading dashboard…</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-6">
        <Card className="p-6 text-sm text-red-600">Failed to load dashboard data.</Card>
      </div>
    );
  }

  const cameraMatchesZone = (camera: DashboardSummary["cameras"][number]) => {
    if (zoneFilter === "all") return true;
    if (zoneFilter === "home") return ["Entrance", "Interior"].includes(camera.location);
    if (zoneFilter === "street")
      return camera.location.toLowerCase().includes("street") || camera.location.toLowerCase().includes("outdoor");
    if (zoneFilter === "shared") return camera.location.toLowerCase().includes("shared");
    return true;
  };

  const getEntityIcon = (type: string) => {
    if (type === "person") return <User className="w-3 h-3" />;
    if (type === "pet") return <Dog className="w-3 h-3" />;
    return <Car className="w-3 h-3" />;
  };

  return (
    <div className="p-6 overflow-y-auto">
      {/* Top Bar - Filters & Quick Stats */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex gap-3 items-center">
          <Select value={zoneFilter} onValueChange={setZoneFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-zone-filter">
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
        
        {/* Quick Stats Bar */}
        <div className="hidden md:flex gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
            <Activity className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">{data.incidentsToday} Today</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
            <Clock className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-medium">{data.incidentsWeek} This Week</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-green-600">{data.cameras.filter(c => c.status === 'active').length}/{data.cameras.length} Cameras Online</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Live Feeds (Fixed Height) */}
        <div className="lg:col-span-4">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Live Feeds</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/cameras')}>
                View All
              </Button>
            </div>
            
            {/* 2x2 Camera Grid - Fixed, No Scroll */}
            <div className="grid grid-cols-2 gap-3">
              {data.cameras
                .filter((camera) => cameraMatchesZone(camera))
                .slice(0, 4)
                .map((camera) => (
                  <CameraFeed
                    key={camera.id}
                    name={camera.name}
                    location={camera.location}
                    status={camera.status}
                    timestamp={new Date().toLocaleTimeString()}
                  />
                ))}
            </div>

            {/* Camera Controls */}
            <div className="flex gap-2 mt-4 pt-4 border-t">
              <Button variant="outline" size="sm" className="flex-1" data-testid="button-fullscreen">
                <Maximize2 className="w-4 h-4 mr-2" />
                Fullscreen
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setIsPaused(!isPaused)}
                data-testid="button-pause-stream"
              >
                {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
                {isPaused ? "Resume" : "Pause"}
              </Button>
            </div>
          </Card>
          
          {/* Entities Card - Below Cameras */}
          <Card className="p-4 mt-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <User className="w-4 h-4" />
              Known Entities
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.knownEntities.slice(0, 6).map((entity) => (
                <Badge key={entity.id} variant="secondary" className="gap-1" data-testid={`chip-entity-${entity.id}`}>
                  {getEntityIcon(entity.type)}
                  {entity.name}
                </Badge>
              ))}
              {data.knownEntities.length > 6 && (
                <Badge variant="outline" className="cursor-pointer" onClick={() => navigate('/entities')}>
                  +{data.knownEntities.length - 6} more
                </Badge>
              )}
            </div>
            
            <h3 className="text-sm font-semibold mt-4 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              Watchlist
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.watchlist.map((entity) => (
                <Badge key={entity.id} variant="destructive" className="gap-1" data-testid={`chip-watchlist-${entity.id}`}>
                  {getEntityIcon(entity.type)}
                  {entity.name}
                </Badge>
              ))}
            </div>
          </Card>
        </div>

        {/* Middle Column - Alerts & Charts */}
        <div className="lg:col-span-5 space-y-4">
          {/* Recent Alerts */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Alerts</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/incidents')}>
                View All
              </Button>
            </div>
            <div className="space-y-3">
              {data.recentAlerts.slice(0, 3).map((alert) => (
                <AlertCard
                  key={alert.id}
                  type={alert.type as "fire" | "intrusion" | "violence" | "crash"}
                  location={alert.location}
                  time={new Date(alert.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  entity={alert.entity}
                  confidence={alert.confidence}
                  onClick={() => navigate(`/incidents/${alert.id}`)}
                />
              ))}
            </div>
          </Card>

          {/* Anomaly Breakdown Chart */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold mb-2">Anomaly Type Breakdown</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <defs>
                  {data.anomalyBreakdown.map((entry, index) => (
                    <linearGradient key={`gradient-${index}`} id={`gradient-${entry.type}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColors[entry.type] ?? "#6366F1"} stopOpacity={0.95} />
                      <stop offset="100%" stopColor={chartColors[entry.type] ?? "#6366F1"} stopOpacity={0.75} />
                    </linearGradient>
                  ))}
                </defs>
                <Pie
                  data={data.anomalyBreakdown.map((entry) => ({
                    name: entry.type,
                    value: Math.round(entry.percentage * 100),
                    percentage: `${Math.round(entry.percentage * 100)}%`,
                  }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props) => <CustomPieLabel {...props} />}
                  outerRadius={70}
                  innerRadius={40}
                  fill="#8884d8"
                  dataKey="value"
                  paddingAngle={2}
                  animationBegin={0}
                  animationDuration={800}
                >
                  {data.anomalyBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`url(#gradient-${entry.type})`}
                      stroke="hsl(var(--background))"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  formatter={(value) => <span className="text-xs">{value}</span>}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-card border border-border rounded-lg shadow-lg p-3">
                          <p className="text-sm font-medium">{payload[0].name}</p>
                          <p className="text-sm text-primary font-semibold">{payload[0].value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Right Column - System Health & Activity */}
        <div className="lg:col-span-3 space-y-4">
          {/* System Health Stats */}
          <Card className="p-4">
            <h2 className="text-lg font-semibold mb-4">System Health</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Detection Accuracy</span>
                <span className="text-sm font-semibold text-green-600">{Math.round(data.detectionAccuracy * 100)}%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">System Uptime</span>
                <span className="text-sm font-semibold text-green-600">{(data.systemUptime * 100).toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Frames Today</span>
                <span className="text-sm font-semibold">{Intl.NumberFormat('en', { notation: 'compact' }).format(data.framesProcessedToday)}</span>
              </div>
            </div>
          </Card>

          {/* Latency Chart */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold mb-3">Latency (ms)</h3>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart
                data={data.latencySeries.slice(-12).map((point) => ({
                  time: point.time,
                  latency: point.latencyMs,
                }))}
              >
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="time" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} />
                <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="latency"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#colorLatency)"
                  animationDuration={1000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Community Activity */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold mb-3">Community Activity</h3>
            <div className="space-y-2">
              {data.communityActivity.slice(0, 3).map((activity) => (
                <div key={activity.id} className="flex items-start gap-2 text-sm p-2 bg-muted/30 rounded-lg">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.occurredAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="truncate">{activity.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
