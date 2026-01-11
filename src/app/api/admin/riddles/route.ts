import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { Riddle } from "@/src/models/riddle.model";
import clientPromise from "@/src/lib/mongo";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const riddlesCollection = db.collection("riddles");

    const riddles = await riddlesCollection.find({}).toArray();

    const riddlesWithDetails = riddles.map((riddle) => ({
      id: riddle._id.toString(),
      name: riddle.name,
      description: riddle.description,
      points: riddle.points || 0,
      resources: riddle.resources,
      answer: riddle.answer,
      solvedBy: (riddle.solvedBy || []).map((id: mongoose.Types.ObjectId) =>
        id.toString()
      ),
    }));

    return NextResponse.json({ riddles: riddlesWithDetails });
  } catch (error) {
    console.error("Error fetching riddles:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { name, description, points, resources, answer } =
      await request.json();

    if (!name || !description || points === undefined || !answer) {
      return NextResponse.json(
        { error: "Name, description, points, and answer are required" },
        { status: 400 }
      );
    }

    const pointsNumber = Number(points);
    if (isNaN(pointsNumber) || pointsNumber < 0) {
      return NextResponse.json(
        { error: "Points must be a valid positive number" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const riddlesCollection = db.collection("riddles");

    // Check if riddle with same name already exists
    const existingRiddle = await riddlesCollection.findOne({ name });
    if (existingRiddle) {
      return NextResponse.json(
        { error: "Riddle with this name already exists" },
        { status: 400 }
      );
    }

    const newRiddle = {
      name: name.trim(),
      description: description.trim(),
      points: pointsNumber,
      resources: resources?.trim() || "",
      answer: answer.trim(),
      solvedBy: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await riddlesCollection.insertOne(newRiddle);

    return NextResponse.json({
      success: true,
      riddle: {
        id: result.insertedId.toString(),
        ...newRiddle,
      },
    });
  } catch (error) {
    console.error("Error creating riddle:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
