import { getAllMoods, createMood } from "@/app/api/utils/memory-store";

// Get all moods
export async function GET(request) {
  try {
    const moods = getAllMoods();
    return Response.json({ moods });
  } catch (error) {
    console.error("Error fetching moods:", error);
    return Response.json({ error: "Failed to fetch moods" }, { status: 500 });
  }
}

// Create a new mood
export async function POST(request) {
  try {
    const { text, image_url } = await request.json();

    if (!text || text.trim().length === 0) {
      return Response.json({ error: "Text is required" }, { status: 400 });
    }

    // 使用前端传入的图片URL（通过matchEmotion逻辑选择）
    const mood = createMood({
      text: text.trim(),
      image_url: image_url || "/general-1.jpg", // 如果没有传入图片，使用默认图片
      has_image: true,
      is_starred: false
    });

    return Response.json({ mood });
  } catch (error) {
    console.error("Error creating mood:", error);
    return Response.json({ error: "Failed to create mood" }, { status: 500 });
  }
}
