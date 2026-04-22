import { GoogleGenAI } from '@google/genai';
import { RouteFeature, FeatureType, Coordinate } from '../types';

export const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY 
});

interface OSRMStep {
  instruction: string;
  distance: number;
  location: [number, number]; // [lng, lat]
}

export async function extractFeaturesFromSteps(steps: OSRMStep[], allCoords: Coordinate[]): Promise<RouteFeature[]> {
  try {
    // We only send a subset of data to avoid huge prompt sizes if the route is long.
    const stepsPayload = steps
      .filter(step => step.distance > 0)
      .map((step, index) => ({
        id: index,
        instruction: step.instruction,
        distance: step.distance,
      }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert trail and routing analyzer. Convert these routing steps into a structured list of terrain features.
      
We need to extract the following types of features:
- "passage": A notable scenic passing or corridor.
- "pause": A good place to rest.
- "ascent": A steep upward climb.
- "descent": A steep downward path.
- "river": Crossing a river, bridge, or water feature.
- "road_crossing": Crossing a major road or intersection.
- "none": An ordinary step without these features.

Rules:
1. Examine the instruction string to infer the environment (e.g. "bridge" -> river, "climb" -> ascent).
2. Distribute appropriate features like "pause", "passage", "ascent", "descent" logically if not explicitly mentioned but plausible in a typical walk/hike.
3. Your output MUST be in valid JSON. No markdown wrappers. Just a JSON array of objects.

Input steps:
${JSON.stringify(stepsPayload, null, 2)}

Return a JSON array exactly matching the size of the input, with this schema for each object:
{
  "id": <number from input step id>,
  "type": "passage" | "pause" | "ascent" | "descent" | "river" | "road_crossing" | "none",
  "description": "<A one sentence description of the feature>"
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const resultText = response.text || "[]";
    const parsed = JSON.parse(resultText) as { id: number; type: FeatureType; description: string }[];

    // Map back to original coordinate and format
    const features: RouteFeature[] = parsed
      .map((item) => {
        const step = stepsPayload.find(s => s.id === item.id);
        if (!step) return null;
        
        // Find the original step's location in the allCoords array or use the step.location
        const originalStep = steps[step.id];
        
        return {
          id: item.id,
          type: item.type,
          description: item.description,
          coordinate: {
            lat: originalStep.location[1],
            lng: originalStep.location[0]
          }
        };
      })
      .filter((f): f is RouteFeature => f !== null && f.type !== 'none');

    return features;
  } catch (error) {
    console.error("Failed to extract features:", error);
    return [];
  }
}
