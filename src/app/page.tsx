"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { IdeaGenerator } from "@/components/IdeaGenerator";
import { FlowchartGenerator } from "@/components/FlowchartGenerator";

export default function Home() {
  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-2">Hackathon Idea Generator</h1>
        <p className="text-lg text-muted-foreground">
          Generate innovative hackathon ideas and visualize them with flowcharts 
        </p>
      </header>

      <main>
        <Tabs defaultValue="ideas" className="max-w-3xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="ideas">Idea Generator</TabsTrigger>
            <TabsTrigger value="flowchart">Flowchart Generator</TabsTrigger>
          </TabsList>
          <TabsContent value="ideas">
            <IdeaGenerator />
          </TabsContent>
          <TabsContent value="flowchart">
            <FlowchartGenerator />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
