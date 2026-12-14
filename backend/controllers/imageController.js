import OpenAI from "openai";

export const generateProductImage = async (req, res) => {
  console.log("Image generation request received");
  try {
    
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product name is required."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "Image generation is not configured."
      });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const prompt = `
      Create a realistic professional e-commerce product photograph.
      Product: ${name.trim()}.
      Description: ${description?.trim() || name.trim()}.
      Show only the exact product described.
      Clean white studio background.
      Product centered, fully visible, sharp focus.
      No text, no watermark, no extra objects.
    `;

    const result = await openai.images.generate({
      model: "gpt-image-2.5-flare",
      prompt,
      size: "1024x1024"
    });

    const imageBase64 = result.data?.[0]?.b64_json;

    if (!imageBase64) {
      throw new Error("No image was returned.");
    }

    return res.status(200).json({
      success: true,
      image: `data:image/png;base64,${imageBase64}`
    });

    } catch (error) {
    console.error("Image generation error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Could not generate the product image.",
      code: error.code || null,
      status: error.status || null
    });
  }
};
