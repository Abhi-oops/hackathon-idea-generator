"use client";

import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { generateHackathonIdea, IdeaGenerationResponse } from "@/lib/gemini/gemini-service";

export function IdeaGenerator() {
    const [hackathonTheme, setHackathonTheme] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [generatedIdea, setGeneratedIdea] = useState<IdeaGenerationResponse | null>(null);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!hackathonTheme.trim() || !description.trim()) return;

        setLoading(true);
        setError("");

        try {
            // Combine theme and description for the prompt
            const prompt = `Hackathon Theme: ${hackathonTheme}\nDescription: ${description}`;
            const idea = await generateHackathonIdea(prompt);
            setGeneratedIdea(idea);
        } catch (err) {
            console.error("Error generating idea:", err);
            setError("Failed to generate idea. Please check your API key and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold text-gray-800">Generate Hackathon Ideas</h2>
                <p className="text-gray-600">
                    Enter a hackathon theme and description to generate innovative project ideas.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid w-full items-center gap-2">
                    <label htmlFor="hackathon-theme" className="text-sm font-medium text-gray-700">
                        Hackathon Theme
                    </label>
                    <Input
                        id="hackathon-theme"
                        placeholder="e.g., Sustainability, Healthcare Innovation, Smart Cities..."
                        value={hackathonTheme}
                        onChange={(e) => setHackathonTheme(e.target.value)}
                        className="border-gray-300"
                        disabled={loading}
                    />
                </div>
                
                <div className="grid w-full items-center gap-2">
                    <label htmlFor="description" className="text-sm font-medium text-gray-700">
                        Description
                    </label>
                    <Textarea
                        id="description"
                        placeholder="Describe what kind of project you're interested in building..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="min-h-[120px] border-gray-300"
                        disabled={loading}
                    />
                </div>
                
                <Button 
                    type="submit" 
                    disabled={loading || !hackathonTheme.trim() || !description.trim()}
                >
                    {loading ? "Generating..." : "Generate Ideas"}
                </Button>
            </form>

            {error && <p className="text-red-500">{error}</p>}

            {generatedIdea && (
                <Card className="w-full border-gray-200 shadow-sm">
                    <CardHeader className="bg-white">
                        <CardTitle className="text-gray-800">{generatedIdea.title}</CardTitle>
                        <CardDescription className="text-gray-600">{generatedIdea.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <div>
                            <h3 className="font-semibold mb-2 text-gray-800">Tech Stack</h3>
                            <div className="flex flex-wrap gap-2">
                                {generatedIdea.techStack.map((tech, index) => (
                                    <span
                                        key={index}
                                        className="bg-gray-100 text-gray-800 px-2 py-1 rounded-md text-sm"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2 text-gray-800">Key Features</h3>
                            <ul className="list-disc list-inside text-gray-700">
                                {generatedIdea.features.map((feature, index) => (
                                    <li key={index}>{feature}</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2 text-gray-800">Challenges</h3>
                            <ul className="list-disc list-inside text-gray-700">
                                {generatedIdea.challenges.map((challenge, index) => (
                                    <li key={index}>{challenge}</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-800">Time Estimate</h3>
                            <p className="text-gray-700">{generatedIdea.timeEstimate}</p>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-white">
                        <Button
                            variant="outline"
                            onClick={() => {
                                const ideaText = JSON.stringify(generatedIdea, null, 2);
                                navigator.clipboard.writeText(ideaText);
                            }}
                        >
                            Copy to Clipboard
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}
