import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Upload, AlertCircle, CheckCircle2 } from "lucide-react";

interface Detection {
  label: string;
  score: number;
  bbox: [number, number, number, number];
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

export default function TestFriendlyAI() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const detectEntities = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/detect-json', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_b64: image,
          options: {
            fire_smoke: false,
            violence: false,
            crash_fall: false
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data = await response.json();
      setResult(data);
      drawDetections(data.detections);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const drawDetections = (detections: Detection[]) => {
    const canvas = canvasRef.current;
    const img = new Image();
    img.src = image!;
    
    img.onload = () => {
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Set canvas size to match image
          canvas.width = img.width;
          canvas.height = img.height;
          
          // Draw image
          ctx.drawImage(img, 0, 0);

          // Draw boxes
          detections.forEach(det => {
            if (det.bbox) {
              const [x1, y1, x2, y2] = det.bbox;
              const isFriendly = det.extras?.is_friendly;
              const identity = det.extras?.identity || 'unknown';
              
              // Color logic: Green for friendly, Red for unknown/unfriendly
              const color = isFriendly ? '#22c55e' : '#ef4444';
              
              ctx.strokeStyle = color;
              ctx.lineWidth = 4;
              ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

              // Label background
              ctx.fillStyle = color;
              const text = `${identity} (${Math.round(det.score * 100)}%)`;
              const textWidth = ctx.measureText(text).width;
              ctx.fillRect(x1, y1 - 25, textWidth + 10, 25);

              // Label text
              ctx.fillStyle = 'white';
              ctx.font = '16px sans-serif';
              ctx.fillText(text, x1 + 5, y1 - 7);
            }
          });
        }
      }
    };
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Friendly Entity Recognition Test</h1>
      
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="picture">Image</Label>
              <Input id="picture" type="file" accept="image/*" onChange={handleImageUpload} />
            </div>

            {image && (
              <div className="mt-4">
                <Button onClick={detectEntities} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loading ? 'Analyzing...' : 'Analyze Image'}
                </Button>
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {image && (
          <Card>
            <CardHeader>
              <CardTitle>Result</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative rounded-lg overflow-hidden border bg-slate-100">
                {/* Canvas for drawing boxes */}
                <canvas 
                  ref={canvasRef} 
                  className="w-full h-auto"
                  style={{ display: result ? 'block' : 'none' }}
                />
                {/* Original image preview if no result yet */}
                {!result && (
                  <img src={image} alt="Preview" className="w-full h-auto" />
                )}
              </div>

              {result && (
                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-semibold">Detections:</h3>
                  {result.detections.length === 0 ? (
                    <p className="text-muted-foreground">No entities detected.</p>
                  ) : (
                    <div className="grid gap-2">
                      {result.detections.map((det, i) => (
                        <div key={i} className={`p-3 rounded-md border flex items-center justify-between ${det.extras?.is_friendly ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                          <div className="flex items-center gap-3">
                            {det.extras?.is_friendly ? (
                              <CheckCircle2 className="text-green-600 h-5 w-5" />
                            ) : (
                              <AlertCircle className="text-red-600 h-5 w-5" />
                            )}
                            <div>
                              <p className="font-medium capitalize">{det.extras?.identity || det.label}</p>
                              <p className="text-sm text-muted-foreground">Confidence: {Math.round(det.score * 100)}%</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${det.extras?.is_friendly ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {det.extras?.is_friendly ? 'FRIENDLY' : 'UNKNOWN / UNFRIENDLY'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
