import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { signupSchema } from "@/lib/auth/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid signup request."
        },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: parsed.data.email
      }
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: "An account with that email already exists."
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash
      },
      select: {
        id: true,
        email: true,
        name: true
      }
    });

    return NextResponse.json(
      {
        user
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV === "development"
              ? "Database is not configured. Add DATABASE_URL to .env.local and run npm run db:push."
              : "Signup is temporarily unavailable."
        },
        { status: 500 }
      );
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV === "development"
              ? "Database tables are missing. Run npm run db:push before signing up."
              : "Signup is temporarily unavailable."
        },
        { status: 500 }
      );
    }

    console.error("Signup failed.", error);

    return NextResponse.json(
      {
        error: "Unable to create your account right now."
      },
      { status: 500 }
    );
  }
}
