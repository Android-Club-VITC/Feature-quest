import { NextResponse } from "next/server";
import mongoose from "mongoose";
import clientPromise from "@/src/lib/mongo";

interface RiddleUpdateData {
  name?: string;
  description?: string;
  points?: number;
  resources?: string;
  answer?: string;
  updatedAt: Date;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, description, points, resources, answer } =
      await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Riddle ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const riddlesCollection = db.collection("riddles");

    const updateData: RiddleUpdateData = {
      updatedAt: new Date(),
    };

    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (points !== undefined) {
      const pointsNumber = Number(points);
      if (isNaN(pointsNumber) || pointsNumber < 0) {
        return NextResponse.json(
          { error: "Points must be a valid positive number" },
          { status: 400 }
        );
      }
      updateData.points = pointsNumber;
    }
    if (resources !== undefined) updateData.resources = resources?.trim() || "";
    if (answer !== undefined) updateData.answer = answer.trim();

    const result = await riddlesCollection.updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Riddle not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Riddle updated successfully",
    });
  } catch (error) {
    console.error("Error updating riddle:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Riddle ID is required" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const riddlesCollection = db.collection("riddles");

    const result = await riddlesCollection.deleteOne({
      _id: new mongoose.Types.ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Riddle not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Riddle deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting riddle:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
