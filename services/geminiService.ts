
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Type } from "@google/genai";
import { Asset, PlacedLayer, WooProductData } from "../types";

const getBase64Data = (dataUrl: string): string => {
  return dataUrl.split(',')[1];
};

export const generateMockup = async (
  product: Asset,
  layers: { asset: Asset; placement: PlacedLayer }[],
  instruction: string
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image';

    const parts: any[] = [
      {
        inlineData: {
          mimeType: product.mimeType,
          data: getBase64Data(product.data),
        },
      },
    ];

    let layoutHints = "";
    layers.forEach((layer, index) => {
      parts.push({
        inlineData: {
          mimeType: layer.asset.mimeType,
          data: getBase64Data(layer.asset.data),
        },
      });
      const vPos = layer.placement.y < 33 ? "top" : layer.placement.y > 66 ? "bottom" : "center";
      const hPos = layer.placement.x < 33 ? "left" : layer.placement.x > 66 ? "right" : "center";
      layoutHints += `\n- Logo ${index + 1}: Place at ${vPos}-${hPos} area (approx coords: ${Math.round(layer.placement.x)}% x, ${Math.round(layer.placement.y)}% y). Scale: ${layer.placement.scale}.`;
    });

    const finalPrompt = `
    User Instructions: ${instruction}
    Layout Guidance: ${layoutHints}
    System Task: Composite the provided logo images onto the first image (the product) to create a realistic product mockup. 
    Prioritize realistic surface warping, lighting, and perspective blending.
    Output ONLY the resulting image.
    `;

    parts.push({ text: finalPrompt });

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
    });

    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
            if (part.inlineData && part.inlineData.data) {
                 return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    }
    
    throw new Error("No image data found in model response.");
  } catch (error) {
    console.error("Mockup generation failed:", error);
    throw error;
  }
};

export const generateProductMetadata = async (
  mockupImageUrl: string, 
  originalPrompt: string, 
  customInstructions?: string
): Promise<WooProductData> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';

  const refinementText = customInstructions 
    ? `IMPORTANT: Follow these specific instructions for the listing: ${customInstructions}` 
    : "Generate a high-converting, professional listing.";

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: getBase64Data(mockupImageUrl),
            },
          },
          {
            text: `Based on this mockup image (originally generated with the prompt: "${originalPrompt}"), create a professional WooCommerce product listing.
            ${refinementText}
            
            Determine if this product should have variations (like Size for apparel or Color for items available in multiple shades).
            
            Return the output in JSON format with these exact fields:
            - name: Short, punchy product title.
            - description: Detailed, high-converting HTML description (use <h3> and <p> tags).
            - short_description: 1-2 sentence hook.
            - regular_price: A realistic suggested price string (e.g. "29.99").
            - type: 'simple' or 'variable'.
            - categories: Array of 1-2 relevant category names.
            - attributes: Optional array of objects with { name: string, options: string[], variation: boolean, visible: boolean }. 
              Example: { name: "Size", options: ["S", "M", "L", "XL"], variation: true, visible: true }.`
          }
        ]
      }
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          short_description: { type: Type.STRING },
          regular_price: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['simple', 'variable'] },
          categories: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          attributes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                variation: { type: Type.BOOLEAN },
                visible: { type: Type.BOOLEAN }
              }
            }
          }
        },
        required: ['name', 'description', 'short_description', 'regular_price', 'type', 'categories']
      }
    }
  });

  return JSON.parse(response.text.trim());
};

export const generateAsset = async (prompt: string, type: 'logo' | 'product'): Promise<string> => {
   try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image';
    
    const enhancedPrompt = type === 'logo' 
        ? `A high-quality, professional vector-style logo design of a ${prompt}. Isolated on a pure white background.`
        : `Professional studio photography of a single ${prompt} isolated on neutral background.`;

    const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: enhancedPrompt }] }
    });

    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData?.data) return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated.");
   } catch (error) {
       console.error("Asset generation failed:", error);
       throw error;
   }
};
