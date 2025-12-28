import { updateMood, getMoodById } from "@/app/api/utils/memory-store";

const FALLBACK_IMAGES = [
  "https://images.pexels.com/photos/1114690/pexels-photo-1114690.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1563356/pexels-photo-1563356.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1170986/pexels-photo-1170986.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/531880/pexels-photo-531880.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1028225/pexels-photo-1028225.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1323550/pexels-photo-1323550.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1591373/pexels-photo-1591373.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1166644/pexels-photo-1166644.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1933239/pexels-photo-1933239.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1379636/pexels-photo-1379636.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1090638/pexels-photo-1090638.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1329711/pexels-photo-1329711.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1624438/pexels-photo-1624438.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1274260/pexels-photo-1274260.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1029624/pexels-photo-1029624.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1130980/pexels-photo-1130980.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
  "https://images.pexels.com/photos/1509428/pexels-photo-1509428.jpeg?auto=compress&cs=tinysrgb&w=450&h=450&dpr=2",
];

// Generate image for a mood
export async function POST(request, { params }) {
  try {
    const { id } = params;

    // Get a random fallback image
    const randomIndex = Math.floor(Math.random() * FALLBACK_IMAGES.length);
    const imageUrl = FALLBACK_IMAGES[randomIndex];

    const mood = updateMood(id, {
      image_url: imageUrl,
      has_image: true
    });

    if (!mood) {
      return Response.json({ error: "Mood not found" }, { status: 404 });
    }

    return Response.json({ mood });
  } catch (error) {
    console.error("Error generating image:", error);
    return Response.json(
      { error: "Failed to generate image" },
      { status: 500 },
    );
  }
}
