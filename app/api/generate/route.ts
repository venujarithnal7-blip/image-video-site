import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const image = formData.get("image");
    const prompt = formData.get("prompt");

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Backend route is working",
      prompt: String(prompt),
    });
  } catch (error) {
    console.error("Route error:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}