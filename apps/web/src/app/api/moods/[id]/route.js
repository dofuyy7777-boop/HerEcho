import { deleteMood, updateMood } from "@/app/api/utils/memory-store";

// Delete a mood
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const success = deleteMood(id);
    
    if (!success) {
      return Response.json({ error: "Mood not found" }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error deleting mood:", error);
    return Response.json({ error: "Failed to delete mood" }, { status: 500 });
  }
}

// Update mood (for starring)
export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const { is_starred } = await request.json();

    const mood = updateMood(id, { is_starred });
    
    if (!mood) {
      return Response.json({ error: "Mood not found" }, { status: 404 });
    }

    return Response.json({ mood });
  } catch (error) {
    console.error("Error updating mood:", error);
    return Response.json({ error: "Failed to update mood" }, { status: 500 });
  }
}
