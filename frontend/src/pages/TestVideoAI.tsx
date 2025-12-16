// TestVideoAI.tsx - Video Incident Detection Test Page
import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Detection {
  label: string;
  score: number;
  bbox?: [number, number, number, number];
  extras?: {
    identity?: string;
    is_friendly?: boolean;
    match_score?: number;
    [key: string]: any;
  };
}

interface DetectResponse {
  detections: Detection[];
  anomalies: Detection[];
  events: string[];
  motion: number;
  scene_types: string[];
}

export default function TestVideoAI() {
  const [video, setVideo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideo(url);
      setResult(null);
      setError(null);
    }
  };

  const detectVideo = async () => {
    if (!video) return;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (!fileInput?.files?.[0]) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', fileInput.files[0]);
      // optional JSON options can be sent as a separate field if needed
      const response = await fetch('http://localhost:8000/detect-video', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Video Incident Detection Test</h1>
      <Card>
        <CardHeader>
          <CardTitle>Upload Video</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="video">Video File</Label>
            <Input id="video" type="file" accept="video/*" onChange={handleVideoUpload} />
          </div>
          {video && (
            <div className="mt-4">
              <video src={video} controls className="w-full max-h-96" />
            </div>
          )}
          <Button onClick={detectVideo} disabled={loading || !video}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? 'Analyzing...' : 'Analyze Video'}
          </Button>
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {result && (
            <div className="mt-6 space-y-4">
              <h3 className="text-lg font-semibold">Detected Events</h3>
              {result.events.length === 0 ? (
                <p className="text-muted-foreground">No incidents detected.</p>
              ) : (
                <ul className="list-disc pl-5">
                  {result.events.map((ev, i) => (
                    <li key={i} className="capitalize">
                      {ev}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
