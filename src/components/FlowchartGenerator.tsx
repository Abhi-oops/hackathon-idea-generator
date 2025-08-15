"use client";

import React, { useState } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { generatePlantUMLDiagram } from "@/lib/gemini/gemini-service";
import { encodePlantUML } from "@/lib/utils/plantuml-encoder";

export function FlowchartGenerator() {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [plantUmlCode, setPlantUmlCode] = useState("");
  const [diagramUrl, setDiagramUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setError("");

    try {
      const umlCode = await generatePlantUMLDiagram(description);
      setPlantUmlCode(umlCode);
      const url = encodePlantUML(umlCode);
      setDiagramUrl(url);
    } catch (err) {
      console.error("Error generating diagram:", err);
      setError("Failed to generate diagram. Please check your API key and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-gray-800">Generate PlantUML Flowcharts</h2>
        <p className="text-gray-600">
          Describe your project architecture or workflow, and Gemini AI will generate a PlantUML diagram.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid w-full items-center gap-2">
          <Textarea
            placeholder="Create a system architecture for a web app that allows users to generate and share code snippets..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[120px] border-gray-300 focus:border-gray-500 focus:ring-gray-500"
            disabled={loading}
          />
        </div>
        <Button 
          type="submit" 
          disabled={loading || !description.trim()}
          className="bg-white text-black"
        >
          {loading ? "Generating..." : "Generate Flowchart"}
        </Button>
      </form>

      {error && <p className="text-red-500">{error}</p>}

      {diagramUrl && (
        <Card className="w-full border-gray-200 shadow-sm">
          <CardHeader className="bg-white">
            <CardTitle className="text-gray-800">Generated Flowchart</CardTitle>
            <CardDescription className="text-gray-600">Diagram for your project</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="overflow-auto p-2 border rounded-md border-gray-200">
              <img 
                src={diagramUrl} 
                alt="Generated PlantUML Diagram" 
                className="mx-auto"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 items-start bg-white">
            <details className="w-full">
              <summary className="cursor-pointer font-medium text-gray-800">View PlantUML Code</summary>
              <pre className="mt-2 p-4 bg-gray-50 rounded-md overflow-auto text-xs text-gray-800">
                {plantUmlCode}
              </pre>
            </details>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(plantUmlCode);
                }}
                className="text-blue-500 border-blue-500 hover:bg-blue-50"
              >
                Copy PlantUML Code
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  // Open the diagram in a new tab
                  window.open(diagramUrl, "_blank");
                }}
                className="text-blue-500 border-blue-500 hover:bg-blue-50"
              >
                Open in New Tab
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}