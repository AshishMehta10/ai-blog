"use client";

import { supabase } from "@/src/lib/supabaseClient";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CreatePost() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // 🚀 DEV MODE (fake user)
  useEffect(() => {
    setUserId("00000000-0000-0000-0000-000000000001");
    setRole("admin");
    setLoadingAuth(false);

    console.log("🚀 DEV MODE ACTIVE");
  }, []);

  // ⏳ Loading
  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 text-lg">
        Loading...
      </div>
    );
  }

  // 🚫 Block viewer
  if (role === "viewer") {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500 text-lg font-semibold">
        You are not allowed to create posts 🚫
      </div>
    );
  }

  // 🚀 Create Post
  const createPost = async () => {
    if (!title.trim() || !body.trim()) {
      alert("Title and content are required");
      return;
    }

    if (!userId) {
      alert("User not found");
      return;
    }

    setLoading(true);

    try {
      let summary = "No summary available";

      // 🤖 Call AI
      try {
        const res = await fetch("/api/generate-summary", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: body.slice(0, 3000),
          }),
        });

        const data = await res.json();

        console.log("AI RESPONSE:", data); // 🔥 debug

        if (res.ok && data?.summary) {
          summary = data.summary;
        }
      } catch (err) {
        console.error("AI ERROR:", err);
      }

      // 📝 Insert
      const { error } = await supabase.from("posts").insert({
        title,
        body,
        summary,
        author_id: userId,
      });

      if (error) throw error;

      alert("Post Created Successfully 🚀");

      // ✅ smooth navigation (NO reload)
      router.push("/");
    } catch (err: any) {
      console.error("CREATE ERROR:", err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // 🎨 UI
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-gray-100 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          ✍️ Create New Post
        </h1>

        {/* Title */}
        <input
          className="border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none p-3 w-full mb-4 rounded-lg"
          placeholder="Enter post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
        />

        {/* Body */}
        <textarea
          className="border border-gray-300 focus:ring-2 focus:ring-purple-500 outline-none p-3 w-full mb-6 rounded-lg h-40 resize-none"
          placeholder="Write your blog content..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={loading}
        />

        {/* Button */}
        <button
          onClick={createPost}
          disabled={loading}
          className={`w-full py-3 rounded-lg text-white font-semibold transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700"
          }`}
        >
          {loading ? "Generating AI + Publishing..." : "Publish Post 🚀"}
        </button>
      </div>
    </div>
  );
}
