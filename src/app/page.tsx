import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export default async function Home() {
  const { data: posts } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 p-6 md:p-10">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-800">
          AI Blogging Platform 🚀
        </h1>

        {/* Buttons */}
        <div className="flex flex-wrap gap-4 mb-10">
          <Link
            href="/login"
            className="bg-blue-500 hover:bg-blue-600 transition text-white px-5 py-2 rounded-full shadow"
          >
            Login
          </Link>
          <Link
            href="/signUp"
            className="bg-green-500 hover:bg-green-600 transition text-white px-5 py-2 rounded-full shadow"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
