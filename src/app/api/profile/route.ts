import { getAuthSession } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const { data: session } = await getAuthSession();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const profile = await prisma.profile.findUnique({
      where: { authUserId: session.user.id },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        createdAt: true,
        aiDescription: true,
        aiDescriptionUpdatedAt: true,

        favorites: {
          orderBy: { createdAt: "desc" },
          include: {
            movie: true,
          },
        },

        likedMovies: {
          orderBy: { createdAt: "desc" },
          include: {
            movie: true,
          },
        },

        watchlist: {
          orderBy: { createdAt: "desc" },
          include: {
            movie: true,
          },
        },

        lists: {
          orderBy: { updatedAt: "desc" },
          include: {
            items: {
              orderBy: { position: "asc" },
              include: {
                movie: true,
              },
            },
          },
        },

        watchedMovies: {
          orderBy: [
            { watchedAt: { sort: "desc", nulls: "last" } },
            { createdAt: "desc" },
          ],
          include: {
            movie: true,
            review: true,
          },
        },

        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            movie: true,
            watchedMovie: true,
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
          },
        },

        _count: {
          select: {
            favorites: true,
            likedMovies: true,
            watchlist: true,
            lists: true,
            watchedMovies: true,
            reviews: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch profile." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { data: session } = await getAuthSession();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const username = String(body.username ?? "")
      .trim()
      .toLowerCase();
    const displayName = String(body.displayName ?? "").trim();

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3-20 characters long and can only contain lowercase letters, numbers, and underscores.",
        },
        { status: 400 },
      );
    }

    const existingProfile = await prisma.profile.findUnique({
      where: { authUserId: session.user.id },
    });

    if (existingProfile) {
      return NextResponse.json(
        { error: "Profile already exists." },
        { status: 409 },
      );
    }

    const existingUsername = await prisma.profile.findUnique({
      where: { username },
    });

    if (existingUsername) {
      return NextResponse.json(
        { error: "Username already taken." },
        { status: 409 },
      );
    }

    const profile = await prisma.profile.create({
      data: {
        authUserId: session.user.id,
        username,
        displayName: displayName || session.user.name || username,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
      },
    });
    return NextResponse.json({ profile }, { status: 201 });
  } catch (error) {
    console.error("Error creating profile:", error);
    return NextResponse.json(
      { error: "Failed to create profile." },
      { status: 500 },
    );
  }
}
