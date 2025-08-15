import { GoogleGenerativeAI } from "@google/generative-ai";
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyA4OnsF-NNo3_2jLs1lX2VA2vqCWrIKpyQ";
const genAI = new GoogleGenerativeAI(API_KEY);

export interface IdeaGenerationResponse {
  title: string;
  description: string;
  techStack: string[];
  features: string[];
  challenges: string[];
  timeEstimate: string;
}

export async function generateHackathonIdea(prompt: string): Promise<IdeaGenerationResponse> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const systemPrompt = `You are a hackathon idea generator. Generate a creative hackathon project idea based on the user's input. 
    Format your response as structured JSON with the following fields:
    - title: A catchy name for the project
    - description: A brief description of what the project does
    - techStack: An array of technologies that would be good for implementing this project
    - features: An array of key features the project could have
    - challenges: An array of potential challenges or learning opportunities
    - timeEstimate: Estimated time to build a prototype (in hours/days)
    Be creative and practical. The idea should be something that could be built in 24-48 hours.`;
    
    const result = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "I understand, I'll generate hackathon ideas in the requested JSON format." }] },
        { role: "user", parts: [{ text: prompt }] }
      ]
    });

    const text = result.response.text();
    // Extract JSON from the response if needed
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/{[\s\S]*?}/);
    const jsonString = jsonMatch ? jsonMatch[1] || jsonMatch[0] : text;

    try {
      return JSON.parse(jsonString.replace(/```json|```/g, '').trim());
    } catch (e) {
      console.error("Failed to parse JSON response:", e);
      throw new Error("Failed to parse AI response");
    }
  } catch (error) {
    console.error("Error generating idea:", error);
    throw error;
  }
}

export async function generatePlantUMLDiagram(projectDescription: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const systemPrompt = `Generate a PlantUML diagram code for the following project description.
    Create a simple system architecture or workflow diagram that illustrates the components and their interactions.
    
    Follow these strict PlantUML syntax rules:
    1. Use only standard component diagram syntax
    2. Start with @startuml and end with @enduml
    3. Define components using either:
       - [Component Name] or 
       - component "Component Name"
    4. Define databases using:
       - database "Database Name"
    5. Define clouds using:
       - cloud "Cloud Name"
    6. Use proper arrow syntax for connections: --> or <--
    7. DO NOT include any class relationships or methods
    8. DO NOT put components or other elements inside databases, clouds, or other elements
    9. Keep all components at the top level
    10. Use notes instead of nested elements
    
    Return only the PlantUML code wrapped in @startuml and @enduml tags.`;
    
    const result = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "I'll generate a valid PlantUML diagram for your project following the strict syntax rules." }] },
        { role: "user", parts: [{ text: projectDescription }] }
      ]
    });

    const text = result.response.text();
    
    // Extract PlantUML code from response
    const plantUmlMatch = text.match(/@startuml[\s\S]*?@enduml/);
    if (plantUmlMatch) {
      // Simple validation and cleanup
      let umlCode = plantUmlMatch[0];
      
      // Fix common syntax issues
      umlCode = umlCode
        .replace(/component\s+\[([^\]]+)\]\s*\{/g, 'component "$1"') // Remove invalid braces after component
        .replace(/database\s+"([^"]+)"\s*\{[^}]*\}/g, 'database "$1"') // Remove invalid content in database
        .replace(/cloud\s+"([^"]+)"\s*\{[^}]*\}/g, 'cloud "$1"') // Remove invalid content in cloud
        .replace(/blockchain\s+["']?([^"'{}]+)["']?\s*\{?/g, 'rectangle "Blockchain: $1"') // Fix blockchain
        .replace(/}\s*$/g, '@enduml') // Ensure proper ending
        .replace(/@enduml.*@enduml/g, '@enduml'); // Remove duplicate endings
      
      // Ensure we start with @startuml and end with @enduml
      if (!umlCode.startsWith('@startuml')) {
        umlCode = '@startuml\n' + umlCode;
      }
      if (!umlCode.endsWith('@enduml')) {
        umlCode = umlCode + '\n@enduml';
      }
      
      return umlCode;
    } else {
      throw new Error("Failed to generate PlantUML diagram");
    }
  } catch (error) {
    console.error("Error generating PlantUML diagram:", error);
    throw error;
  }
}