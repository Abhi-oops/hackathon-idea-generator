import plantumlEncoder from "plantuml-encoder";

export function encodePlantUML(umlCode: string): string {
  // Encode the PlantUML code to get a URL that can be rendered
  const encodedUml = plantumlEncoder.encode(umlCode);
  
  // Return the URL to the PlantUML diagram
  return `https://www.plantuml.com/plantuml/svg/${encodedUml}`;
}